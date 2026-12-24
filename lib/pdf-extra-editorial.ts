import type { ToolEditorial } from "./tool-editorial";
import type { ToolExample } from "./tool-examples";
import type { ToolVerification } from "./tool-verification";

const check = { reviewed: "2026-12-23", level: "Automated" } as const;
const pdfLimit = "Files up to 50 MB stay strictly in browser tab memory. Unlock password-protected PDFs before local processing.";

export const pdfExtraEditorial: Record<string, ToolEditorial> = {
  "rotate-pdf": {
    overview: [
      "Fix sideways phone scans, upside-down fax pages or landscape tables permanently inside a PDF without re-encoding or uploading confidential documents.",
    ],
    steps: [
      "Drop a PDF file (or click Try sample to load a 3-page sample form).",
      "Choose 90° clockwise, 180° or 90° counter-clockwise, and optionally enter specific pages such as 2, 4-5.",
      "Click Rotate & download PDF to save the updated orientation permanently.",
    ],
    sections: [
      {
        id: "permanent-rotation",
        heading: "Save orientation permanently instead of rotating only in your viewer",
        paragraphs: [
          "Viewer rotate shortcuts only flip how the PDF looks on your own screen; anyone you email the file to still sees sideways pages. Updating the PDF page rotation metadata directly fixes the file permanently for every reader.",
        ],
        toolSlugs: ["delete-pdf-pages", "merge-pdf"],
      },
      {
        id: "selective-pages",
        heading: "Rotate only the sideways pages in a mixed packet",
        paragraphs: [
          "When only page 2 and page 5 were fed sideways into a scanner, enter 2, 5 in the Pages box so upright pages stay untouched.",
        ],
        toolSlugs: ["split-pdf", "add-page-numbers-to-pdf"],
      },
    ],
    useCases: [
      "Fix sideways scanned contracts or IDs before emailing or archiving.",
      "Turn landscape spreadsheet exhibits upright inside a portrait report.",
    ],
    notes: [
      pdfLimit,
      "Rotation adds to each page’s existing rotation angle modulo 360° while preserving selectable vector text.",
    ],
    guideSlugs: ["rotate-pdf-pages-permanently", "merge-pdf-files-without-uploading"],
  },
  "delete-pdf-pages": {
    overview: [
      "Strip blank scanner separator sheets, outdated cover pages or private appendices from a PDF locally without affecting the quality of remaining pages.",
    ],
    steps: [
      "Choose a PDF file (or click Try sample to load a 4-page draft packet).",
      "Enter the page numbers or ranges you want removed—such as 2, 4-5.",
      "Click Remove pages & download PDF to export a clean document containing only the remaining pages.",
    ],
    sections: [
      {
        id: "clean-removal",
        heading: "Remove specific pages while keeping the rest intact",
        paragraphs: [
          "Delete PDF Pages copies every non-deleted page into a fresh PDF with object streams enabled, leaving remaining fonts, links and vector drawings completely lossless.",
        ],
        toolSlugs: ["split-pdf", "rotate-pdf"],
      },
      {
        id: "delete-vs-split",
        heading: "When to use Delete PDF Pages vs. Split PDF",
        paragraphs: [
          "Use Delete PDF Pages when you want to drop 1–3 unwanted sheets from a long document. Use Split PDF when you only want to extract a short range like pages 1-3 out of a 50-page packet.",
        ],
        toolSlugs: ["split-pdf", "compress-pdf"],
      },
    ],
    useCases: [
      "Drop blank back-of-sheet pages created by duplex office scanners.",
      "Remove internal cover notes or pricing pages before sending a proposal.",
    ],
    notes: [
      pdfLimit,
      "Deleting every page in a PDF is blocked so you always export a valid document with at least one page.",
    ],
    guideSlugs: ["remove-pages-from-pdf-without-uploading", "split-pdf-pages-and-extract-ranges"],
  },
  "add-page-numbers-to-pdf": {
    overview: [
      "Stamp clean, readable vector page numbers onto reports, legal packets, proposals or merged PDFs locally—with full control over position, format, cover-page skipping and font size.",
    ],
    steps: [
      "Upload a PDF file (or click Try sample to load a 4-page project brief).",
      "Pick a position (bottom center, bottom right, top right, etc.), label format (Page 1 of N, 1 / N, Page 1 or 1) and whether to skip the cover page.",
      "Check the preview label and click Add page numbers & download PDF.",
    ],
    sections: [
      {
        id: "skip-cover",
        heading: "Skip cover pages and start numbering on content pages",
        paragraphs: [
          "Setting Start on page to 2 with First number at 1 leaves your title page clean while numbering page 2 onward as Page 1 of N—matching standard report and legal brief formatting.",
        ],
        toolSlugs: ["merge-pdf", "delete-pdf-pages"],
      },
      {
        id: "margin-safety",
        heading: "Keep numbers clear of footers and printer trim margins",
        paragraphs: [
          "A 24 pt margin (roughly 1/3 inch) keeps page numbers readable inside standard printable zones. Increase margin or switch to top-right when your document already has dense bottom footers.",
        ],
        toolSlugs: ["compress-pdf", "rotate-pdf"],
      },
    ],
    useCases: [
      "Add continuous Page 1 of N numbering after combining multiple documents with Merge PDF.",
      "Prepare numbered court exhibits, board packets or printed manuals locally.",
    ],
    notes: [
      pdfLimit,
      "Page numbers are drawn as embedded Helvetica vector text on top of each page without rasterizing existing content.",
    ],
    guideSlugs: ["add-page-numbers-to-pdf-documents", "merge-pdf-files-without-uploading"],
  },
  "pdf-to-png": {
    overview: [
      "Render PDF pages to lossless high-DPI PNG images locally in your browser. Keeps crisp text, UI screenshots, charts and line diagrams completely free of JPEG compression halos.",
    ],
    steps: [
      "Drop a PDF file (or click Try sample to load a 2-page slide deck).",
      "Select 2x (144 DPI) for crisp presentations or 3x (216 DPI) for dense diagrams, and optionally filter a page range.",
      "Click Render pages to preview every PNG, then download individual files or the complete ZIP.",
    ],
    sections: [
      {
        id: "lossless-sharpness",
        heading: "Eliminate JPEG ringing around small text and lines",
        paragraphs: [
          "JPEG compression introduces faint speckles around high-contrast black text on white paper. Lossless PNG stores exact rendered pixels so tables, code blocks and diagrams stay razor-sharp.",
        ],
        toolSlugs: ["pdf-to-jpg", "image-cropper"],
      },
      {
        id: "optimize-after-export",
        heading: "Crop or compress exported PNGs for web embedding",
        paragraphs: [
          "After exporting a high-DPI page as PNG, use Image Cropper to isolate a single chart or Image Compressor to trim web payload size.",
        ],
        toolSlugs: ["image-cropper", "image-compressor"],
      },
    ],
    useCases: [
      "Export crisp charts, tables and slides from PDFs for wikis and documentation.",
      "Capture exact high-DPI page images for design reviews without screenshots.",
    ],
    notes: [
      pdfLimit,
      "Lossless PNG files are larger than JPG; switch to PDF to JPG when file size matters more than razor-sharp line art.",
    ],
    guideSlugs: ["convert-pdf-to-lossless-png-images", "convert-pdf-pages-to-jpg-resolution"],
  },
};

