export const maxMediaBytes = 128 * 1024 * 1024;
const maxManifest = 512 * 1024;
const maxSegments = 300;
const limitMessage = "Choose a shorter recording (up to 300 segments and 128 MiB total).";
export type Clip = { parts: (File | string)[]; seconds?: number };
type Variant = { label: string; url: string };

export function playlistUrl(value: string, base?: string) {
  let url: URL;
  try {
    url = new URL(value.trim(), base);
  } catch {
    throw new Error("Enter a direct HTTPS playlist URL.");
  }
  if (url.protocol !== "https:" || url.username || url.password || (base && url.origin !== new URL(base).origin)) {
    throw new Error("Use HTTPS without login details. Playlists and segments must share one origin.");
  }
  url.hash = "";
  return url.href;
}

export function parsePlaylist(text: string, base?: string) {
  const lines = text.trim().split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.shift() !== "#EXTM3U") throw new Error("Expected an M3U8 file starting with #EXTM3U. Check for a webpage or login screen.");
  const variants: Variant[] = [];
  const parts: string[] = [];
  let seconds = 0;
  let duration: number | undefined;
  let variant = "";
  let finished = false;
  const broken = new Error("Incomplete playlist. Check each EXTINF duration and the URI that follows it.");
  for (const line of lines) {
    if (/^#EXT-X-(?:SESSION-)?KEY:/.test(line) && line !== "#EXT-X-KEY:METHOD=NONE") {
      throw new Error("Encrypted or protected playlists cannot be exported.");
    }
    if (/^#EXT-X-(?:BYTERANGE|DISCONTINUITY|MAP|GAP|I-FRAMES-ONLY|PART|SKIP)(:|$)/.test(line) ||
        /^#EXT-X-MEDIA:.*TYPE=AUDIO/.test(line) || /^#EXT-X-STREAM-INF:.*AUDIO=/.test(line)) {
      throw new Error("Use continuous MPEG-TS segments with embedded audio or video only. Separate audio, gaps, ranges and fragmented MP4 are unsupported.");
    }
    if (line === "#EXT-X-ENDLIST") finished = true;
    else if (line.startsWith("#EXT-X-STREAM-INF:")) {
      if (!base) throw new Error("Select a local media playlist with its TS files instead of a master playlist.");
      if (duration !== undefined || variant || finished || parts.length || variants.length >= 50) throw broken;
      const size = line.match(/RESOLUTION=(\d+x\d+)/)?.[1];
      const rate = line.match(/(?:[:,])BANDWIDTH=(\d+)/)?.[1];
      variant = [size || "Stream " + (variants.length + 1), rate && Math.round(Number(rate) / 1000) + " kbps"].filter(Boolean).join(" · ");
    } else if (line.startsWith("#EXTINF:")) {
      if (duration !== undefined || variant || variants.length) throw broken;
      duration = Number(line.slice(8).split(",")[0]);
      if (!Number.isFinite(duration) || duration <= 0) throw broken;
    } else if (!line.startsWith("#")) {
      if (variant) {
        variants.push({ label: variant, url: playlistUrl(line, base) });
        variant = "";
      } else {
        if (duration === undefined || parts.length >= maxSegments) throw parts.length >= maxSegments ? new Error(limitMessage) : broken;
        parts.push(base ? playlistUrl(line, base) : line);
        seconds += duration;
        duration = undefined;
      }
    }
  }
  if (duration !== undefined || variant || (!parts.length && !variants.length)) throw broken;
  if (!variants.length && !finished) throw new Error("No ENDLIST tag. Use a completed recording or open the live stream in the player.");
  return { parts, seconds, variants };
}

export function segmentGap(files: {name: string}[]) {
  const numbered = /^(.*?)(\d+)\.ts$/i;
  for (let i = 1; i < files.length; i++) {
    const before = files[i - 1].name.match(numbered);
    const after = files[i].name.match(numbered);
    if (before && after && before[1] === after[1] && Number(after[2]) !== Number(before[2]) + 1) {
      return "Numbering jumps from " + before[2] + " to " + after[2] + ".";
    }
  }
}

