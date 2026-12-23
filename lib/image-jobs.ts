export const imageToolModes = [
  "jpg-to-pdf",
  "image-resizer",
  "png-to-jpg",
  "webp-to-jpg",
  "webp-to-png",
] as const;

export type ImageToolMode = (typeof imageToolModes)[number];

export type ImageOutputMime = "image/jpeg" | "image/png" | "image/webp";

export type ImageToolSpec = {
  badge: string;
  accepts: string;
  acceptedMimes: string[];
  maxFiles: number;
  maxBytes: number;
  outputMime?: ImageOutputMime;
  outputLabel: string;
  supportsMatte: boolean;
  supportsQuality: boolean;
  defaultQuality: number;
  features: string[];
  subtitle: string;
};

export const MAX_IMAGE_BYTES = 25 * 1024 * 1024;

export const imageToolSpecs: Record<ImageToolMode, ImageToolSpec> = {
  "jpg-to-pdf": {
    badge: "PDF",
    accepts: "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp",
    acceptedMimes: ["image/jpeg", "image/png", "image/webp"],
    maxFiles: 30,
    maxBytes: MAX_IMAGE_BYTES,
    outputLabel: "PDF",
    supportsMatte: true,
    supportsQuality: true,
    defaultQuality: 88,
    subtitle: "Combine JPG, PNG & WebP into one PDF locally",
    features: [
      "Multi-image to single PDF",
      "A4, US Letter and fit-to-image pages",
      "Auto, portrait and landscape orientation",
      "Page reorder and margin controls",
      "Browser-local PDF 1.4 export",
    ],
  },
  "image-resizer": {
    badge: "RSZ",
    accepts: "image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp",
    acceptedMimes: ["image/png", "image/jpeg", "image/webp"],
    maxFiles: 20,
    maxBytes: MAX_IMAGE_BYTES,
    outputLabel: "Resized image",
    supportsMatte: false,
    supportsQuality: true,
    defaultQuality: 88,
    subtitle: "Resize PNG, JPG & WebP by pixels or percent locally",
    features: [
      "Exact pixel or percentage resizing",
      "Aspect-ratio lock and no-upscale option",
      "Common web and social presets",
      "Batch ZIP download",
      "Browser-local canvas rendering",
    ],
  },
  "png-to-jpg": {
    badge: "JPG",
    accepts: "image/png,.png",
    acceptedMimes: ["image/png"],
    maxFiles: 20,
    maxBytes: MAX_IMAGE_BYTES,
    outputMime: "image/jpeg",
    outputLabel: "JPG",
    supportsMatte: true,
    supportsQuality: true,
    defaultQuality: 88,
    subtitle: "Convert transparent PNG to JPG with background fill",
    features: [
      "Custom background fill for transparency",
      "Adjustable JPEG quality",
      "Before and after byte comparison",
      "Batch ZIP download",
      "Browser-local conversion",
    ],
  },
  "webp-to-jpg": {
    badge: "JPG",
    accepts: "image/webp,.webp",
    acceptedMimes: ["image/webp"],
    maxFiles: 20,
    maxBytes: MAX_IMAGE_BYTES,
    outputMime: "image/jpeg",
    outputLabel: "JPG",
    supportsMatte: true,
    supportsQuality: true,
    defaultQuality: 88,
    subtitle: "Convert WebP images to compatible JPG locally",
    features: [
      "WebP to universal JPEG conversion",
      "Background color for transparent WebP",
      "Quality slider and size comparison",
      "Batch ZIP download",
      "Browser-local conversion",
    ],
  },
  "webp-to-png": {
    badge: "PNG",
    accepts: "image/webp,.webp",
    acceptedMimes: ["image/webp"],
    maxFiles: 20,
    maxBytes: MAX_IMAGE_BYTES,
    outputMime: "image/png",
    outputLabel: "PNG",
    supportsMatte: false,
    supportsQuality: false,
    defaultQuality: 100,
    subtitle: "Convert WebP to lossless PNG keeping transparency",
    features: [
      "Preserves RGBA alpha transparency",
      "Lossless PNG export",
      "Dimensions and file size readout",
      "Batch ZIP download",
      "Browser-local conversion",
    ],
  },
};

