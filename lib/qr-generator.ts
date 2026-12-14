export const qrGeneratorSample = "https://xxf.app/";
export const maxQrTextBytes = 1000;
export type QrSettings = { size: number; level: "L" | "M" | "Q" | "H"; dark: string; light: string };
export const defaultQrSettings: QrSettings = { size: 512, level: "M", dark: "#111111", light: "#ffffff" };

export function qrGeneratorOptions(text: string, settings: QrSettings = defaultQrSettings) {
  if (!text.length) throw new Error("Add a URL or text to generate a QR code.");
  if (new TextEncoder().encode(text).length > maxQrTextBytes) throw new Error("Keep the content within 1,000 UTF-8 bytes. Shorter content makes a less dense QR code.");
  if (![256, 512, 1024].includes(settings.size)) throw new Error("Choose a PNG size of 256, 512 or 1024 pixels.");
  if (!["L", "M", "Q", "H"].includes(settings.level)) throw new Error("Choose an error correction level: L, M, Q or H.");
  if (![settings.dark, settings.light].every(color => /^#[\da-f]{6}$/i.test(color))) throw new Error("Use six-digit HEX colors such as #111111 and #ffffff.");
  const brightness = (color: string) => {
    const rgb = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
  };
  const dark = brightness(settings.dark), light = brightness(settings.light);
  // An export rule for this tool, not a guarantee that a camera can scan it.
  if (dark >= light || (light + .05) / (dark + .05) < 3) throw new Error("Choose a darker foreground and a lighter background with at least 3:1 contrast. Test the finished code with a scanner.");
  return { width: settings.size, margin: 4, errorCorrectionLevel: settings.level, color: { dark: settings.dark, light: settings.light } };
}

export async function generateQr(text: string, settings: QrSettings = defaultQrSettings) {
  const options = qrGeneratorOptions(text, settings);
  const { default: QRCode } = await import("qrcode");
  const [png, svg] = await Promise.all([QRCode.toDataURL(text, { ...options, type: "image/png" }), QRCode.toString(text, { ...options, type: "svg" })]);
  return { png, svg, bytes: new TextEncoder().encode(text).length };
}
