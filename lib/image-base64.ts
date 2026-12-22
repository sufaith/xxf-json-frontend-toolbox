export const imageLimit = 2 * 1024 * 1024;
const tooLarge = "Choose a PNG, JPEG, GIF or WebP up to 2 MiB.";

function imageType(bytes: Uint8Array) {
  const header = String.fromCharCode(...bytes.subarray(0, 12));
  if (header.startsWith("\x89PNG\r\n\x1a\n")) return "png";
  if (header.startsWith("\xff\xd8\xff")) return "jpeg";
  if (header.startsWith("GIF89a") || header.startsWith("GIF87a")) return "gif";
  if (header.startsWith("RIFF") && header.slice(8) === "WEBP") return "webp";
  throw new Error("Unrecognized image. Only PNG, JPEG, GIF and WebP are supported.");
}

export function encodeImage(bytes: Uint8Array) {
  if (bytes.length > imageLimit) throw new Error(tooLarge);
  const format = imageType(bytes);
  const chunks: string[] = [];
  for (let i = 0; i < bytes.length; i += 16384) chunks.push(String.fromCharCode(...bytes.subarray(i, i + 16384)));
  const raw = btoa(chunks.join(""));
  return { raw, format, size: bytes.length, url: "data:image/" + format + ";base64," + raw };
}

export function decodeImage(text: string) {
  if (text.length > 3_000_000) throw new Error(tooLarge);
  const input = text.trim();
  const header = input.match(/^data:image\/(jpeg|png|gif|webp);base64,/i);
  if (!header && /^data:/i.test(input))
    throw new Error("Use an image data URL with a supported type and a Base64 prefix.");
  const raw = input.slice(header?.[0].length ?? 0).replace(/[ \t\r\n]/g, "");
  if (!raw || !/^[a-zA-Z0-9+/]+={0,2}$/.test(raw)) throw new Error("Paste raw Base64 or an image data URL.");
  let binary: string;
  try {
    binary = atob(raw);
  } catch {
    throw new Error("Invalid Base64. Check for missing characters or incorrect padding.");
  }
  if (binary.length > imageLimit) throw new Error(tooLarge);
  const result = encodeImage(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
  if (header && header[1].toLowerCase() !== result.format)
    throw new Error("The data URL type does not match the image bytes.");
  return result;
}
