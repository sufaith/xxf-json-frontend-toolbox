"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  advancedConvertedFileName,
  advancedImageSpecs,
  checkAdvancedImageFile,
  clampCropRect,
  computeCropBox,
  parseSvgDimensions,
  SAMPLE_SVG_MARKUP,
  type AdvancedImageMode,
  type CropRect,
} from "@/lib/media-image-jobs";
import { formatBytes, sizeDelta } from "@/lib/image-jobs";

type Props = {
  mode: AdvancedImageMode;
  name: string;
};

type BatchOutput = {
  id: string;
  sourceName: string;
  sourceBytes: number;
  outputName: string;
  outputBytes: number;
  width: number;
  height: number;
  blob: Blob;
  url: string;
};

const CROP_RATIOS: Array<{ label: string; value: number | null }> = [
  { label: "Free", value: null },
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "16:9", value: 16 / 9 },
  { label: "3:2", value: 3 / 2 },
  { label: "4:5", value: 4 / 5 },
  { label: "9:16", value: 9 / 16 },
];

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Browser could not decode this image."));
      img.src = url;
    });
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function renderCanvasToBlob(
  canvas: HTMLCanvasElement,
  mime: "image/jpeg" | "image/png" | "image/webp",
  quality: number,
): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas export failed."))),
      mime,
      mime === "image/png" ? undefined : quality / 100,
    );
  });
}