export async function localClip(files: File[]): Promise<Clip> {
  const lists = files.filter(file => /\.m3u8$/i.test(file.name));
  const media = files.filter(file => /\.ts$/i.test(file.name));
  if (lists.length > 1 || media.length + lists.length !== files.length || !files.length) {
    throw new Error("Select TS files with at most one .m3u8 media playlist. Extract ZIP archives first.");
  }
  const byName = new Map(media.map(file => [file.name, file]));
  if (byName.size !== media.length) throw new Error("Repeated filenames. Select files from a single folder.");
  let parts = media;
  let seconds;
  if (lists.length) {
    if (lists[0].size > maxManifest) throw new Error("Playlist exceeds 512 KiB.");
    const parsed = parsePlaylist(await lists[0].text());
    seconds = parsed.seconds;
    parts = parsed.parts.map(name => {
      const file = byName.get(name.replace(/^\.\//, ""));
      if (!file) throw new Error("Missing local file “" + name.slice(0, 100) + "”. Select the playlist and all named TS files together from one folder.");
      return file;
    });
  } else {
    parts.sort((a,b) => a.name.localeCompare(b.name, "en", { numeric: true }));
  }
  if (parts.length > maxSegments || parts.reduce((sum, f) => sum + f.size, 0) > maxMediaBytes) throw new Error(limitMessage);
  return { parts, seconds };
}

async function readRemote(url: string, limit: number, signal: AbortSignal, label: string) {
  const timeout = AbortSignal.timeout(45000);
  try {
    const response = await fetch(url, {
      signal: AbortSignal.any([signal, timeout]), credentials: "omit", referrerPolicy: "no-referrer",
      redirect: "error", cache: "no-store",
    });
    const reader = response.body?.getReader();
    try {
      if (response.status !== 200 || !reader) throw new Error(label + " returned HTTP " + response.status + ". Check permissions and file paths.");
      const tooLarge = new Error(label === "Playlist" ? "Playlist exceeds 512 KiB." : limitMessage);
      if (Number(response.headers.get("content-length")) > limit) throw tooLarge;
      const chunks: Uint8Array<ArrayBuffer>[] = [];
      let size = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > limit) throw tooLarge;
        chunks.push(value);
      }
      return new Blob(chunks);
    } finally {
      await reader?.cancel().catch(() => {});
    }
  } catch (error) {
    if (timeout.aborted) throw new Error(label + " timed out. Try a smaller file.");
    if (error instanceof TypeError) throw new Error(label + " unavailable. Check CORS, redirects and network access.");
    throw error;
  }
}

export async function remotePlaylist(value: string, signal: AbortSignal) {
  const url = playlistUrl(value);
  const file = await readRemote(url, maxManifest, signal, "Playlist");
  return parsePlaylist(await file.text(), url);
}

export async function joinSegments({ parts }: Clip, signal: AbortSignal, progress: (n: number) => void) {
  const chunks: Blob[] = [];
  let remaining = maxMediaBytes;
  for (const [index, part] of parts.entries()) {
    signal.throwIfAborted();
    const label = "Segment " + (index + 1);
    const file = typeof part === "string" ? await readRemote(part, remaining, signal, label) : part;
    remaining -= file.size;
    if (remaining < 0) throw new Error(limitMessage);
    const prefix = new Uint8Array(await file.slice(0, 377).arrayBuffer());
    if (file.size % 188 || prefix[0] !== 0x47 || prefix[188] !== 0x47 || prefix[376] !== 0x47) {
      throw new Error(label + " is incomplete or not a standard 188-byte MPEG-TS stream.");
    }
    chunks.push(file);
    progress(index + 1);
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}

// Only fixed virtual filenames reach FFmpeg. Never pass playlist text or URLs to its demuxers.
export const remuxArgs = [
  "-f", "mpegts", "-i", "source.ts", "-map", "0:v:0", "-map", "0:a:0?",
  "-c", "copy", "-movflags", "+faststart", "video.mp4",
];
