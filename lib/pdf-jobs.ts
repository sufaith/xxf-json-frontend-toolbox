import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";

export const pdfToolModes = [
  "merge-pdf",
  "split-pdf",
  "pdf-to-jpg",
  "pdf-to-png",
  "compress-pdf",
  "rotate-pdf",
  "delete-pdf-pages",
  "add-page-numbers-to-pdf",
] as const;

export type PdfToolMode = (typeof pdfToolModes)[number];

export type PdfToolSpec = {
  badge: string;
  accepts: string;
  maxFiles: number;
  maxBytes: number;
  outputLabel: string;
  subtitle: string;
  features: string[];
};

export const MAX_PDF_BYTES = 50 * 1024 * 1024;

export const pdfToolSpecs: Record<PdfToolMode, PdfToolSpec> = {
  "merge-pdf": {
    badge: "PDF",
    accepts: "application/pdf,.pdf",
    maxFiles: 30,
    maxBytes: MAX_PDF_BYTES,
    outputLabel: "Merged PDF",
    subtitle: "Combine multiple PDF documents in order locally",
    features: [
      "Merge up to 30 PDFs in browser",
      "Reorder files before combining",
      "Preserves vector text and page sizes",
      "Instant page count readout",
      "Nothing is uploaded",
    ],
  },
  "split-pdf": {
    badge: "PDF",
    accepts: "application/pdf,.pdf",
    maxFiles: 1,
    maxBytes: MAX_PDF_BYTES,
    outputLabel: "Split PDF",
    subtitle: "Extract specific page ranges or split every page into a ZIP",
    features: [
      "Extract custom page ranges (e.g. 1-3, 5)",
      "Split every N pages into a ZIP archive",
      "Lossless vector page extraction",
      "Validates ranges against page count",
      "Nothing is uploaded",
    ],
  },
  "pdf-to-jpg": {
    badge: "JPG",
    accepts: "application/pdf,.pdf",
    maxFiles: 1,
    maxBytes: MAX_PDF_BYTES,
    outputLabel: "JPG / PNG",
    subtitle: "Render PDF pages to crisp JPG or PNG images locally",
    features: [
      "72 to 216 DPI resolution scale",
      "JPG or lossless PNG output",
      "Optional page range selection",
      "Single page or batch ZIP download",
      "Nothing is uploaded",
    ],
  },
  "pdf-to-png": {
    badge: "PNG",
    accepts: "application/pdf,.pdf",
    maxFiles: 1,
    maxBytes: MAX_PDF_BYTES,
    outputLabel: "PNG",
    subtitle: "Export PDF pages as lossless high-DPI PNG images locally",
    features: [
      "Lossless PNG export with zero JPEG artifacts",
      "72 to 216 DPI resolution scale",
      "Optional page range selection",
      "Single page or batch ZIP download",
      "Nothing is uploaded",
    ],
  },
  "compress-pdf": {
    badge: "PDF",
    accepts: "application/pdf,.pdf",
    maxFiles: 1,
    maxBytes: MAX_PDF_BYTES,
    outputLabel: "Compressed PDF",
    subtitle: "Reduce PDF file size locally with quality and DPI presets",
    features: [
      "Screen, Balanced, High and Lossless modes",
      "Before and after byte comparison",
      "Warns when output is larger than source",
      "Keeps every page private in browser",
      "Nothing is uploaded",
    ],
  },
  "rotate-pdf": {
    badge: "PDF",
    accepts: "application/pdf,.pdf",
    maxFiles: 1,
    maxBytes: MAX_PDF_BYTES,
    outputLabel: "Rotated PDF",
    subtitle: "Rotate all or selected PDF pages by 90°, 180° or 270° permanently",
    features: [
      "Rotate 90° clockwise, 180° or 90° counter-clockwise",
      "Apply to all pages or specific page ranges",
      "Lossless rotation keeps vector text selectable",
      "Instant local PDF download",
      "Nothing is uploaded",
    ],
  },
  "delete-pdf-pages": {
    badge: "PDF",
    accepts: "application/pdf,.pdf",
    maxFiles: 1,
    maxBytes: MAX_PDF_BYTES,
    outputLabel: "Trimmed PDF",
    subtitle: "Remove unwanted pages or ranges from a PDF locally",
    features: [
      "Delete single pages or ranges (e.g. 2, 4-5)",
      "Shows remaining page count before export",
      "Lossless vector page preservation",
      "Blocks removing every page accidentally",
      "Nothing is uploaded",
    ],
  },
  "add-page-numbers-to-pdf": {
    badge: "PDF",
    accepts: "application/pdf,.pdf",
    maxFiles: 1,
    maxBytes: MAX_PDF_BYTES,
    outputLabel: "Numbered PDF",
    subtitle: "Stamp clean vector page numbers onto PDF pages locally",
    features: [
      "Bottom or top alignment (left, center, right)",
      "Formats: 1, Page 1, 1 / N, Page 1 of N",
      "Skip cover page and customize starting number",
      "Crisp embedded Helvetica vector text",
      "Nothing is uploaded",
    ],
  },
};

