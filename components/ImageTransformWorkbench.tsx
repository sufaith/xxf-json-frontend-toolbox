"use client";

/* eslint-disable @next/next/no-img-element */

import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
} from "react";
import {
  checkImageFile,
  computeResizeDimensions,
  convertedFileName,
  extensionForImageMime,
  formatBytes,
  imageToolSpecs,
  sizeDelta,
  type ImageOutputMime,
  type ImageToolMode,
} from "@/lib/image-jobs";
import {
  buildImagePdf,
  type PdfImageInput,
  type PdfMargin,
  type PdfOrientation,
  type PdfPageSize,
} from "@/lib/pdf-builder";

type Props = {
  mode: ImageToolMode;
  name: string;
};

type SourceImage = {
  id: string;
  file: File;
  url: string;
};

type ConvertOutput = {
  blob: Blob;
  fileName: string;
  mime: string;
  width: number;
  height: number;
};

type ItemResult =
  | { status: "processing" }
  | { status: "ready"; data: ConvertOutput }
  | { status: "error"; message: string };

type ResizeFormat = "original" | ImageOutputMime;

const MATTE_PRESETS = [
  { label: "White", value: "#ffffff" },
  { label: "Black", value: "#000000" },
  { label: "Light gray", value: "#f3f4f6" },
];