export const pdfExtraExamples: Record<string, ToolExample> = {
  "rotate-pdf": {
    scenario: "Rotate page 2 of a 3-page scanned PDF by 90° clockwise while leaving pages 1 and 3 unchanged.",
    observation: "Page 2 updates its PDF rotation dictionary from 0° to 90° permanently while pages 1 and 3 remain at 0° with all vector text preserved.",
  },
  "delete-pdf-pages": {
    scenario: "Delete pages 2 and 4 from a 4-page draft packet.",
    observation: "The exported PDF contains exactly 2 lossless pages (original pages 1 and 3) in order, and attempting to delete 1-4 is rejected before export.",
  },
  "add-page-numbers-to-pdf": {
    scenario: "Stamp bottom-center 'Page 1 of 3' labels starting on page 2 of a 4-page brief (skipping the cover page).",
    observation: "Page 1 stays unnumbered while pages 2, 3 and 4 carry crisp vector Helvetica labels 'Page 1 of 3', 'Page 2 of 3' and 'Page 3 of 3'.",
  },
  "pdf-to-png": {
    scenario: "Render a 2-page A4 slide deck PDF at 2x (144 DPI) directly to lossless PNG.",
    observation: "Each page exports as a 1191 × 1684 PNG with crisp anti-aliased text and zero JPEG compression artifacts.",
  },
};

export const pdfExtraVerification: Record<string, ToolVerification> = {
  "rotate-pdf": {
    ...check,
    method: "Rotate generated multi-page pdf-lib documents across all pages and targeted subsets (90°, 180°, 270°) in Node and inspect resulting page.getRotation().angle values.",
    invariant: "Selected pages advance by the exact requested angle modulo 360° while unselected pages retain their original rotation and total page count stays unchanged.",
    boundary: "Password-protected PDFs must be unlocked first, and rotation modifies page orientation metadata without altering embedded bitmap orientation tags.",
  },
  "delete-pdf-pages": {
    ...check,
    method: "Run deletePdfPagesBuffer on multi-page fixtures in Node, checking remaining page counts, order preservation and rejection when all pages are selected for deletion.",
    invariant: "Every non-deleted page copies losslessly into the output PDF in original order, and deleting all pages always throws an explicit guard error.",
    boundary: "Encrypted PDFs cannot be modified without unlocking first; bookmarks pointing to deleted pages are not carried over to the trimmed PDF.",
  },
  "add-page-numbers-to-pdf": {
    ...check,
    method: "Test formatPageNumberLabel and addPageNumbersToPdfBuffer across positions, formats, cover-page skipping (startFromPage=2) and custom firstNumber in Node.",
    invariant: "Output PDF retains exact page count and stamps crisp embedded Helvetica labels only from startFromPage onward with consistent total counts.",
    boundary: "Stamped labels draw over existing footer areas at the configured margin; increase margin or switch to top alignment if existing footers overlap.",
  },
  "pdf-to-png": {
    ...check,
    method: "Verify PDF validation, page-range filtering, default image/png export routing and same-origin /workers/pdfjs/pdf.worker.min.mjs worker staging.",
    invariant: "PDF to PNG defaults strictly to lossless image/png output without JPEG compression, honoring valid 1-based page ranges and DPI scale multipliers.",
    boundary: "High-DPI (3x) PNG rendering of long 50+ page PDFs uses substantial browser RAM and produces larger files than JPG; filter page ranges for very large files.",
  },
};