export function checkPdfFile(
  file: { name: string; type: string; size: number },
  mode: PdfToolMode,
): string | null {
  const spec = pdfToolSpecs[mode];
  if (file.size <= 0) return `${file.name} is empty.`;
  if (file.size > spec.maxBytes) return `${file.name} exceeds the 50 MB browser limit.`;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const isPdf = file.type === "application/pdf" || ext === "pdf";
  if (!isPdf) return `${file.name} is not a PDF file (.pdf).`;
  return null;
}

export function parsePageRanges(
  input: string,
  totalPages: number,
): { pages: number[]; error?: string } {
  if (totalPages < 1) return { pages: [], error: "PDF has no pages." };
  const trimmed = input.trim();
  if (!trimmed) {
    return { pages: Array.from({ length: totalPages }, (_, i) => i + 1) };
  }
  const tokens = trimmed.split(",").map((t) => t.trim()).filter(Boolean);
  if (tokens.length === 0) {
    return { pages: [], error: "Enter at least one page number or range (for example: 1-3, 5)." };
  }
  const pages: number[] = [];
  const seen = new Set<number>();
  for (const token of tokens) {
    const rangeMatch = token.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        return {
          pages: [],
          error: `Range "${token}" is outside the document's 1–${totalPages} page bounds.`,
        };
      }
      if (start > end) {
        return {
          pages: [],
          error: `Range "${token}" has a start page greater than its end page.`,
        };
      }
      for (let p = start; p <= end; p++) {
        if (!seen.has(p)) {
          seen.add(p);
          pages.push(p);
        }
      }
      continue;
    }
    if (/^\d+$/.test(token)) {
      const p = Number(token);
      if (p < 1 || p > totalPages) {
        return {
          pages: [],
          error: `Page ${p} is outside the document's 1–${totalPages} page bounds.`,
        };
      }
      if (!seen.has(p)) {
        seen.add(p);
        pages.push(p);
      }
      continue;
    }
    return {
      pages: [],
      error: `Invalid page token "${token}". Use numbers and ranges like 1-3, 5.`,
    };
  }
  return { pages };
}

export async function mergePdfBuffers(
  buffers: Uint8Array[],
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (buffers.length === 0) throw new Error("Add at least one PDF file to merge.");
  const merged = await PDFDocument.create();
  let totalPages = 0;
  for (const buf of buffers) {
    const src = await PDFDocument.load(buf, { ignoreEncryption: false });
    const indices = src.getPageIndices();
    const copied = await merged.copyPages(src, indices);
    for (const page of copied) merged.addPage(page);
    totalPages += copied.length;
  }
  const bytes = await merged.save({ useObjectStreams: true });
  return { bytes, pageCount: totalPages };
}