const RESIZE_PRESETS = [
  { label: "1920 × 1080", width: 1920, height: 1080 },
  { label: "1200 × 630", width: 1200, height: 630 },
  { label: "1080 × 1080", width: 1080, height: 1080 },
  { label: "800 px wide", width: 800, height: 0 },
];

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("This image could not be decoded by your browser."));
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not encode the output image in this browser."))),
      mime,
      mime === "image/png" ? undefined : quality,
    );
  });
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function createSampleFiles(mode: ImageToolMode): Promise<File[]> {
  const makeCanvasFile = async (
    width: number,
    height: number,
    mime: ImageOutputMime,
    fileName: string,
    title: string,
    transparent: boolean,
  ): Promise<File> => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) throw new Error("Canvas is unavailable in this browser.");

    if (!transparent) {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, "#102a43");
      grad.addColorStop(1, "#243b53");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    const pad = Math.round(Math.min(width, height) * 0.1);
    ctx.fillStyle = transparent ? "#1d4ed8" : "#f8fafc";
    ctx.beginPath();
    ctx.roundRect(pad, pad, width - pad * 2, height - pad * 2, 32);
    ctx.fill();

    ctx.fillStyle = transparent ? "#ffffff" : "#0f172a";
    ctx.font = `600 ${Math.round(Math.min(width, height) * 0.08)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, width / 2, height / 2 - 24);
    ctx.font = `400 ${Math.round(Math.min(width, height) * 0.042)}px system-ui, sans-serif`;
    ctx.fillText(`${width} × ${height} · Local sample`, width / 2, height / 2 + 36);

    const blob = await canvasToBlob(canvas, mime, 0.9);
    return new File([blob], fileName, { type: mime });
  };

  if (mode === "jpg-to-pdf") {
    return [
      await makeCanvasFile(1200, 800, "image/jpeg", "xxf-sample-page-1.jpg", "Page 1 · Landscape", false),
      await makeCanvasFile(800, 1120, "image/jpeg", "xxf-sample-page-2.jpg", "Page 2 · Portrait", false),
    ];
  }
  if (mode === "image-resizer") {
    return [await makeCanvasFile(1600, 1000, "image/png", "xxf-sample-photo.png", "Resize Sample", false)];
  }
  if (mode === "png-to-jpg") {
    return [await makeCanvasFile(960, 640, "image/png", "xxf-sample-badge.png", "Transparent PNG", true)];
  }
  if (mode === "webp-to-jpg") {
    return [await makeCanvasFile(1080, 720, "image/webp", "xxf-sample-web.webp", "WebP Photo", false)];
  }
  return [await makeCanvasFile(960, 640, "image/webp", "xxf-sample-sticker.webp", "Transparent WebP", true)];
}

async function encodeImageToCanvas(
  source: SourceImage,
  width: number,
  height: number,
  mime: ImageOutputMime,
  qualityPercent: number,
  matteColor: string | null,
): Promise<Blob> {
  const img = await loadImage(source.url);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: mime !== "image/jpeg" });
  if (!ctx) throw new Error("Canvas is unavailable in this browser.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  if (mime === "image/jpeg" && matteColor) {
    ctx.fillStyle = matteColor;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(img, 0, 0, width, height);
  return canvasToBlob(canvas, mime, qualityPercent / 100);
}

export function ImageTransformWorkbench({ mode, name }: Props) {
  const spec = imageToolSpecs[mode];
  const uploadRef = useRef<HTMLInputElement>(null);
  const sourcesRef = useRef<SourceImage[]>([]);

  const [sources, setSources] = useState<SourceImage[]>([]);
  const [results, setResults] = useState<Record<string, ItemResult>>({});
  const [isDragging, setIsDragging] = useState(false);
  const [isPackaging, setIsPackaging] = useState(false);
  const [message, setMessage] = useState("Drop images or load a sample to begin.");

  // Shared quality & matte state
  const [quality, setQuality] = useState(spec.defaultQuality);
  const deferredQuality = useDeferredValue(quality);
  const [matteColor, setMatteColor] = useState("#ffffff");

  // Resize-specific state
  const [resizeMode, setResizeMode] = useState<"pixels" | "percent">("pixels");
  const [targetWidth, setTargetWidth] = useState("1200");
  const [targetHeight, setTargetHeight] = useState("");
  const [percent, setPercent] = useState(50);
  const [lockAspect, setLockAspect] = useState(true);
  const [preventUpscale, setPreventUpscale] = useState(true);
  const [resizeFormat, setResizeFormat] = useState<ResizeFormat>("original");

  // PDF-specific state
  const [pageSize, setPageSize] = useState<PdfPageSize>("a4");
  const [orientation, setOrientation] = useState<PdfOrientation>("auto");
  const [margin, setMargin] = useState<PdfMargin>("small");

  useEffect(() => {
    sourcesRef.current = sources;
  }, [sources]);

  useEffect(
    () => () => {
      sourcesRef.current.forEach((source) => URL.revokeObjectURL(source.url));
    },
    [],
  );

  // Process each image whenever sources or settings change
  useEffect(() => {
    if (!sources.length) {
      setResults({});
      return;
    }
    let cancelled = false;
    setResults(Object.fromEntries(sources.map((source) => [source.id, { status: "processing" }])));

    async function run() {
      for (const source of sources) {
        if (cancelled) return;
        try {
          const img = await loadImage(source.url);
          const nw = img.naturalWidth;
          const nh = img.naturalHeight;

          let outW = nw;
          let outH = nh;
          let targetMime: ImageOutputMime = spec.outputMime ?? "image/jpeg";

          if (mode === "image-resizer") {
            const dims = computeResizeDimensions({
              naturalWidth: nw,
              naturalHeight: nh,
              mode: resizeMode,
              targetWidth: Number(targetWidth) || 0,
              targetHeight: Number(targetHeight) || 0,
              percent,
              lockAspect,
              preventUpscale,
            });
            outW = dims.width;
            outH = dims.height;
            const origMime =
              source.file.type === "image/jpeg" ||
              source.file.type === "image/png" ||
              source.file.type === "image/webp"
                ? (source.file.type as ImageOutputMime)
                : "image/png";
            targetMime = resizeFormat === "original" ? origMime : resizeFormat;
          } else if (mode === "jpg-to-pdf") {
            targetMime = "image/jpeg";
          }

          const needsMatte = targetMime === "image/jpeg";
          const blob = await encodeImageToCanvas(
            source,
            outW,
            outH,
            targetMime,
            deferredQuality,
            needsMatte ? matteColor : null,
          );
          const data: ConvertOutput = {
            blob,
            fileName: convertedFileName(source.file.name, mode, targetMime),
            mime: targetMime,
            width: outW,
            height: outH,
          };
          if (!cancelled) {
            setResults((current) => ({ ...current, [source.id]: { status: "ready", data } }));
          }
        } catch (error) {
          if (!cancelled) {
            setResults((current) => ({
              ...current,
              [source.id]: {
                status: "error",
                message: error instanceof Error ? error.message : "Processing failed.",
              },
            }));
          }
        }
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [
    deferredQuality,
    lockAspect,
    matteColor,
    mode,
    percent,
    preventUpscale,
    resizeFormat,
    resizeMode,
    sources,
    spec.outputMime,
    targetHeight,
    targetWidth,
  ]);

  const readyItems = useMemo(
    () =>
      sources.flatMap((source) => {
        const result = results[source.id];
        return result?.status === "ready" ? [{ source, result: result.data }] : [];
      }),
    [results, sources],
  );

  const originalTotal = sources.reduce((sum, source) => sum + source.file.size, 0);
  const outputTotal = readyItems.reduce((sum, item) => sum + item.result.blob.size, 0);
  const allReady = sources.length > 0 && readyItems.length === sources.length;
  const totalDelta = allReady ? sizeDelta(originalTotal, outputTotal) : null;

  function addFiles(fileList: FileList | File[]) {
    const available = Math.max(0, spec.maxFiles - sources.length);
    const files = Array.from(fileList);
    const valid: File[] = [];
    let firstError = "";
    for (const file of files) {
      if (valid.length >= available) break;
      const err = checkImageFile(file, mode);
      if (err) {
        if (!firstError) firstError = err;
      } else {
        valid.push(file);
      }
    }
    if (!valid.length) {
      setMessage(
        available === 0
          ? `You can process up to ${spec.maxFiles} images at once.`
          : firstError || `Choose supported image files up to 25 MB each.`,
      );
      return;
    }
    const additions = valid.map((file) => ({
      id: crypto.randomUUID(),
      file,
      url: URL.createObjectURL(file),
    }));
    setSources((current) => [...current, ...additions]);
    const skipped = files.length - valid.length;
    setMessage(
      skipped
        ? `${valid.length} image${valid.length === 1 ? "" : "s"} added · ${skipped} skipped.`
        : `${valid.length} image${valid.length === 1 ? "" : "s"} added. Processing locally…`,
    );
  }

  async function loadSample() {
    try {
      const sampleFiles = await createSampleFiles(mode);
      addFiles(sampleFiles);
    } catch {
      setMessage("Could not generate the sample image in this browser.");
    }
  }

  function removeImage(id: string) {
    setSources((current) => {
      const removed = current.find((source) => source.id === id);
      if (removed) URL.revokeObjectURL(removed.url);
      return current.filter((source) => source.id !== id);
    });
    setResults((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  }

  function moveImage(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= sources.length) return;
    setSources((current) => {
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  }

  function clearAll() {
    sources.forEach((source) => URL.revokeObjectURL(source.url));
    setSources([]);
    setResults({});
    setMessage("Drop images or load a sample to begin.");
    if (uploadRef.current) uploadRef.current.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    addFiles(event.dataTransfer.files);
  }

  function openPicker(event?: KeyboardEvent<HTMLDivElement>) {
    if (event && event.key !== "Enter" && event.key !== " ") return;
    event?.preventDefault();
    uploadRef.current?.click();
  }

  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) addFiles(event.target.files);
    event.target.value = "";
  }

  async function exportAll() {
    if (!allReady) return;
    setIsPackaging(true);

    if (mode === "jpg-to-pdf") {
      setMessage("Building your PDF locally…");
      try {
        const pdfInputs: PdfImageInput[] = await Promise.all(
          readyItems.map(async ({ result }) => ({
            jpegBytes: new Uint8Array(await result.blob.arrayBuffer()),
            width: result.width,
            height: result.height,
          })),
        );
        const pdfBytes = buildImagePdf(pdfInputs, { pageSize, orientation, margin });
        const pdfBlob = new Blob([pdfBytes.slice().buffer], { type: "application/pdf" });
        const outName =
          readyItems.length === 1
            ? convertedFileName(readyItems[0].source.file.name, "jpg-to-pdf")
            : `xxf-images-${readyItems.length}-pages.pdf`;
        downloadBlob(pdfBlob, outName);
        setMessage(
          `Created ${readyItems.length}-page PDF (${formatBytes(pdfBlob.size)}) locally.`,
        );
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Could not build the PDF.");
      } finally {
        setIsPackaging(false);
      }
      return;
    }

    if (readyItems.length === 1) {
      downloadBlob(readyItems[0].result.blob, readyItems[0].result.fileName);
      setMessage(`Downloaded ${readyItems[0].result.fileName}.`);
      setIsPackaging(false);
      return;
    }

    setMessage("Building your ZIP locally…");
    try {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      readyItems.forEach(({ result }, index) => {
        zip.file(`${String(index + 1).padStart(2, "0")}-${result.fileName}`, result.blob);
      });
      const archive = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
      downloadBlob(archive, `xxf-${mode}.zip`);
      setMessage(`${readyItems.length} converted images downloaded as ZIP.`);
    } catch {
      setMessage("The ZIP could not be created. Download images individually instead.");
    } finally {
      setIsPackaging(false);
    }
  }

  return (
    <section className="image-compressor-workbench" aria-label={`${name} workspace`}>
      <header className="compressor-topbar">
        <div className="compressor-brand">
          <span>{spec.badge}</span>
          <div>
            <h1>{name}</h1>
            <small>{spec.subtitle}</small>
          </div>
        </div>
        <div className="compressor-topbar__status">
          <i /> Browser-local processing
        </div>
        <div className="compressor-topbar__actions">
          <button type="button" onClick={() => void loadSample()}>
            Try sample
          </button>
          {sources.length > 0 && (
            <button type="button" onClick={clearAll}>
              Clear
            </button>
          )}
          <button className="is-primary" type="button" onClick={() => uploadRef.current?.click()}>
            Add images
          </button>
        </div>
      </header>

      <div className="compressor-layout">
        <aside className="compressor-settings" aria-label={`${name} settings`}>
          <div className="compressor-settings__head">
            <span>Settings</span>
            <b>
              {sources.length}/{spec.maxFiles}
            </b>
          </div>

          {mode === "jpg-to-pdf" && (
            <>
              <label className="compressor-field">
                <span>Page size</span>
                <select value={pageSize} onChange={(e) => setPageSize(e.target.value as PdfPageSize)}>
                  <option value="a4">A4 (210 × 297 mm)</option>
                  <option value="letter">US Letter (8.5 × 11 in)</option>
                  <option value="fit">Fit to image</option>
                </select>
              </label>
              {pageSize !== "fit" && (
                <label className="compressor-field">
                  <span>Orientation</span>
                  <select
                    value={orientation}
                    onChange={(e) => setOrientation(e.target.value as PdfOrientation)}
                  >
                    <option value="auto">Auto (match each image)</option>
                    <option value="portrait">Portrait</option>
                    <option value="landscape">Landscape</option>
                  </select>
                </label>
              )}
              <label className="compressor-field">
                <span>Page margin</span>
                <select value={margin} onChange={(e) => setMargin(e.target.value as PdfMargin)}>
                  <option value="none">No margin (0 pt)</option>
                  <option value="small">Small (24 pt)</option>
                  <option value="standard">Standard (48 pt)</option>
                </select>
              </label>
            </>
          )}

          {mode === "image-resizer" && (
            <>
              <fieldset className="compressor-field">
                <legend>Resize mode</legend>
                <div className="compressor-format-grid">
                  <button
                    type="button"
                    className={resizeMode === "pixels" ? "is-active" : ""}
                    onClick={() => setResizeMode("pixels")}
                  >
                    Pixels
                  </button>
                  <button
                    type="button"
                    className={resizeMode === "percent" ? "is-active" : ""}
                    onClick={() => setResizeMode("percent")}
                  >
                    Percent
                  </button>
                </div>
              </fieldset>

              {resizeMode === "pixels" ? (
                <>
                  <div className="compressor-field">
                    <span>Quick presets</span>
                    <div className="compressor-format-grid">
                      {RESIZE_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setTargetWidth(String(preset.width));
                            setTargetHeight(preset.height ? String(preset.height) : "");
                          }}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="compressor-field">
                    <span>Width (px)</span>
                    <input
                      type="number"
                      min="1"
                      max="16384"
                      placeholder="Auto"
                      value={targetWidth}
                      onChange={(e) => setTargetWidth(e.target.value)}
                    />
                  </label>
                  <label className="compressor-field">
                    <span>Height (px)</span>
                    <input
                      type="number"
                      min="1"
                      max="16384"
                      placeholder="Auto"
                      value={targetHeight}
                      onChange={(e) => setTargetHeight(e.target.value)}
                    />
                  </label>
                </>
              ) : (
                <label className="compressor-field compressor-quality">
                  <span>
                    Scale <b>{percent}%</b>
                  </span>
                  <input
                    type="range"
                    min="10"
                    max="200"
                    step="5"
                    value={percent}
                    onChange={(e) => setPercent(Number(e.target.value))}
                  />
                </label>
              )}

              <label className="compressor-field">
                <span>
                  <input
                    type="checkbox"
                    checked={lockAspect}
                    onChange={(e) => setLockAspect(e.target.checked)}
                  />{" "}
                  Lock aspect ratio
                </span>
              </label>
              <label className="compressor-field">
                <span>
                  <input
                    type="checkbox"
                    checked={preventUpscale}
                    onChange={(e) => setPreventUpscale(e.target.checked)}
                  />{" "}
                  Do not upscale smaller images
                </span>
              </label>
              <label className="compressor-field">
                <span>Output format</span>
                <select
                  value={resizeFormat}
                  onChange={(e) => setResizeFormat(e.target.value as ResizeFormat)}
                >
                  <option value="original">Keep original format</option>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/png">PNG</option>
                  <option value="image/webp">WebP</option>
                </select>
              </label>
            </>
          )}

          {spec.supportsMatte && (
            <fieldset className="compressor-field">
              <legend>Transparent background fill</legend>
              <div className="compressor-format-grid">
                {MATTE_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    className={matteColor.toLowerCase() === preset.value ? "is-active" : ""}
                    onClick={() => setMatteColor(preset.value)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <label>
                <small>Custom color: {matteColor.toUpperCase()}</small>
                <input
                  type="color"
                  aria-label="Custom background fill color"
                  value={matteColor}
                  onChange={(e) => setMatteColor(e.target.value)}
                />
              </label>
            </fieldset>
          )}

          {spec.supportsQuality && (
            <label className="compressor-field compressor-quality">
              <span>
                JPEG / WebP quality <b>{quality}%</b>
              </span>
              <input
                type="range"
                min="40"
                max="100"
                step="1"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
              />
              <small>85%–90% balances clarity and file size for most photos.</small>
            </label>
          )}

          {mode === "webp-to-png" && (
            <div className="compressor-private-note">
              <span>α</span>
              <div>
                <b>Transparency preserved</b>
                <p>Exports lossless 32-bit PNG with the original alpha channel intact.</p>
              </div>
            </div>
          )}

          <div className="compressor-private-note">
            <span>◎</span>
            <div>
              <b>Nothing is uploaded</b>
              <p>Files stay in your browser tab and are cleared when you close it.</p>
            </div>
          </div>
        </aside>

        <section className="compressor-queue" aria-label={`${name} queue`}>
          <div
            className={`compressor-dropzone ${sources.length ? "is-compact" : ""} ${
              isDragging ? "is-dragging" : ""
            }`}
            role="button"
            tabIndex={0}
            onClick={() => openPicker()}
            onKeyDown={openPicker}
            onDragEnter={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <span className="compressor-dropzone__icon">⇧</span>
            <div>
              <b>{sources.length ? "Drop more images" : "Drop images here"}</b>
              <small>
                {spec.acceptedMimes.map((m) => extensionForImageMime(m).toUpperCase()).join(", ")} ·
                up to {spec.maxFiles} files · 25 MB each
              </small>
            </div>
            <em>Choose files</em>
          </div>

          {sources.length > 0 && (
            <div className="compressor-results">
              <div className="compressor-results__head">
                <span>{mode === "jpg-to-pdf" ? "PDF page order" : "Conversion queue"}</span>
                <small>
                  {readyItems.length} of {sources.length} ready
                </small>
              </div>
              <div className="compressor-card-grid">
                {sources.map((source, index) => {
                  const result = results[source.id];
                  const ready = result?.status === "ready" ? result.data : null;
                  const delta = ready ? sizeDelta(source.file.size, ready.blob.size) : null;
                  return (
                    <article className="compressor-card" key={source.id}>
                      <div className="compressor-card__preview">
                        <img
                          src={source.url}
                          alt={source.file.name}
                          loading="lazy"
                          decoding="async"
                        />
                        <span>
                          {mode === "jpg-to-pdf"
                            ? `P${index + 1}`
                            : extensionForImageMime(source.file.type).toUpperCase()}
                        </span>
                      </div>
                      <div className="compressor-card__body">
                        <div className="compressor-card__title">
                          <div>
                            <h3 title={source.file.name}>{source.file.name}</h3>
                            <small>{formatBytes(source.file.size)}</small>
                          </div>
                          <div>
                            {mode === "jpg-to-pdf" && sources.length > 1 && (
                              <>
                                <button
                                  type="button"
                                  aria-label={`Move ${source.file.name} earlier`}
                                  disabled={index === 0}
                                  onClick={() => moveImage(index, -1)}
                                >
                                  ↑
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Move ${source.file.name} later`}
                                  disabled={index === sources.length - 1}
                                  onClick={() => moveImage(index, 1)}
                                >
                                  ↓
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              aria-label={`Remove ${source.file.name}`}
                              onClick={() => removeImage(source.id)}
                            >
                              ×
                            </button>
                          </div>
                        </div>

                        {result?.status === "error" ? (
                          <p className="compressor-card__error">{result.message}</p>
                        ) : (
                          <div className="compressor-card__result">
                            <span>
                              {result?.status === "processing" || !result
                                ? "Processing…"
                                : mode === "jpg-to-pdf"
                                  ? `Page ${index + 1} · ${formatBytes(ready!.blob.size)}`
                                  : `${formatBytes(ready!.blob.size)} · ${extensionForImageMime(ready!.mime).toUpperCase()}`}
                            </span>
                            {delta && mode !== "jpg-to-pdf" && (
                              <b className={delta.percent > 0 ? "is-saving" : ""}>{delta.label}</b>
                            )}
                          </div>
                        )}

                        <div className={`compressor-progress ${ready ? "is-ready" : ""}`}>
                          <span />
                        </div>

                        <div className="compressor-card__foot">
                          <small>
                            {ready ? `${ready.width} × ${ready.height}` : "Processing locally"}
                          </small>
                          {mode !== "jpg-to-pdf" && (
                            <button
                              type="button"
                              disabled={!ready}
                              onClick={() => ready && downloadBlob(ready.blob, ready.fileName)}
                            >
                              Download ⇩
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>

      <footer className="compressor-summary">
        <span className="compressor-summary__message" role="status" aria-live="polite">
          {message}
        </span>
        <div className="compressor-summary__totals">
          {sources.length > 0 && (
            <>
              <span>
                <small>Original</small>
                <b>{formatBytes(originalTotal)}</b>
              </span>
              <i>→</i>
              <span>
                <small>{mode === "jpg-to-pdf" ? "Pages" : "Output"}</small>
                <b>
                  {allReady
                    ? mode === "jpg-to-pdf"
                      ? `${readyItems.length} ${readyItems.length === 1 ? "page" : "pages"}`
                      : formatBytes(outputTotal)
                    : "…"}
                </b>
              </span>
              {mode !== "jpg-to-pdf" && totalDelta && (
                <em>
                  {totalDelta.percent > 0
                    ? `${totalDelta.percent}% saved`
                    : totalDelta.percent < 0
                      ? `${Math.abs(totalDelta.percent)}% larger`
                      : "Same size"}
                </em>
              )}
            </>
          )}
          <button
            type="button"
            disabled={!allReady || isPackaging}
            onClick={() => void exportAll()}
          >
            {isPackaging
              ? mode === "jpg-to-pdf"
                ? "Creating PDF…"
                : "Building ZIP…"
              : mode === "jpg-to-pdf"
                ? "Create PDF"
                : readyItems.length > 1
                  ? "Download all"
                  : "Download"}
          </button>
        </div>
      </footer>

      <input
        ref={uploadRef}
        className="sr-only"
        type="file"
        accept={spec.accepts}
        multiple
        onChange={handleUpload}
      />
    </section>
  );
}