export type ResizeRequest = {
  naturalWidth: number;
  naturalHeight: number;
  mode: "pixels" | "percent";
  targetWidth?: number;
  targetHeight?: number;
  percent?: number;
  lockAspect: boolean;
  preventUpscale: boolean;
};

export function computeResizeDimensions(req: ResizeRequest): { width: number; height: number } {
  const nw = Math.max(1, Math.round(req.naturalWidth));
  const nh = Math.max(1, Math.round(req.naturalHeight));

  let width = nw;
  let height = nh;

  if (req.mode === "percent") {
    const pct = Math.min(400, Math.max(1, req.percent ?? 50));
    width = Math.max(1, Math.round((nw * pct) / 100));
    height = Math.max(1, Math.round((nh * pct) / 100));
  } else {
    const tw = req.targetWidth && req.targetWidth > 0 ? Math.round(req.targetWidth) : 0;
    const th = req.targetHeight && req.targetHeight > 0 ? Math.round(req.targetHeight) : 0;
    if (req.lockAspect) {
      if (tw > 0 && th > 0) {
        const scale = Math.min(tw / nw, th / nh);
        width = Math.max(1, Math.round(nw * scale));
        height = Math.max(1, Math.round(nh * scale));
      } else if (tw > 0) {
        width = tw;
        height = Math.max(1, Math.round((nh * tw) / nw));
      } else if (th > 0) {
        height = th;
        width = Math.max(1, Math.round((nw * th) / nh));
      }
    } else {
      width = tw > 0 ? tw : nw;
      height = th > 0 ? th : nh;
    }
  }

  if (req.preventUpscale && (width > nw || height > nh)) {
    if (req.lockAspect || req.mode === "percent") {
      const scale = Math.min(1, nw / width, nh / height);
      width = Math.max(1, Math.round(width * scale));
      height = Math.max(1, Math.round(height * scale));
    } else {
      width = Math.min(width, nw);
      height = Math.min(height, nh);
    }
  }

  return { width: Math.min(16384, width), height: Math.min(16384, height) };
}

export function extensionForImageMime(mime: string): string {
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "png";
}

export function convertedFileName(originalName: string, mode: ImageToolMode, outputMime?: string): string {
  const base = originalName.replace(/\.[^.]+$/, "").trim() || "image";
  if (mode === "jpg-to-pdf") return `${base}.pdf`;
  const ext = extensionForImageMime(outputMime ?? imageToolSpecs[mode].outputMime ?? "image/png");
  if (mode === "image-resizer") return `${base}-resized.${ext}`;
  return `${base}.${ext}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function sizeDelta(before: number, after: number): { percent: number; label: string } {
  if (before <= 0) return { percent: 0, label: "Same size" };
  const pct = Math.round((1 - after / before) * 100);
  if (pct > 0) return { percent: pct, label: `−${pct}%` };
  if (pct < 0) return { percent: pct, label: `+${Math.abs(pct)}%` };
  return { percent: 0, label: "Same size" };
}

export function checkImageFile(
  file: { name: string; type: string; size: number },
  mode: ImageToolMode,
): string | null {
  const spec = imageToolSpecs[mode];
  if (file.size <= 0) return `${file.name} is empty.`;
  if (file.size > spec.maxBytes) return `${file.name} exceeds the 25 MB browser limit.`;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const extMime: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
  };
  const resolvedMime = file.type || extMime[ext] || "";
  if (!spec.acceptedMimes.includes(resolvedMime)) {
    const allowed = spec.acceptedMimes.map((m) => extensionForImageMime(m).toUpperCase()).join(", ");
    return `${file.name} is not a supported ${allowed} file.`;
  }
  return null;
}