export async function splitPdfBuffer(
  buffer: Uint8Array,
  oneBasedPages: number[],
): Promise<Uint8Array> {
  if (oneBasedPages.length === 0) throw new Error("Select at least one page to extract.");
  const src = await PDFDocument.load(buffer, { ignoreEncryption: false });
  const total = src.getPageCount();
  const zeroIndices = oneBasedPages.map((p) => {
    if (p < 1 || p > total) throw new Error(`Page ${p} out of range (1–${total}).`);
    return p - 1;
  });
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, zeroIndices);
  for (const page of copied) out.addPage(page);
  return out.save({ useObjectStreams: true });
}

export async function splitPdfEveryN(
  buffer: Uint8Array,
  chunkSize: number,
): Promise<Array<{ label: string; bytes: Uint8Array; pageCount: number }>> {
  const step = Math.max(1, Math.floor(chunkSize));
  const src = await PDFDocument.load(buffer, { ignoreEncryption: false });
  const total = src.getPageCount();
  const chunks: Array<{ label: string; bytes: Uint8Array; pageCount: number }> = [];
  for (let start = 0; start < total; start += step) {
    const end = Math.min(total, start + step);
    const out = await PDFDocument.create();
    const indices: number[] = [];
    for (let i = start; i < end; i++) indices.push(i);
    const copied = await out.copyPages(src, indices);
    for (const page of copied) out.addPage(page);
    const label = start + 1 === end ? `page-${start + 1}` : `pages-${start + 1}-${end}`;
    chunks.push({
      label,
      bytes: await out.save({ useObjectStreams: true }),
      pageCount: copied.length,
    });
  }
  return chunks;
}

export async function rotatePdfBuffer(
  buffer: Uint8Array,
  angle: 90 | 180 | 270,
  oneBasedPages?: number[],
): Promise<{ bytes: Uint8Array; rotatedCount: number }> {
  const doc = await PDFDocument.load(buffer, { ignoreEncryption: false });
  const total = doc.getPageCount();
  const targetPages =
    oneBasedPages && oneBasedPages.length > 0
      ? oneBasedPages
      : Array.from({ length: total }, (_, i) => i + 1);
  let rotatedCount = 0;
  for (const p of targetPages) {
    if (p < 1 || p > total) throw new Error(`Page ${p} out of range (1–${total}).`);
    const page = doc.getPage(p - 1);
    const current = page.getRotation().angle;
    page.setRotation(degrees((current + angle) % 360));
    rotatedCount++;
  }
  const bytes = await doc.save({ useObjectStreams: true });
  return { bytes, rotatedCount };
}

export async function deletePdfPagesBuffer(
  buffer: Uint8Array,
  oneBasedPagesToDelete: number[],
): Promise<{ bytes: Uint8Array; remainingPages: number }> {
  const src = await PDFDocument.load(buffer, { ignoreEncryption: false });
  const total = src.getPageCount();
  const deleteSet = new Set(oneBasedPagesToDelete);
  const keepIndices: number[] = [];
  for (let p = 1; p <= total; p++) {
    if (!deleteSet.has(p)) keepIndices.push(p - 1);
  }
  if (keepIndices.length === 0) {
    throw new Error("Cannot delete every page in the PDF. Leave at least 1 page.");
  }
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, keepIndices);
  for (const page of copied) out.addPage(page);
  const bytes = await out.save({ useObjectStreams: true });
  return { bytes, remainingPages: copied.length };
}

export type PageNumberPosition =
  | "bottom-center"
  | "bottom-right"
  | "bottom-left"
  | "top-right"
  | "top-center";

export type PageNumberFormat = "n" | "page-n" | "n-of-total" | "page-n-of-total";

export function formatPageNumberLabel(
  displayNumber: number,
  displayTotal: number,
  format: PageNumberFormat,
): string {
  if (format === "n") return `${displayNumber}`;
  if (format === "page-n") return `Page ${displayNumber}`;
  if (format === "n-of-total") return `${displayNumber} / ${displayTotal}`;
  return `Page ${displayNumber} of ${displayTotal}`;
}

