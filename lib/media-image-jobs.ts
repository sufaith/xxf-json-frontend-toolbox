export const advancedImageModes = [
  "heic-to-jpg",
  "svg-to-png",
  "avif-to-jpg",
  "image-cropper",
] as const;

export type AdvancedImageMode = (typeof advancedImageModes)[number];

export type AdvancedImageSpec = {
  badge: string;
  accepts: string;
  acceptedExtensions: string[];
  maxFiles: number;
  maxBytes: number;
  outputLabel: string;
  subtitle: string;
  features: string[];
};

export const MAX_ADVANCED_IMAGE_BYTES = 35 * 1024 * 1024;

export const advancedImageSpecs: Record<AdvancedImageMode, AdvancedImageSpec> = {
  "heic-to-jpg": {
    badge: "JPG",
    accepts: ".heic,.heif,image/heic,image/heif",
    acceptedExtensions: ["heic", "heif"],
    maxFiles: 20,
    maxBytes: MAX_ADVANCED_IMAGE_BYTES,
    outputLabel: "JPG / PNG",
    subtitle: "Convert iPhone HEIC and HEIF photos to JPG or PNG locally",
    features: [
      "Decodes Apple HEIC/HEIF in browser",
      "Export universal JPG or lossless PNG",
      "Adjustable JPEG quality",
      "Batch ZIP download",
      "Nothing is uploaded",
    ],
  },
  "svg-to-png": {
    badge: "PNG",
    accepts: "image/svg+xml,.svg",
    acceptedExtensions: ["svg"],
    maxFiles: 20,
    maxBytes: 10 * 1024 * 1024,
    outputLabel: "PNG",
    subtitle: "Rasterize SVG files or pasted markup to sharp 1x–4x PNGs",
    features: [
      "Upload .svg files or paste SVG markup",
      "1x, 2x, 3x, 4x or custom pixel size",
      "Transparent or solid background fill",
      "Batch ZIP download",
      "Nothing is uploaded",
    ],
  },
  "avif-to-jpg": {
    badge: "JPG",
    accepts: "image/avif,.avif",
    acceptedExtensions: ["avif"],
    maxFiles: 20,
    maxBytes: MAX_ADVANCED_IMAGE_BYTES,
    outputLabel: "JPG / PNG",
    subtitle: "Convert AVIF images to widely supported JPG or PNG locally",
    features: [
      "AVIF to universal JPG or lossless PNG",
      "Matte color fill for transparent AVIF",
      "Quality slider and size comparison",
      "Batch ZIP download",
      "Nothing is uploaded",
    ],
  },
  "image-cropper": {
    badge: "CRP",
    accepts: "image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp",
    acceptedExtensions: ["png", "jpg", "jpeg", "webp"],
    maxFiles: 1,
    maxBytes: MAX_ADVANCED_IMAGE_BYTES,
    outputLabel: "Cropped image",
    subtitle: "Crop, rotate and flip PNG, JPG & WebP with ratio presets locally",
    features: [
      "Free, 1:1, 4:3, 16:9, 3:2, 4:5 and 9:16 ratios",
      "Exact X, Y, width and height pixel controls",
      "90° rotation and horizontal/vertical flip",
      "Export as JPG, PNG or WebP",
      "Nothing is uploaded",
    ],
  },
};

export type CropRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export function parseSvgDimensions(svgText: string): { width: number; height: number } {
  const openTag = svgText.match(/<svg\b[^>]*>/i)?.[0] ?? "";
  const parseUnit = (raw: string | undefined): number | null => {
    if (!raw) return null;
    const match = raw.trim().match(/^([0-9]*\.?[0-9]+)\s*(px|pt|in|cm|mm)?$/i);
    if (!match) return null;
    const val = Number(match[1]);
    if (!Number.isFinite(val) || val <= 0) return null;
    const unit = (match[2] ?? "px").toLowerCase();
    if (unit === "pt") return Math.round((val * 96) / 72);
    if (unit === "in") return Math.round(val * 96);
    if (unit === "cm") return Math.round((val * 96) / 2.54);
    if (unit === "mm") return Math.round((val * 96) / 25.4);
    return Math.round(val);
  };

  const widthAttr = openTag.match(/\bwidth\s*=\s*["']([^"']+)["']/i)?.[1];
  const heightAttr = openTag.match(/\bheight\s*=\s*["']([^"']+)["']/i)?.[1];
  const w = parseUnit(widthAttr);
  const h = parseUnit(heightAttr);

  const viewBoxMatch = openTag.match(/\bviewBox\s*=\s*["']\s*([^"']+)["']/i)?.[1];
  let vbW: number | null = null;
  let vbH: number | null = null;
  if (viewBoxMatch) {
    const parts = viewBoxMatch
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      vbW = Math.round(parts[2]);
      vbH = Math.round(parts[3]);
    }
  }

  if (w && h) return { width: Math.min(16384, w), height: Math.min(16384, h) };
  if (w && vbW && vbH) {
    return { width: Math.min(16384, w), height: Math.max(1, Math.round((w * vbH) / vbW)) };
  }
  if (h && vbW && vbH) {
    return { width: Math.max(1, Math.round((h * vbW) / vbH)), height: Math.min(16384, h) };
  }
  if (vbW && vbH) return { width: Math.min(16384, vbW), height: Math.min(16384, vbH) };
  return { width: 800, height: 600 };
}

