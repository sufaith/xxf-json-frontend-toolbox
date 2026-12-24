"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { buildImagePdf } from "@/lib/pdf-builder";
import {
  addPageNumbersToPdfBuffer,
  checkPdfFile,
  deletePdfPagesBuffer,
  formatPageNumberLabel,
  inspectPdfPageCount,
  makeSamplePdf,
  mergePdfBuffers,
  optimizePdfStructure,
  parsePageRanges,
  pdfToolSpecs,
  rotatePdfBuffer,
  splitPdfBuffer,
  splitPdfEveryN,
  type PageNumberFormat,
  type PageNumberPosition,
  type PdfToolMode,
} from "@/lib/pdf-jobs";
import { formatBytes, sizeDelta } from "@/lib/image-jobs";

type Props = {
  mode: PdfToolMode;
  name: string;
};

type PdfInputItem = {
  id: string;
  name: string;
  size: number;
  bytes: Uint8Array;
  pageCount: number;
};

type RenderedPageItem = {
  pageNumber: number;
  width: number;
  height: number;
  blob: Blob;
  url: string;
  ext: "jpg" | "png";
};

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

async function loadPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/workers/pdfjs/pdf.worker.min.mjs";
  return pdfjs;
}

async function renderPdfPagesToBlobs(
  bytes: Uint8Array,
  options: {
    pages?: number[];
    scale: number;
    mime: "image/jpeg" | "image/png";
    quality: number;
  },
): Promise<RenderedPageItem[]> {
  const pdfjs = await loadPdfJs();
  const loadingTask = pdfjs.getDocument({ data: bytes.slice() });
  const pdf = await loadingTask.promise;
  const total = pdf.numPages;
  const targetPages =
    options.pages && options.pages.length > 0
      ? options.pages.filter((p) => p >= 1 && p <= total)
      : Array.from({ length: total }, (_, i) => i + 1);

  const items: RenderedPageItem[] = [];
  for (const pageNum of targetPages) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: options.scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable.");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Canvas export failed."))),
        options.mime,
        options.mime === "image/jpeg" ? options.quality / 100 : undefined,
      );
    });
    items.push({
      pageNumber: pageNum,
      width: canvas.width,
      height: canvas.height,
      blob,
      url: URL.createObjectURL(blob),
      ext: options.mime === "image/png" ? "png" : "jpg",
    });
  }
  await loadingTask.destroy();
  return items;
}

async function makeBitmapHeavySamplePdf(): Promise<Uint8Array> {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1100;
  const ctx = canvas.getContext("2d");
  if (!ctx) return makeSamplePdf("Sample Report", 2);
  const pages: Array<{ jpegBytes: Uint8Array; width: number; height: number }> = [];
  for (let p = 1; p <= 2; p++) {
    const grad = ctx.createLinearGradient(0, 0, 1600, 1100);
    grad.addColorStop(0, p === 1 ? "#0f172a" : "#1e1b4b");
    grad.addColorStop(1, p === 1 ? "#1d4ed8" : "#0f766e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1600, 1100);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.03 + (i % 5) * 0.015})`;
      ctx.beginPath();
      ctx.arc((i * 173) % 1600, (i * 119 + p * 80) % 1100, 40 + (i % 6) * 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 58px system-ui, sans-serif";
    ctx.fillText(`Scanned Sample Page ${p}`, 90, 160);
    ctx.font = "28px system-ui, sans-serif";
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText("High-resolution bitmap sample for testing local PDF compression", 90, 220);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Canvas failed"))), "image/jpeg", 0.98);
    });
    const jpegBytes = new Uint8Array(await blob.arrayBuffer());
    pages.push({ jpegBytes, width: 1600, height: 1100 });
  }
  return buildImagePdf(pages, { pageSize: "a4", orientation: "auto", margin: "none" });
}