export async function addPageNumbersToPdfBuffer(
  buffer: Uint8Array,
  options: {
    position: PageNumberPosition;
    format: PageNumberFormat;
    startFromPage: number;
    firstNumber: number;
    fontSize: number;
    margin: number;
  },
): Promise<{ bytes: Uint8Array; numberedCount: number }> {
  const doc = await PDFDocument.load(buffer, { ignoreEncryption: false });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const total = doc.getPageCount();
  const startIdx = Math.max(0, Math.min(total - 1, Math.floor(options.startFromPage) - 1));
  const fontSize = Math.max(8, Math.min(36, options.fontSize));
  const margin = Math.max(12, Math.min(72, options.margin));
  const numberedTotal = total - startIdx;
  const displayTotal = options.firstNumber + numberedTotal - 1;

  let numberedCount = 0;
  for (let i = startIdx; i < total; i++) {
    const page = doc.getPage(i);
    const { width, height } = page.getSize();
    const displayNum = options.firstNumber + (i - startIdx);
    const text = formatPageNumberLabel(displayNum, displayTotal, options.format);
    const textWidth = font.widthOfTextAtSize(text, fontSize);

    let x = (width - textWidth) / 2;
    if (options.position.endsWith("left")) x = margin;
    else if (options.position.endsWith("right")) x = Math.max(margin, width - textWidth - margin);

    const y = options.position.startsWith("top") ? Math.max(margin, height - margin - fontSize) : margin;
    page.drawText(text, {
      x,
      y,
      size: fontSize,
      font,
      color: rgb(0.2, 0.23, 0.29),
    });
    numberedCount++;
  }
  const bytes = await doc.save({ useObjectStreams: true });
  return { bytes, numberedCount };
}

export async function optimizePdfStructure(buffer: Uint8Array): Promise<Uint8Array> {
  const src = await PDFDocument.load(buffer, { ignoreEncryption: false });
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, src.getPageIndices());
  for (const page of copied) out.addPage(page);
  return out.save({ useObjectStreams: true, addDefaultPage: false });
}

export async function inspectPdfPageCount(buffer: Uint8Array): Promise<number> {
  const doc = await PDFDocument.load(buffer, { ignoreEncryption: false });
  return doc.getPageCount();
}

export async function makeSamplePdf(title: string, pageCount: number): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const count = Math.max(1, Math.min(12, pageCount));
  for (let i = 0; i < count; i++) {
    const page = doc.addPage([595.28, 841.89]);
    page.drawRectangle({
      x: 42,
      y: 720,
      width: 511,
      height: 76,
      color: rgb(0.09, 0.13, 0.19),
    });
    page.drawText(`${title} — Page ${i + 1} of ${count}`, {
      x: 60,
      y: 752,
      size: 18,
      font: bold,
      color: rgb(0.84, 0.98, 0.35),
    });
    page.drawText("Generated locally in your browser by XXF Tools for testing.", {
      x: 60,
      y: 682,
      size: 12,
      font: regular,
      color: rgb(0.22, 0.25, 0.32),
    });
    page.drawRectangle({
      x: 60,
      y: 440,
      width: 475,
      height: 210,
      color: rgb(0.95, 0.96, 0.98),
      borderColor: rgb(0.78, 0.82, 0.88),
      borderWidth: 1,
    });
    page.drawText(`Section ${i + 1}: Sample printable block`, {
      x: 84,
      y: 605,
      size: 14,
      font: bold,
      color: rgb(0.12, 0.16, 0.24),
    });
    page.drawText("Test local PDF merging, splitting, rotation, page deletion, numbering and image export.", {
      x: 84,
      y: 576,
      size: 11,
      font: regular,
      color: rgb(0.32, 0.36, 0.44),
    });
  }
  return doc.save({ useObjectStreams: true });
}