export function computeCropBox(
  naturalWidth: number,
  naturalHeight: number,
  aspectRatio: number | null,
): CropRect {
  const nw = Math.max(1, Math.round(naturalWidth));
  const nh = Math.max(1, Math.round(naturalHeight));
  if (!aspectRatio || !Number.isFinite(aspectRatio) || aspectRatio <= 0) {
    return { x: 0, y: 0, width: nw, height: nh };
  }
  const currentRatio = nw / nh;
  if (currentRatio > aspectRatio) {
    const width = Math.max(1, Math.round(nh * aspectRatio));
    const x = Math.floor((nw - width) / 2);
    return { x, y: 0, width, height: nh };
  }
  const height = Math.max(1, Math.round(nw / aspectRatio));
  const y = Math.floor((nh - height) / 2);
  return { x: 0, y, width: nw, height };
}

export function clampCropRect(
  rect: CropRect,
  naturalWidth: number,
  naturalHeight: number,
): CropRect {
  const nw = Math.max(1, Math.round(naturalWidth));
  const nh = Math.max(1, Math.round(naturalHeight));
  const width = Math.min(nw, Math.max(1, Math.round(rect.width)));
  const height = Math.min(nh, Math.max(1, Math.round(rect.height)));
  const x = Math.min(nw - width, Math.max(0, Math.round(rect.x)));
  const y = Math.min(nh - height, Math.max(0, Math.round(rect.y)));
  return { x, y, width, height };
}

export function checkAdvancedImageFile(
  file: { name: string; type: string; size: number },
  mode: AdvancedImageMode,
): string | null {
  const spec = advancedImageSpecs[mode];
  if (file.size <= 0) return `${file.name} is empty.`;
  if (file.size > spec.maxBytes) {
    const mb = Math.round(spec.maxBytes / (1024 * 1024));
    return `${file.name} exceeds the ${mb} MB browser limit.`;
  }
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const mimeOk =
    (mode === "heic-to-jpg" && /heic|heif/i.test(file.type)) ||
    (mode === "svg-to-png" && file.type === "image/svg+xml") ||
    (mode === "avif-to-jpg" && file.type === "image/avif") ||
    (mode === "image-cropper" &&
      ["image/png", "image/jpeg", "image/webp"].includes(file.type));
  if (!mimeOk && !spec.acceptedExtensions.includes(ext)) {
    const allowed = spec.acceptedExtensions.map((e) => `.${e}`).join(", ");
    return `${file.name} is not a supported ${allowed} file.`;
  }
  return null;
}

export function advancedConvertedFileName(
  originalName: string,
  mode: AdvancedImageMode,
  outputExt: string,
): string {
  const base = originalName.replace(/\.[^.]+$/, "").trim() || "image";
  if (mode === "image-cropper") return `${base}-cropped.${outputExt}`;
  return `${base}.${outputExt}`;
}

export const SAMPLE_SVG_MARKUP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
  </defs>
  <rect width="640" height="360" rx="28" fill="url(#bg)"/>
  <circle cx="520" cy="110" r="78" fill="#c8ff4d" fill-opacity="0.16"/>
  <rect x="44" y="44" width="128" height="34" rx="17" fill="#c8ff4d"/>
  <text x="108" y="66" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#0f172a">XXF VECTOR</text>
  <text x="44" y="168" font-family="system-ui, sans-serif" font-size="40" font-weight="700" fill="#f8fafc">SVG to PNG</text>
  <text x="44" y="212" font-family="system-ui, sans-serif" font-size="18" fill="#94a3b8">Crisp 1x–4x raster export in your browser</text>
  <rect x="44" y="256" width="210" height="44" rx="10" fill="#334155"/>
  <text x="64" y="284" font-family="monospace" font-size="15" fill="#e2e8f0">640 × 360 viewBox</text>
</svg>`;
