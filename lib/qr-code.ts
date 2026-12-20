export const MAX_QR_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_QR_IMAGE_PIXELS = 40_000_000;
export const QR_IMAGE_ACCEPT = "image/png,image/jpeg,image/webp,image/gif,image/bmp";

export function validateQrFile(file: Pick<File, "size" | "type">) {
  if (!QR_IMAGE_ACCEPT.split(",").includes(file.type)) {
    throw new Error("Choose a PNG, JPEG, WebP, GIF or BMP image.");
  }
  if (!file.size) throw new Error("This image is empty. Choose another file.");
  if (file.size > MAX_QR_FILE_BYTES) throw new Error("Choose an image smaller than 20 MB.");
}

export function qrScanSizes(width: number, height: number) {
  if (width <= 0 || height <= 0 || width * height > MAX_QR_IMAGE_PIXELS) {
    throw new Error("Choose an image with at most 40 million pixels, or crop it around the QR code.");
  }
  const longest = Math.max(width, height);
  return [...new Set([1024, 2048, 4096].map((limit) => Math.min(limit, longest)))].map((limit) => ({
    width: Math.max(1, Math.round(width * limit / longest)),
    height: Math.max(1, Math.round(height * limit / longest)),
  }));
}

export async function decodeQrPixels(data: Uint8ClampedArray, width: number, height: number) {
  const { default: jsQR } = await import("jsqr");
  const code = jsQR(data, width, height, { inversionAttempts: "attemptBoth" });
  return code ? { text: code.data, bytes: code.binaryData.length, version: code.version } : null;
}

export async function decodeQrImage(src: string, isCurrent: () => boolean) {
  const image = new Image();
  image.src = src;
  try {
    await image.decode();
  } catch {
    throw new Error("This image could not be read. Try exporting it as PNG or JPEG.");
  }
  if (!isCurrent()) return null;
  const sizes = qrScanSizes(image.naturalWidth, image.naturalHeight);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Image decoding is unavailable in this browser.");
  try {
    for (const size of sizes) {
      // Let the preview and busy state paint, and allow Clear to cancel between passes.
      await new Promise((resolve) => window.setTimeout(resolve, 0));
      if (!isCurrent()) return null;
      canvas.width = size.width;
      canvas.height = size.height;
      context.fillStyle = "#fff";
      context.fillRect(0, 0, size.width, size.height);
      context.imageSmoothingEnabled = false;
      context.drawImage(image, 0, 0, size.width, size.height);
      const pixels = context.getImageData(0, 0, size.width, size.height);
      const result = await decodeQrPixels(pixels.data, size.width, size.height);
      if (result) return result;
    }
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
  throw new Error("No QR code found. Crop around one complete QR code, keep its border visible and try a sharper image.");
}

// Return plain text only. Never resolve short links or request map data.
export function qrDetails(payload: string) {
  const value = payload.trim();
  const point = /^geo:(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)(?:,-?\d+(?:\.\d+)?)?(?:;u=\d+(?:\.\d+)?)?$/i.exec(value);
  if (point && Math.abs(Number(point[1])) <= 90 && Math.abs(Number(point[2])) <= 180) {
    return { kind: "location", latitude: point[1], longitude: point[2] } as const;
  }
  if (!/^https?:\/\//i.test(value) || /[\s\\]/.test(value)) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password) return null;
    return { kind: "link", host: url.host, protocol: url.protocol.slice(0, -1).toUpperCase(), path: url.pathname } as const;
  } catch {
    return null;
  }
}