async function generateDemoRasterBlob(label: string): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable.");
  const grad = ctx.createLinearGradient(0, 0, 1280, 800);
  grad.addColorStop(0, "#0f172a");
  grad.addColorStop(0.55, "#1e3a8a");
  grad.addColorStop(1, "#0f766e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = "rgba(200, 255, 77, 0.18)";
  ctx.beginPath();
  ctx.arc(980, 220, 180, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c8ff4d";
  ctx.font = "bold 26px system-ui, sans-serif";
  ctx.fillText("XXF LOCAL SAMPLE", 76, 120);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 62px system-ui, sans-serif";
  ctx.fillText(label, 76, 210);
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "26px system-ui, sans-serif";
  ctx.fillText("1280 × 800 · Processed privately inside your browser", 76, 270);
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 3;
  ctx.strokeRect(76, 330, 1128, 380);
  ctx.fillStyle = "rgba(255,255,255,0.1)";
  ctx.fillRect(110, 368, 320, 304);
  ctx.fillRect(470, 368, 320, 304);
  ctx.fillRect(830, 368, 340, 304);
  return renderCanvasToBlob(canvas, "image/png", 100);
}

export function AdvancedImageWorkbench({ mode, name }: Props) {
  const spec = advancedImageSpecs[mode];
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  // Batch conversion state (heic-to-jpg, svg-to-png, avif-to-jpg)
  const [outputs, setOutputs] = useState<BatchOutput[]>([]);
  const [outputMime, setOutputMime] = useState<"image/jpeg" | "image/png" | "image/webp">(
    mode === "svg-to-png" ? "image/png" : "image/jpeg",
  );
  const [quality, setQuality] = useState(90);
  const [matte, setMatte] = useState("#ffffff");
  const [transparentBg, setTransparentBg] = useState(mode === "svg-to-png");
  const [svgScale, setSvgScale] = useState(2);
  const [svgMarkup, setSvgMarkup] = useState("");
  const [showSvgPaste, setShowSvgPaste] = useState(false);

  // Cropper state
  const [cropSource, setCropSource] = useState<{
    name: string;
    size: number;
    url: string;
    naturalWidth: number;
    naturalHeight: number;
    image: HTMLImageElement;
  } | null>(null);
  const [cropRect, setCropRect] = useState<CropRect>({ x: 0, y: 0, width: 640, height: 480 });
  const [selectedRatio, setSelectedRatio] = useState<number | null>(null);
  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [cropOutputMime, setCropOutputMime] = useState<"image/jpeg" | "image/png" | "image/webp">("image/jpeg");

  const clearOutputs = useCallback((items: BatchOutput[]) => {
    for (const item of items) URL.revokeObjectURL(item.url);
  }, []);

  useEffect(() => {
    return () => {
      clearOutputs(outputs);
    };
  }, [clearOutputs, outputs]);

  useEffect(() => {
    return () => {
      if (cropSource) URL.revokeObjectURL(cropSource.url);
    };
  }, [cropSource]);

  const convertSingleSvgText = useCallback(
    async (svgText: string, filename: string, sourceBytes: number): Promise<BatchOutput> => {
      const dims = parseSvgDimensions(svgText);
      const outW = Math.min(16384, Math.max(1, Math.round(dims.width * svgScale)));
      const outH = Math.min(16384, Math.max(1, Math.round(dims.height * svgScale)));
      const svgBlob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
      const img = await loadImageFromBlob(svgBlob);
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D context unavailable.");
      if (!transparentBg) {
        ctx.fillStyle = matte;
        ctx.fillRect(0, 0, outW, outH);
      }
      ctx.drawImage(img, 0, 0, outW, outH);
      const outBlob = await renderCanvasToBlob(canvas, "image/png", 100);
      return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sourceName: filename,
        sourceBytes,
        outputName: advancedConvertedFileName(filename, "svg-to-png", "png"),
        outputBytes: outBlob.size,
        width: outW,
        height: outH,
        blob: outBlob,
        url: URL.createObjectURL(outBlob),
      };
    },
    [matte, svgScale, transparentBg],
  );

  const convertSingleRaster = useCallback(
    async (file: File | Blob, filename: string): Promise<BatchOutput> => {
      let decodedBlob: Blob = file;
      if (mode === "heic-to-jpg" && /\.(heic|heif)$/i.test(filename)) {
        const { heicTo } = await import("heic-to/next");
        const targetType = outputMime === "image/png" ? "image/png" : "image/jpeg";
        decodedBlob = await heicTo({
          blob: file,
          type: targetType,
          quality: targetType === "image/jpeg" ? quality / 100 : undefined,
        });
      }
      const img = await loadImageFromBlob(decodedBlob);
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth || 1;
      canvas.height = img.naturalHeight || 1;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D context unavailable.");
      const targetMime = outputMime === "image/png" ? "image/png" : "image/jpeg";
      if (targetMime === "image/jpeg") {
        ctx.fillStyle = matte;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const outBlob = await renderCanvasToBlob(canvas, targetMime, quality);
      const ext = targetMime === "image/png" ? "png" : "jpg";
      return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sourceName: filename,
        sourceBytes: file.size,
        outputName: advancedConvertedFileName(filename, mode, ext),
        outputBytes: outBlob.size,
        width: canvas.width,
        height: canvas.height,
        blob: outBlob,
        url: URL.createObjectURL(outBlob),
      };
    },
    [matte, mode, outputMime, quality],
  );

  const loadCropFile = useCallback(async (file: Blob, filename: string) => {
    const img = await loadImageFromBlob(file);
    const url = URL.createObjectURL(file);
    setCropSource((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return {
        name: filename,
        size: file.size,
        url,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        image: img,
      };
    });
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setSelectedRatio(null);
    setCropRect({ x: 0, y: 0, width: img.naturalWidth, height: img.naturalHeight });
    setStatus(`Loaded ${filename} (${img.naturalWidth} × ${img.naturalHeight}). Adjust ratio or coordinates and export.`);
  }, []);

  const handleFiles = useCallback(
    async (fileList: FileList | File[]) => {
      setError("");
      setStatus("");
      const incoming = Array.from(fileList).slice(0, spec.maxFiles);
      const valid: File[] = [];
      for (const file of incoming) {
        const msg = checkAdvancedImageFile(file, mode);
        if (msg) {
          setError(msg);
          continue;
        }
        valid.push(file);
      }
      if (valid.length === 0) return;

      setBusy(true);
      try {
        if (mode === "image-cropper") {
          await loadCropFile(valid[0], valid[0].name);
          return;
        }
        const results: BatchOutput[] = [];
        for (const file of valid) {
          if (mode === "svg-to-png") {
            const text = await file.text();
            results.push(await convertSingleSvgText(text, file.name, file.size));
          } else {
            results.push(await convertSingleRaster(file, file.name));
          }
        }
        setOutputs((prev) => [...prev, ...results]);
        setStatus(`Converted ${results.length} image(s) locally in your browser.`);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Conversion failed in browser.");
      } finally {
        setBusy(false);
      }
    },
    [convertSingleRaster, convertSingleSvgText, loadCropFile, mode, spec.maxFiles],
  );

  const handleTrySample = useCallback(async () => {
    setBusy(true);
    setError("");
    setStatus("");
    try {
      if (mode === "svg-to-png") {
        setSvgMarkup(SAMPLE_SVG_MARKUP);
        const result = await convertSingleSvgText(SAMPLE_SVG_MARKUP, "xxf-badge.svg", SAMPLE_SVG_MARKUP.length);
        setOutputs((prev) => {
          clearOutputs(prev);
          return [result];
        });
        setStatus(`Rendered sample SVG at ${svgScale}× (${result.width} × ${result.height} PNG).`);
      } else if (mode === "image-cropper") {
        const blob = await generateDemoRasterBlob("Image Cropper");
        await loadCropFile(blob, "sample-banner.png");
      } else {
        const blob = await generateDemoRasterBlob(mode === "heic-to-jpg" ? "HEIC Photo Sample" : "AVIF Image Sample");
        const sampleName = mode === "heic-to-jpg" ? "sample-photo.png" : "sample-image.png";
        const result = await convertSingleRaster(blob, sampleName);
        setOutputs((prev) => {
          clearOutputs(prev);
          return [result];
        });
        setStatus(
          mode === "heic-to-jpg"
            ? "Converted sample photo to JPG. Drop your own .heic/.heif iPhone photos to decode locally."
            : "Converted sample image to JPG. Drop your own .avif files to convert locally.",
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sample.");
    } finally {
      setBusy(false);
    }
  }, [clearOutputs, convertSingleRaster, convertSingleSvgText, loadCropFile, mode, svgScale]);

  const handleConvertPastedSvg = async () => {
    const trimmed = svgMarkup.trim();
    if (!trimmed.includes("<svg")) {
      setError("Paste valid SVG markup containing an <svg> root element.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await convertSingleSvgText(trimmed, "pasted-vector.svg", trimmed.length);
      setOutputs((prev) => [result, ...prev]);
      setStatus(`Exported pasted SVG at ${svgScale}× (${result.width} × ${result.height} PNG).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not render pasted SVG.");
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadZip = async () => {
    if (outputs.length === 0) return;
    if (outputs.length === 1) {
      triggerDownload(outputs[0].blob, outputs[0].outputName);
      return;
    }
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    for (const item of outputs) zip.file(item.outputName, item.blob);
    const blob = await zip.generateAsync({ type: "blob" });
    triggerDownload(blob, `${mode}-batch.zip`);
  };

  const applyRatioPreset = (ratio: number | null) => {
    setSelectedRatio(ratio);
    if (!cropSource) return;
    setCropRect(computeCropBox(cropSource.naturalWidth, cropSource.naturalHeight, ratio));
  };

  const updateCropField = (field: keyof CropRect, value: number) => {
    if (!cropSource) return;
    const next = clampCropRect(
      { ...cropRect, [field]: Number.isFinite(value) ? value : 0 },
      cropSource.naturalWidth,
      cropSource.naturalHeight,
    );
    setCropRect(next);
  };

  const handleExportCrop = async () => {
    if (!cropSource) return;
    setBusy(true);
    setError("");
    try {
      const clamped = clampCropRect(cropRect, cropSource.naturalWidth, cropSource.naturalHeight);
      const swapDims = rotation === 90 || rotation === 270;
      const outW = swapDims ? clamped.height : clamped.width;
      const outH = swapDims ? clamped.width : clamped.height;

      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable.");

      if (cropOutputMime === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, outW, outH);
      }
      ctx.save();
      ctx.translate(outW / 2, outH / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(
        cropSource.image,
        clamped.x,
        clamped.y,
        clamped.width,
        clamped.height,
        -clamped.width / 2,
        -clamped.height / 2,
        clamped.width,
        clamped.height,
      );
      ctx.restore();

      const blob = await renderCanvasToBlob(canvas, cropOutputMime, quality);
      const ext = cropOutputMime === "image/png" ? "png" : cropOutputMime === "image/webp" ? "webp" : "jpg";
      const outName = advancedConvertedFileName(cropSource.name, "image-cropper", ext);
      triggerDownload(blob, outName);
      setStatus(`Exported ${outName} (${outW} × ${outH}, ${formatBytes(blob.size)}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to crop image.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      className="image-compressor-workbench"
      aria-label={`${name} workspace`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragActive(false);
        if (e.dataTransfer.files?.length) void handleFiles(e.dataTransfer.files);
      }}
    >
      <div className="image-compressor-workbench__head">
        <div>
          <span className="tool-badge">{spec.badge}</span>
          <h1>{name}</h1>
          <p>{spec.subtitle}</p>
        </div>
        <div className="image-compressor-workbench__actions">
          <button type="button" className="ghost-button" onClick={handleTrySample} disabled={busy}>
            Try sample
          </button>
          {mode === "svg-to-png" && (
            <button
              type="button"
              className="ghost-button"
              onClick={() => setShowSvgPaste((prev) => !prev)}
            >
              {showSvgPaste ? "Hide SVG paste" : "Paste SVG code"}
            </button>
          )}
          <button
            type="button"
            className="primary-button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            {spec.maxFiles > 1 ? "Choose images" : "Choose image"}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept={spec.accepts}
            multiple={spec.maxFiles > 1}
            hidden
            onChange={(e) => {
              if (e.target.files?.length) void handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      {/* Controls bar for batch converters */}
      {mode !== "image-cropper" && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            alignItems: "end",
            marginBottom: "14px",
            padding: "12px",
            border: "1px solid var(--border)",
            borderRadius: "10px",
          }}
        >
          {mode === "svg-to-png" ? (
            <>
              <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
                <span>Export scale</span>
                <select
                  value={svgScale}
                  onChange={(e) => setSvgScale(Number(e.target.value))}
                  style={{ padding: "7px 10px", border: "1px solid var(--border)", borderRadius: "8px" }}
                >
                  <option value={1}>1× (native viewBox)</option>
                  <option value={2}>2× (Retina)</option>
                  <option value={3}>3× (High-DPI)</option>
                  <option value={4}>4× (Ultra-sharp)</option>
                </select>
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
                <input
                  type="checkbox"
                  checked={transparentBg}
                  onChange={(e) => setTransparentBg(e.target.checked)}
                />
                Transparent background
              </label>
              {!transparentBg && (
                <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
                  <span>Fill</span>
                  <input type="color" value={matte} onChange={(e) => setMatte(e.target.value)} />
                </label>
              )}
            </>
          ) : (
            <>
              <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
                <span>Output format</span>
                <select
                  value={outputMime}
                  onChange={(e) => setOutputMime(e.target.value as "image/jpeg" | "image/png")}
                  style={{ padding: "7px 10px", border: "1px solid var(--border)", borderRadius: "8px" }}
                >
                  <option value="image/jpeg">JPG (universal)</option>
                  <option value="image/png">PNG (lossless)</option>
                </select>
              </label>
              {outputMime === "image/jpeg" && (
                <>
                  <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
                    <span>Quality ({quality}%)</span>
                    <input
                      type="range"
                      min={50}
                      max={100}
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                    />
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
                    <span>Background</span>
                    <input type="color" value={matte} onChange={(e) => setMatte(e.target.value)} />
                  </label>
                </>
              )}
            </>
          )}
        </div>
      )}

      {mode === "svg-to-png" && showSvgPaste && (
        <div style={{ display: "grid", gap: "8px", marginBottom: "14px" }}>
          <textarea
            value={svgMarkup}
            onChange={(e) => setSvgMarkup(e.target.value)}
            rows={5}
            placeholder="<svg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'>...</svg>"
            style={{
              width: "100%",
              padding: "10px",
              fontFamily: "monospace",
              fontSize: "12px",
              border: "1px solid var(--border)",
              borderRadius: "8px",
            }}
          />
          <div>
            <button type="button" className="primary-button" onClick={handleConvertPastedSvg} disabled={busy}>
              Render pasted SVG to PNG
            </button>
          </div>
        </div>
      )}

      {/* Dropzone when empty */}
      {((mode !== "image-cropper" && outputs.length === 0) || (mode === "image-cropper" && !cropSource)) && (
        <div
          className={`image-dropzone${dragActive ? " is-active" : ""}`}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
        >
          <p className="image-dropzone__title">Drop images here or click to browse</p>
          <p className="image-dropzone__hint">
            Accepted: {spec.acceptedExtensions.map((e) => `.${e}`).join(", ")}. Nothing is uploaded — all processing stays in your browser.
          </p>
        </div>
      )}

      {/* Batch outputs list */}
      {mode !== "image-cropper" && outputs.length > 0 && (
        <div style={{ display: "grid", gap: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
            <span style={{ fontSize: "13px", color: "var(--muted)" }}>
              {outputs.length} converted image(s) · Nothing is uploaded
            </span>
            <div style={{ display: "flex", gap: "8px" }}>
              <button type="button" className="primary-button" onClick={handleDownloadZip}>
                {outputs.length > 1 ? `Download all (${outputs.length}) ZIP` : "Download image"}
              </button>
              <button
                type="button"
                className="ghost-button"
                onClick={() => {
                  clearOutputs(outputs);
                  setOutputs([]);
                  setStatus("");
                }}
              >
                Clear
              </button>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "12px" }}>
            {outputs.map((item) => {
              const delta = sizeDelta(item.sourceBytes, item.outputBytes);
              return (
                <div
                  key={item.id}
                  style={{
                    border: "1px solid var(--border)",
                    borderRadius: "10px",
                    padding: "10px",
                    display: "grid",
                    gap: "6px",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt={item.outputName}
                    loading="lazy"
                    decoding="async"
                    style={{ width: "100%", height: "140px", objectFit: "contain", background: "#f8fafc", borderRadius: "6px" }}
                  />
                  <strong style={{ fontSize: "13px", wordBreak: "break-all" }}>{item.outputName}</strong>
                  <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                    {item.width} × {item.height} · {formatBytes(item.outputBytes)} ({delta.label})
                  </div>
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={() => triggerDownload(item.blob, item.outputName)}
                  >
                    Download
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Interactive Cropper */}
      {mode === "image-cropper" && cropSource && (
        <div style={{ display: "grid", gap: "14px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
            {CROP_RATIOS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className={selectedRatio === preset.value ? "primary-button" : "ghost-button"}
                onClick={() => applyRatioPreset(preset.value)}
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              className="ghost-button"
              onClick={() => setRotation((r) => (((r + 270) % 360) as 0 | 90 | 180 | 270))}
            >
              Rotate −90°
            </button>
            <button
              type="button"
              className="ghost-button"
              onClick={() => setRotation((r) => (((r + 90) % 360) as 0 | 90 | 180 | 270))}
            >
              Rotate +90°
            </button>
            <button type="button" className="ghost-button" onClick={() => setFlipH((v) => !v)}>
              Flip H {flipH ? "✓" : ""}
            </button>
            <button type="button" className="ghost-button" onClick={() => setFlipV((v) => !v)}>
              Flip V {flipV ? "✓" : ""}
            </button>
          </div>

          <div
            style={{
              position: "relative",
              display: "inline-block",
              maxWidth: "100%",
              marginInline: "auto",
              border: "1px solid var(--border)",
              borderRadius: "10px",
              overflow: "hidden",
              background: "#0f172a",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cropSource.url}
              alt={cropSource.name}
              style={{
                display: "block",
                maxWidth: "100%",
                maxHeight: "360px",
                transform: `rotate(${rotation}deg) scale(${flipH ? -1 : 1}, ${flipV ? -1 : 1})`,
              }}
            />
            {rotation === 0 && !flipH && !flipV && (
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: `${(cropRect.x / cropSource.naturalWidth) * 100}%`,
                  top: `${(cropRect.y / cropSource.naturalHeight) * 100}%`,
                  width: `${(cropRect.width / cropSource.naturalWidth) * 100}%`,
                  height: `${(cropRect.height / cropSource.naturalHeight) * 100}%`,
                  border: "2px solid #c8ff4d",
                  boxShadow: "0 0 0 9999px rgba(15, 23, 42, 0.52)",
                  pointerEvents: "none",
                }}
              />
            )}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "10px" }}>
            <label style={{ display: "grid", gap: "4px", fontSize: "12px" }}>
              <span>X (px)</span>
              <input
                type="number"
                min={0}
                max={cropSource.naturalWidth - 1}
                value={cropRect.x}
                onChange={(e) => updateCropField("x", Number(e.target.value))}
                style={{ padding: "7px 8px", border: "1px solid var(--border)", borderRadius: "8px" }}
              />
            </label>
            <label style={{ display: "grid", gap: "4px", fontSize: "12px" }}>
              <span>Y (px)</span>
              <input
                type="number"
                min={0}
                max={cropSource.naturalHeight - 1}
                value={cropRect.y}
                onChange={(e) => updateCropField("y", Number(e.target.value))}
                style={{ padding: "7px 8px", border: "1px solid var(--border)", borderRadius: "8px" }}
              />
            </label>
            <label style={{ display: "grid", gap: "4px", fontSize: "12px" }}>
              <span>Width (px)</span>
              <input
                type="number"
                min={1}
                max={cropSource.naturalWidth}
                value={cropRect.width}
                onChange={(e) => updateCropField("width", Number(e.target.value))}
                style={{ padding: "7px 8px", border: "1px solid var(--border)", borderRadius: "8px" }}
              />
            </label>
            <label style={{ display: "grid", gap: "4px", fontSize: "12px" }}>
              <span>Height (px)</span>
              <input
                type="number"
                min={1}
                max={cropSource.naturalHeight}
                value={cropRect.height}
                onChange={(e) => updateCropField("height", Number(e.target.value))}
                style={{ padding: "7px 8px", border: "1px solid var(--border)", borderRadius: "8px" }}
              />
            </label>
            <label style={{ display: "grid", gap: "4px", fontSize: "12px" }}>
              <span>Format</span>
              <select
                value={cropOutputMime}
                onChange={(e) =>
                  setCropOutputMime(e.target.value as "image/jpeg" | "image/png" | "image/webp")
                }
                style={{ padding: "7px 8px", border: "1px solid var(--border)", borderRadius: "8px" }}
              >
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
              </select>
            </label>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
            <button type="button" className="primary-button" onClick={handleExportCrop} disabled={busy}>
              {busy ? "Exporting..." : `Download cropped image (${cropRect.width}×${cropRect.height})`}
            </button>
            <button
              type="button"
              className="ghost-button"
              onClick={() => {
                setCropSource(null);
                setStatus("");
              }}
            >
              Choose another image
            </button>
          </div>
        </div>
      )}

      {status && (
        <p role="status" style={{ marginTop: "12px", fontSize: "13px", color: "var(--foreground)" }}>
          {status}
        </p>
      )}
      {error && (
        <p role="alert" style={{ marginTop: "12px", fontSize: "13px", color: "#dc2626" }}>
          {error}
        </p>
      )}
    </section>
  );
}