export function PdfWorkbench({ mode, name }: Props) {
  const spec = pdfToolSpecs[mode];
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<PdfInputItem[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  // Split options
  const [splitMode, setSplitMode] = useState<"range" | "every">("range");
  const [pageRangeInput, setPageRangeInput] = useState("1-2");
  const [chunkSize, setChunkSize] = useState(1);

  // PDF to JPG / PNG options
  const [renderMime, setRenderMime] = useState<"image/jpeg" | "image/png">(
    mode === "pdf-to-png" ? "image/png" : "image/jpeg",
  );
  const [renderScale, setRenderScale] = useState(2);
  const [renderQuality, setRenderQuality] = useState(88);
  const [renderRange, setRenderRange] = useState("");
  const [renderedPages, setRenderedPages] = useState<RenderedPageItem[]>([]);

  // Compress options
  const [compressPreset, setCompressPreset] = useState<"balanced" | "small" | "high" | "lossless">("balanced");
  const [compressResult, setCompressResult] = useState<{
    originalBytes: number;
    outputBytes: number;
    blob: Blob;
    filename: string;
    pageCount: number;
  } | null>(null);

  // Rotate options
  const [rotateAngle, setRotateAngle] = useState<90 | 180 | 270>(90);
  const [rotateRange, setRotateRange] = useState("");

  // Delete pages options
  const [deleteRange, setDeleteRange] = useState("2");

  // Page numbers options
  const [numPosition, setNumPosition] = useState<PageNumberPosition>("bottom-center");
  const [numFormat, setNumFormat] = useState<PageNumberFormat>("page-n-of-total");
  const [startFromPage, setStartFromPage] = useState(1);
  const [firstNumber, setFirstNumber] = useState(1);
  const [numFontSize, setNumFontSize] = useState(11);
  const [numMargin, setNumMargin] = useState(24);

  const clearRenderedUrls = useCallback((items: RenderedPageItem[]) => {
    for (const item of items) URL.revokeObjectURL(item.url);
  }, []);

  useEffect(() => {
    return () => {
      clearRenderedUrls(renderedPages);
    };
  }, [clearRenderedUrls, renderedPages]);

  const resetOutputs = useCallback(() => {
    setRenderedPages((prev) => {
      clearRenderedUrls(prev);
      return [];
    });
    setCompressResult(null);
    setStatus("");
    setError("");
  }, [clearRenderedUrls]);

  const addPdfFiles = useCallback(
    async (fileList: FileList | File[]) => {
      setError("");
      setStatus("");
      const incoming = Array.from(fileList);
      const loaded: PdfInputItem[] = [];
      for (const file of incoming) {
        const msg = checkPdfFile(file, mode);
        if (msg) {
          setError(msg);
          continue;
        }
        try {
          const bytes = new Uint8Array(await file.arrayBuffer());
          const pageCount = await inspectPdfPageCount(bytes);
          loaded.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: file.name,
            size: file.size,
            bytes,
            pageCount,
          });
        } catch {
          setError(`Could not read ${file.name}. Password-protected or damaged PDFs cannot be processed locally.`);
        }
      }
      if (loaded.length === 0) return;
      resetOutputs();
      if (spec.maxFiles === 1) {
        const first = loaded[0];
        setFiles([first]);
        if (mode === "split-pdf") {
          setPageRangeInput(first.pageCount > 1 ? `1-${Math.min(2, first.pageCount)}` : "1");
        } else if (mode === "delete-pdf-pages") {
          setDeleteRange(first.pageCount > 1 ? `${first.pageCount}` : "");
        }
      } else {
        setFiles((prev) => [...prev, ...loaded].slice(0, spec.maxFiles));
      }
    },
    [mode, resetOutputs, spec.maxFiles],
  );

  const loadSample = useCallback(async () => {
    setBusy(true);
    setError("");
    resetOutputs();
    try {
      if (mode === "merge-pdf") {
        const a = await makeSamplePdf("Part A", 2);
        const b = await makeSamplePdf("Part B", 2);
        setFiles([
          { id: "sample-a", name: "proposal-part-a.pdf", size: a.byteLength, bytes: a, pageCount: 2 },
          { id: "sample-b", name: "appendix-part-b.pdf", size: b.byteLength, bytes: b, pageCount: 2 },
        ]);
        setStatus("Loaded 2 sample PDFs (4 pages total). Click Merge to combine.");
      } else if (mode === "split-pdf") {
        const doc = await makeSamplePdf("Quarterly Pack", 4);
        setFiles([{ id: "sample-split", name: "quarterly-pack.pdf", size: doc.byteLength, bytes: doc, pageCount: 4 }]);
        setPageRangeInput("1-2, 4");
        setStatus("Loaded a 4-page sample PDF. Adjust the range or split every page.");
      } else if (mode === "pdf-to-jpg" || mode === "pdf-to-png") {
        const doc = await makeSamplePdf("Slide Deck", 2);
        setFiles([{ id: "sample-render", name: "slide-deck.pdf", size: doc.byteLength, bytes: doc, pageCount: 2 }]);
        setStatus(`Loaded a 2-page sample PDF. Click Render pages to export ${mode === "pdf-to-png" ? "PNG" : "JPG"} images.`);
      } else if (mode === "rotate-pdf") {
        const doc = await makeSamplePdf("Scanned Form", 3);
        setFiles([{ id: "sample-rotate", name: "scanned-form.pdf", size: doc.byteLength, bytes: doc, pageCount: 3 }]);
        setRotateRange("");
        setStatus("Loaded a 3-page sample PDF. Pick an angle and click Rotate PDF.");
      } else if (mode === "delete-pdf-pages") {
        const doc = await makeSamplePdf("Draft Packet", 4);
        setFiles([{ id: "sample-delete", name: "draft-packet.pdf", size: doc.byteLength, bytes: doc, pageCount: 4 }]);
        setDeleteRange("2, 4");
        setStatus("Loaded a 4-page sample PDF with pages 2, 4 marked for removal.");
      } else if (mode === "add-page-numbers-to-pdf") {
        const doc = await makeSamplePdf("Project Brief", 4);
        setFiles([{ id: "sample-numbers", name: "project-brief.pdf", size: doc.byteLength, bytes: doc, pageCount: 4 }]);
        setStatus("Loaded a 4-page sample PDF. Choose position/format and click Add page numbers.");
      } else {
        const doc = await makeBitmapHeavySamplePdf();
        setFiles([{ id: "sample-compress", name: "scanned-pages.pdf", size: doc.byteLength, bytes: doc, pageCount: 2 }]);
        setStatus("Loaded a bitmap-heavy 2-page sample PDF. Click Compress PDF to compare sizes.");
      }
    } catch {
      setError("Failed to generate sample PDF.");
    } finally {
      setBusy(false);
    }
  }, [mode, resetOutputs]);

  const moveFile = (index: number, delta: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((item) => item.id !== id));
    resetOutputs();
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setError("Add at least 2 PDF files to merge.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { bytes, pageCount } = await mergePdfBuffers(files.map((f) => f.bytes));
      const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
      triggerDownload(blob, "merged.pdf");
      setStatus(`Merged ${files.length} PDFs (${pageCount} pages, ${formatBytes(blob.size)}) and started download.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to merge PDFs.");
    } finally {
      setBusy(false);
    }
  };

  const handleSplit = async () => {
    const src = files[0];
    if (!src) return;
    setBusy(true);
    setError("");
    const base = src.name.replace(/\.pdf$/i, "") || "document";
    try {
      if (splitMode === "range") {
        const parsed = parsePageRanges(pageRangeInput, src.pageCount);
        if (parsed.error) {
          setError(parsed.error);
          return;
        }
        const bytes = await splitPdfBuffer(src.bytes, parsed.pages);
        const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
        triggerDownload(blob, `${base}-pages.pdf`);
        setStatus(`Extracted ${parsed.pages.length} page(s) (${formatBytes(blob.size)}) into ${base}-pages.pdf.`);
      } else {
        const chunks = await splitPdfEveryN(src.bytes, chunkSize);
        if (chunks.length === 1) {
          const blob = new Blob([new Uint8Array(chunks[0].bytes)], { type: "application/pdf" });
          triggerDownload(blob, `${base}-${chunks[0].label}.pdf`);
          setStatus(`Exported 1 PDF (${formatBytes(blob.size)}).`);
        } else {
          const { default: JSZip } = await import("jszip");
          const zip = new JSZip();
          for (const chunk of chunks) {
            zip.file(`${base}-${chunk.label}.pdf`, chunk.bytes);
          }
          const zipBlob = await zip.generateAsync({ type: "blob" });
          triggerDownload(zipBlob, `${base}-split.zip`);
          setStatus(`Split into ${chunks.length} PDF files inside ${base}-split.zip (${formatBytes(zipBlob.size)}).`);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to split PDF.");
    } finally {
      setBusy(false);
    }
  };

  const handleRenderPages = async () => {
    const src = files[0];
    if (!src) return;
    setBusy(true);
    setError("");
    setRenderedPages((prev) => {
      clearRenderedUrls(prev);
      return [];
    });
    try {
      const parsed = parsePageRanges(renderRange, src.pageCount);
      if (parsed.error) {
        setError(parsed.error);
        return;
      }
      const pages = await renderPdfPagesToBlobs(src.bytes, {
        pages: parsed.pages,
        scale: renderScale,
        mime: renderMime,
        quality: renderQuality,
      });
      setRenderedPages(pages);
      const totalBytes = pages.reduce((acc, item) => acc + item.blob.size, 0);
      setStatus(`Rendered ${pages.length} page(s) (${formatBytes(totalBytes)} total). Download individually or as a ZIP.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to render PDF pages.");
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadAllRendered = async () => {
    if (renderedPages.length === 0) return;
    const base = (files[0]?.name ?? "pdf").replace(/\.pdf$/i, "");
    if (renderedPages.length === 1) {
      const only = renderedPages[0];
      triggerDownload(only.blob, `${base}-page-${only.pageNumber}.${only.ext}`);
      return;
    }
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    for (const item of renderedPages) {
      zip.file(`${base}-page-${String(item.pageNumber).padStart(2, "0")}.${item.ext}`, item.blob);
    }
    const blob = await zip.generateAsync({ type: "blob" });
    triggerDownload(blob, `${base}-images.zip`);
  };

  const handleCompress = async () => {
    const src = files[0];
    if (!src) return;
    setBusy(true);
    setError("");
    setCompressResult(null);
    const base = src.name.replace(/\.pdf$/i, "") || "document";
    try {
      let outBytes: Uint8Array;
      if (compressPreset === "lossless") {
        outBytes = await optimizePdfStructure(src.bytes);
      } else {
        const presetMap = {
          small: { scale: 1.4, quality: 62 },
          balanced: { scale: 1.8, quality: 76 },
          high: { scale: 2.2, quality: 86 },
        }[compressPreset];
        const rendered = await renderPdfPagesToBlobs(src.bytes, {
          scale: presetMap.scale,
          mime: "image/jpeg",
          quality: presetMap.quality,
        });
        const pdfPages: Array<{ jpegBytes: Uint8Array; width: number; height: number }> = [];
        for (const page of rendered) {
          pdfPages.push({
            jpegBytes: new Uint8Array(await page.blob.arrayBuffer()),
            width: page.width,
            height: page.height,
          });
          URL.revokeObjectURL(page.url);
        }
        outBytes = buildImagePdf(pdfPages, {
          pageSize: "fit",
          orientation: "auto",
          margin: "none",
        });
      }
      const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      const delta = sizeDelta(src.size, blob.size);
      setCompressResult({
        originalBytes: src.size,
        outputBytes: blob.size,
        blob,
        filename: `${base}-compressed.pdf`,
        pageCount: src.pageCount,
      });
      setStatus(
        blob.size < src.size
          ? `Compressed from ${formatBytes(src.size)} to ${formatBytes(blob.size)} (${delta.label}).`
          : `Output is ${formatBytes(blob.size)} (${delta.label}). Text-only vector PDFs are already compact—try Small mode or keep the original.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to compress PDF.");
    } finally {
      setBusy(false);
    }
  };

  const handleRotate = async () => {
    const src = files[0];
    if (!src) return;
    setBusy(true);
    setError("");
    const base = src.name.replace(/\.pdf$/i, "") || "document";
    try {
      const parsed = parsePageRanges(rotateRange, src.pageCount);
      if (parsed.error) {
        setError(parsed.error);
        return;
      }
      const { bytes, rotatedCount } = await rotatePdfBuffer(src.bytes, rotateAngle, parsed.pages);
      const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
      triggerDownload(blob, `${base}-rotated.pdf`);
      setStatus(`Rotated ${rotatedCount} page(s) by ${rotateAngle}° (${formatBytes(blob.size)}) and started download.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to rotate PDF.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePages = async () => {
    const src = files[0];
    if (!src) return;
    setBusy(true);
    setError("");
    const base = src.name.replace(/\.pdf$/i, "") || "document";
    try {
      if (!deleteRange.trim()) {
        setError("Enter at least one page number or range to delete (for example: 2, 4-5).");
        return;
      }
      const parsed = parsePageRanges(deleteRange, src.pageCount);
      if (parsed.error) {
        setError(parsed.error);
        return;
      }
      const { bytes, remainingPages } = await deletePdfPagesBuffer(src.bytes, parsed.pages);
      const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
      triggerDownload(blob, `${base}-trimmed.pdf`);
      setStatus(
        `Removed ${parsed.pages.length} page(s). Exported ${remainingPages} remaining page(s) (${formatBytes(blob.size)}).`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete pages.");
    } finally {
      setBusy(false);
    }
  };

  const handleAddPageNumbers = async () => {
    const src = files[0];
    if (!src) return;
    setBusy(true);
    setError("");
    const base = src.name.replace(/\.pdf$/i, "") || "document";
    try {
      const { bytes, numberedCount } = await addPageNumbersToPdfBuffer(src.bytes, {
        position: numPosition,
        format: numFormat,
        startFromPage,
        firstNumber,
        fontSize: numFontSize,
        margin: numMargin,
      });
      const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
      triggerDownload(blob, `${base}-numbered.pdf`);
      setStatus(`Stamped page numbers on ${numberedCount} page(s) (${formatBytes(blob.size)}) and started download.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add page numbers.");
    } finally {
      setBusy(false);
    }
  };

  const totalPages = files.reduce((sum, item) => sum + item.pageCount, 0);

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
        if (e.dataTransfer.files?.length) void addPdfFiles(e.dataTransfer.files);
      }}
    >
      <div className="image-compressor-workbench__head">
        <div>
          <span className="tool-badge">{spec.badge}</span>
          <h1>{name}</h1>
          <p>{spec.subtitle}</p>
        </div>
        <div className="image-compressor-workbench__actions">
          <button type="button" className="ghost-button" onClick={loadSample} disabled={busy}>
            Try sample
          </button>
          <button
            type="button"
            className="primary-button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            {spec.maxFiles > 1 ? "Choose PDFs" : "Choose PDF"}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept={spec.accepts}
            multiple={spec.maxFiles > 1}
            hidden
            onChange={(e) => {
              if (e.target.files?.length) void addPdfFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      {files.length === 0 ? (
        <div
          className={`image-dropzone${dragActive ? " is-active" : ""}`}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
        >
          <p className="image-dropzone__title">Drop PDF files here or click to browse</p>
          <p className="image-dropzone__hint">
            Up to {spec.maxFiles > 1 ? `${spec.maxFiles} PDFs, ` : ""}50 MB per file. Nothing is uploaded — all PDF processing stays in your browser.
          </p>
        </div>
      ) : (
        <div className="image-transform-body" style={{ display: "grid", gap: "16px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "13px", color: "var(--muted)" }}>
              {files.length} file(s) · {totalPages} page(s) · {formatBytes(files.reduce((a, b) => a + b.size, 0))} · Nothing is uploaded
            </span>
            <button
              type="button"
              className="ghost-button"
              onClick={() => {
                setFiles([]);
                resetOutputs();
              }}
              disabled={busy}
            >
              Clear all
            </button>
          </div>

          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "8px" }}>
            {files.map((item, idx) => (
              <li
                key={item.id}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                  padding: "10px 12px",
                  border: "1px solid var(--border)",
                  borderRadius: "10px",
                  background: "var(--surface)",
                }}
              >
                <div>
                  <strong style={{ fontSize: "14px" }}>{item.name}</strong>
                  <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                    {item.pageCount} page(s) · {formatBytes(item.size)}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "6px" }}>
                  {mode === "merge-pdf" && (
                    <>
                      <button
                        type="button"
                        className="ghost-button"
                        onClick={() => moveFile(idx, -1)}
                        disabled={idx === 0 || busy}
                        aria-label={`Move ${item.name} up`}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="ghost-button"
                        onClick={() => moveFile(idx, 1)}
                        disabled={idx === files.length - 1 || busy}
                        aria-label={`Move ${item.name} down`}
                      >
                        ↓
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={() => removeFile(item.id)}
                    disabled={busy}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {mode === "merge-pdf" && (
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button
                type="button"
                className="primary-button"
                onClick={handleMerge}
                disabled={busy || files.length < 2}
              >
                {busy ? "Merging..." : `Merge ${files.length} PDFs (${totalPages} pages)`}
              </button>
            </div>
          )}

          {mode === "split-pdf" && (
            <div style={{ display: "grid", gap: "12px", padding: "14px", border: "1px solid var(--border)", borderRadius: "10px" }}>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
                  <input type="radio" name="split-mode" checked={splitMode === "range"} onChange={() => setSplitMode("range")} />
                  Extract page range into one PDF
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
                  <input type="radio" name="split-mode" checked={splitMode === "every"} onChange={() => setSplitMode("every")} />
                  Split every N pages (ZIP)
                </label>
              </div>
              {splitMode === "range" ? (
                <label style={{ display: "grid", gap: "4px", maxWidth: "360px", fontSize: "13px" }}>
                  <span>Pages to extract (1–{files[0].pageCount}, e.g. 1-3, 5)</span>
                  <input
                    type="text"
                    value={pageRangeInput}
                    onChange={(e) => setPageRangeInput(e.target.value)}
                    placeholder="1-3, 5"
                    style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px" }}
                  />
                </label>
              ) : (
                <label style={{ display: "grid", gap: "4px", maxWidth: "220px", fontSize: "13px" }}>
                  <span>Pages per output PDF</span>
                  <input
                    type="number"
                    min={1}
                    max={files[0].pageCount}
                    value={chunkSize}
                    onChange={(e) => setChunkSize(Math.max(1, Number(e.target.value) || 1))}
                    style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px" }}
                  />
                </label>
              )}
              <div>
                <button type="button" className="primary-button" onClick={handleSplit} disabled={busy}>
                  {busy ? "Splitting..." : splitMode === "range" ? "Extract pages to PDF" : "Split & download ZIP"}
                </button>
              </div>
            </div>
          )}

          {(mode === "pdf-to-jpg" || mode === "pdf-to-png") && (
            <div style={{ display: "grid", gap: "12px", padding: "14px", border: "1px solid var(--border)", borderRadius: "10px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "end" }}>
                <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
                  <span>Format</span>
                  <select
                    value={renderMime}
                    onChange={(e) => setRenderMime(e.target.value as "image/jpeg" | "image/png")}
                    style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px" }}
                  >
                    <option value="image/png">PNG (lossless)</option>
                    <option value="image/jpeg">JPG (smaller)</option>
                  </select>
                </label>
                <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
                  <span>Resolution</span>
                  <select
                    value={renderScale}
                    onChange={(e) => setRenderScale(Number(e.target.value))}
                    style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px" }}
                  >
                    <option value={1}>1× (72 DPI — quick preview)</option>
                    <option value={1.5}>1.5× (108 DPI — web)</option>
                    <option value={2}>2× (144 DPI — crisp default)</option>
                    <option value={3}>3× (216 DPI — print/zoom)</option>
                  </select>
                </label>
                {renderMime === "image/jpeg" && (
                  <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
                    <span>JPG quality ({renderQuality}%)</span>
                    <input type="range" min={50} max={100} value={renderQuality} onChange={(e) => setRenderQuality(Number(e.target.value))} />
                  </label>
                )}
                <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
                  <span>Pages (blank = all)</span>
                  <input
                    type="text"
                    value={renderRange}
                    onChange={(e) => setRenderRange(e.target.value)}
                    placeholder={`1-${files[0].pageCount}`}
                    style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px", width: "140px" }}
                  />
                </label>
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button type="button" className="primary-button" onClick={handleRenderPages} disabled={busy}>
                  {busy ? "Rendering..." : "Render pages"}
                </button>
                {renderedPages.length > 0 && (
                  <button type="button" className="ghost-button" onClick={handleDownloadAllRendered}>
                    {renderedPages.length > 1 ? `Download all (${renderedPages.length}) as ZIP` : "Download image"}
                  </button>
                )}
              </div>
              {renderedPages.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "12px" }}>
                  {renderedPages.map((page) => (
                    <div
                      key={page.pageNumber}
                      style={{
                        border: "1px solid var(--border)",
                        borderRadius: "10px",
                        padding: "8px",
                        display: "grid",
                        gap: "6px",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={page.url}
                        alt={`Page ${page.pageNumber}`}
                        loading="lazy"
                        decoding="async"
                        style={{ width: "100%", height: "140px", objectFit: "contain", background: "#f8fafc", borderRadius: "6px" }}
                      />
                      <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                        Page {page.pageNumber} · {page.width}×{page.height} · {formatBytes(page.blob.size)}
                      </div>
                      <button
                        type="button"
                        className="ghost-button"
                        onClick={() =>
                          triggerDownload(
                            page.blob,
                            `${(files[0]?.name ?? "pdf").replace(/\.pdf$/i, "")}-page-${page.pageNumber}.${page.ext}`,
                          )
                        }
                      >
                        Download .{page.ext}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {mode === "compress-pdf" && (
            <div style={{ display: "grid", gap: "12px", padding: "14px", border: "1px solid var(--border)", borderRadius: "10px" }}>
              <label style={{ display: "grid", gap: "4px", maxWidth: "360px", fontSize: "13px" }}>
                <span>Compression preset</span>
                <select
                  value={compressPreset}
                  onChange={(e) => setCompressPreset(e.target.value as "balanced" | "small" | "high" | "lossless")}
                  style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px" }}
                >
                  <option value="balanced">Balanced (130 DPI, 76% JPG — recommended for scans)</option>
                  <option value="small">Smallest file (100 DPI, 62% JPG — email/forms)</option>
                  <option value="high">High quality (160 DPI, 86% JPG)</option>
                  <option value="lossless">Lossless structure cleanup (keeps selectable text)</option>
                </select>
              </label>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button type="button" className="primary-button" onClick={handleCompress} disabled={busy}>
                  {busy ? "Compressing..." : "Compress PDF"}
                </button>
                {compressResult && (
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={() => triggerDownload(compressResult.blob, compressResult.filename)}
                  >
                    Download compressed PDF ({formatBytes(compressResult.outputBytes)})
                  </button>
                )}
              </div>
              {compressResult && (
                <div style={{ fontSize: "13px", color: "var(--muted)" }}>
                  Original: <strong>{formatBytes(compressResult.originalBytes)}</strong> → Compressed:{" "}
                  <strong>{formatBytes(compressResult.outputBytes)}</strong> (
                  {sizeDelta(compressResult.originalBytes, compressResult.outputBytes).label})
                </div>
              )}
            </div>
          )}

          {mode === "rotate-pdf" && (
            <div style={{ display: "grid", gap: "12px", padding: "14px", border: "1px solid var(--border)", borderRadius: "10px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "end" }}>
                <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
                  <span>Rotation angle</span>
                  <select
                    value={rotateAngle}
                    onChange={(e) => setRotateAngle(Number(e.target.value) as 90 | 180 | 270)}
                    style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px" }}
                  >
                    <option value={90}>90° clockwise</option>
                    <option value={180}>180° (flip upside down)</option>
                    <option value={270}>90° counter-clockwise (270°)</option>
                  </select>
                </label>
                <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
                  <span>Pages (blank = all 1–{files[0].pageCount})</span>
                  <input
                    type="text"
                    value={rotateRange}
                    onChange={(e) => setRotateRange(e.target.value)}
                    placeholder={`1-${files[0].pageCount}`}
                    style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px", width: "180px" }}
                  />
                </label>
              </div>
              <div>
                <button type="button" className="primary-button" onClick={handleRotate} disabled={busy}>
                  {busy ? "Rotating..." : "Rotate & download PDF"}
                </button>
              </div>
            </div>
          )}

          {mode === "delete-pdf-pages" && (
            <div style={{ display: "grid", gap: "12px", padding: "14px", border: "1px solid var(--border)", borderRadius: "10px" }}>
              <label style={{ display: "grid", gap: "4px", maxWidth: "360px", fontSize: "13px" }}>
                <span>Pages to remove (1–{files[0].pageCount}, e.g. 2, 4-5)</span>
                <input
                  type="text"
                  value={deleteRange}
                  onChange={(e) => setDeleteRange(e.target.value)}
                  placeholder="2, 4"
                  style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px" }}
                />
              </label>
              <div>
                <button type="button" className="primary-button" onClick={handleDeletePages} disabled={busy}>
                  {busy ? "Removing..." : "Remove pages & download PDF"}
                </button>
              </div>
            </div>
          )}

          {mode === "add-page-numbers-to-pdf" && (
            <div style={{ display: "grid", gap: "12px", padding: "14px", border: "1px solid var(--border)", borderRadius: "10px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "end" }}>
                <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
                  <span>Position</span>
                  <select
                    value={numPosition}
                    onChange={(e) => setNumPosition(e.target.value as PageNumberPosition)}
                    style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px" }}
                  >
                    <option value="bottom-center">Bottom center</option>
                    <option value="bottom-right">Bottom right</option>
                    <option value="bottom-left">Bottom left</option>
                    <option value="top-right">Top right</option>
                    <option value="top-center">Top center</option>
                  </select>
                </label>
                <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
                  <span>Label format</span>
                  <select
                    value={numFormat}
                    onChange={(e) => setNumFormat(e.target.value as PageNumberFormat)}
                    style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px" }}
                  >
                    <option value="page-n-of-total">Page 1 of {files[0].pageCount}</option>
                    <option value="n-of-total">1 / {files[0].pageCount}</option>
                    <option value="page-n">Page 1</option>
                    <option value="n">1</option>
                  </select>
                </label>
                <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
                  <span>Start on page</span>
                  <input
                    type="number"
                    min={1}
                    max={files[0].pageCount}
                    value={startFromPage}
                    onChange={(e) => setStartFromPage(Math.max(1, Number(e.target.value) || 1))}
                    style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px", width: "90px" }}
                  />
                </label>
                <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
                  <span>First number</span>
                  <input
                    type="number"
                    min={1}
                    max={9999}
                    value={firstNumber}
                    onChange={(e) => setFirstNumber(Math.max(1, Number(e.target.value) || 1))}
                    style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px", width: "90px" }}
                  />
                </label>
                <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
                  <span>Font size (pt)</span>
                  <input
                    type="number"
                    min={8}
                    max={28}
                    value={numFontSize}
                    onChange={(e) => setNumFontSize(Math.max(8, Math.min(28, Number(e.target.value) || 11)))}
                    style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px", width: "80px" }}
                  />
                </label>
                <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
                  <span>Margin (pt)</span>
                  <input
                    type="number"
                    min={12}
                    max={72}
                    value={numMargin}
                    onChange={(e) => setNumMargin(Math.max(12, Math.min(72, Number(e.target.value) || 24)))}
                    style={{ padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px", width: "80px" }}
                  />
                </label>
              </div>
              <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                Preview label: <strong>{formatPageNumberLabel(firstNumber, firstNumber + Math.max(0, files[0].pageCount - startFromPage), numFormat)}</strong>
              </div>
              <div>
                <button type="button" className="primary-button" onClick={handleAddPageNumbers} disabled={busy}>
                  {busy ? "Stamping..." : "Add page numbers & download PDF"}
                </button>
              </div>
            </div>
          )}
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
