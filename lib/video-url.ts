export const maxVideoBytes = 500 * 1024 * 1024;

const sizeError = "Choose a nonempty video under 500 MiB.";
const playlistError = "This is an HLS playlist. Open it in the M3U8 player instead.";
const formatError = "Use a direct MP4, MOV or WebM file URL. A watch page or login page cannot be converted.";

export function directVideoUrl(value: string) {
  const raw = value.trim();
  const invalid = new Error("Enter a direct HTTPS video URL without a username or password.");
  if (!/^https:\/\/[^/]/i.test(raw) || /[\s\\]/.test(raw)) throw invalid;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw invalid;
  }
  if (url.username || url.password) throw invalid;
  if (/\.m3u8?$/i.test(url.pathname)) throw new Error(playlistError);
  url.hash = "";
  return url.href;
}

// Check actual file bytes too. A login form can arrive with HTTP 200 or a video filename.
function videoType(prefix: Uint8Array) {
  const text = String.fromCharCode(...prefix);
  if (text.trimStart().startsWith("#EXTM3U")) throw new Error(playlistError);
  if (text.slice(4, 8) === "ftyp" || ["moov", "mdat", "wide"].includes(text.slice(4, 8))) {
    return { name: "video.mp4", type: "video/mp4" };
  }
  if (prefix[0] === 0x1a && prefix[1] === 0x45 && prefix[2] === 0xdf && prefix[3] === 0xa3) {
    return { name: "video.webm", type: "video/webm" };
  }
  throw new Error(formatError);
}

export async function readVideoResponse(response: Response, onBytes: (bytes: number) => void) {
  const reader = response.body?.getReader();
  try {
    if (!response.ok) throw new Error("Video host returned HTTP " + response.status + ". Check the direct link and access permissions.");
    if (response.status === 206) throw new Error("The host returned only part of the file. Use a complete video download URL.");
    const mime = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() ?? "";
    if (mime.includes("mpegurl")) throw new Error(playlistError);
    if (/^(text\/|application\/(json|xml|xhtml))/.test(mime)) throw new Error(formatError);
    if (!reader || Number(response.headers.get("content-length")) >= maxVideoBytes) throw new Error(sizeError);
    const chunks: BlobPart[] = [];
    const prefix = new Uint8Array(16);
    let size = 0;
    let format: ReturnType<typeof videoType> | undefined;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (size + value.byteLength >= maxVideoBytes) throw new Error(sizeError);
      if (size < prefix.length) prefix.set(value.subarray(0, prefix.length - size), size);
      size += value.byteLength;
      if (!format && size >= prefix.length) format = videoType(prefix);
      chunks.push(value as Uint8Array<ArrayBuffer>);
      onBytes(size);
    }
    if (!size) throw new Error(sizeError);
    if (!format) throw new Error(formatError);
    return new File(chunks, format.name, { type: format.type });
  } finally {
    await reader?.cancel().catch(() => {});
  }
}

export async function fetchVideo(value: string, signal: AbortSignal, onBytes: (bytes: number) => void) {
  const url = directVideoUrl(value);
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal.aborted) abort();
  signal.addEventListener("abort", abort);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const resetTimer = () => {
    clearTimeout(timer);
    timer = setTimeout(abort, 45000);
  };
  resetTimer();
  try {
    const response = await fetch(url, {
      signal: controller.signal, credentials: "omit", mode: "cors",
      referrerPolicy: "no-referrer", cache: "no-store",
    });
    return await readVideoResponse(response, size => {
      resetTimer();
      onBytes(size);
    });
  } catch (error) {
    if (signal.aborted) throw new Error("Download cancelled.");
    if (controller.signal.aborted) throw new Error("No video data arrived for 45 seconds. Retry or use a local file.");
    if (error instanceof TypeError) throw new Error("The browser could not download the video. Check the network and CORS permissions, or choose a local file.");
    throw error;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", abort);
  }
}
