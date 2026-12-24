import type { Guide } from "./guides";

const common = { published: "2026-12-23", updated: "2026-12-23", readTime: "3 min read" } as const;
const pdfRef = {
  title: "PDF 1.7 / ISO 32000-1 Specification",
  publisher: "Adobe / ISO",
  url: "https://opensource.adobe.com/dc-acrobat-sdk-docs/pdfstandards/PDF32000_2008.pdf",
};
const w3cPng = {
  title: "Portable Network Graphics (PNG) Specification",
  publisher: "W3C",
  url: "https://www.w3.org/TR/png-3/",
};

export const pdfExtraGuides: Guide[] = [
  {
    ...common,
    topic: "Images",
    slug: "rotate-pdf-pages-permanently",
    title: "How to rotate PDF pages permanently without uploading",
    description: "Fix sideways scans or upside-down pages permanently in your browser by updating PDF page rotation metadata losslessly.",
    summary: "Use Rotate PDF to write permanent 90°, 180° or 270° rotation angles into all pages or a specific page range so every recipient sees the PDF upright.",
    relatedTools: ["rotate-pdf", "delete-pdf-pages", "merge-pdf"],
    relatedGuides: ["merge-pdf-files-without-uploading", "remove-pages-from-pdf-without-uploading"],
    references: [pdfRef],
    sections: [
      {
        heading: "Why viewer rotation does not fix the file for others",
        paragraphs: [
          "Pressing rotate inside a browser PDF viewer only changes your temporary display state. Updating the /Rotate entry inside the PDF page object saves the new orientation permanently without recompressing images or flattening selectable text.",
        ],
        codeBlocks: [
          {
            label: "Common rotation fixes",
            code: "Sideways scan (top on left)  -> 90° clockwise\nUpside-down page             -> 180°\nSideways scan (top on right) -> 90° counter-clockwise (270°)",
          },
        ],
        toolLinks: [{ slug: "rotate-pdf", label: "Rotate PDF pages permanently" }],
      },
      {
        heading: "Fix only the affected pages in mixed documents",
        paragraphs: [
          "Leave the Pages field blank to rotate an entire document, or enter targeted pages like 2, 4-5 so already-upright pages stay untouched.",
        ],
        toolLinks: [
          { slug: "delete-pdf-pages", label: "Remove blank scanned sheets afterward" },
          { slug: "merge-pdf", label: "Combine fixed PDFs into one packet" },
        ],
      },
    ],
  },
  {
    ...common,
    topic: "Images",
    slug: "remove-pages-from-pdf-without-uploading",
    title: "How to delete unwanted pages from a PDF privately",
    description: "Remove blank scanner sheets, cover notes or private appendix pages from a PDF locally while keeping remaining pages lossless.",
    summary: "Enter the exact page numbers or ranges to drop (such as 2, 4-5) in Delete PDF Pages to export a clean PDF with all remaining pages preserved losslessly.",
    relatedTools: ["delete-pdf-pages", "split-pdf", "merge-pdf"],
    relatedGuides: ["split-pdf-pages-and-extract-ranges", "rotate-pdf-pages-permanently"],
    references: [pdfRef],
    sections: [
      {
        heading: "Choose Delete PDF Pages vs. Split PDF",
        paragraphs: [
          "Both tools copy pages losslessly at the PDF object level, but they optimize opposite tasks: Delete PDF Pages lets you list the few unwanted pages to drop, while Split PDF lets you list the specific pages to keep.",
        ],
        codeBlocks: [
          {
            label: "Examples of pages to delete from a 10-page PDF",
            code: "1        -> removes cover page, keeps pages 2–10\n2, 4, 6  -> removes blank even duplex sheets\n8-10     -> drops trailing appendix pages",
          },
        ],
        toolLinks: [{ slug: "delete-pdf-pages", label: "Delete unwanted PDF pages locally" }],
      },
      {
        heading: "Renumber after trimming pages",
        paragraphs: [
          "After deleting draft or blank pages from a merged packet, stamp fresh sequential numbering with Add Page Numbers to PDF so printed references stay consistent.",
        ],
        toolLinks: [
          { slug: "add-page-numbers-to-pdf", label: "Add clean page numbers after trimming" },
          { slug: "compress-pdf", label: "Compress the trimmed PDF for email" },
        ],
      },
    ],
  },
  {
    ...common,
    topic: "Images",
    slug: "add-page-numbers-to-pdf-documents",
    title: "How to add page numbers to a PDF (and skip the cover page)",
    description: "Stamp crisp vector page numbers onto merged PDFs, reports or legal packets with custom position, format and cover-page skipping.",
    summary: "Set Start on page to 2 and First number to 1 to keep cover pages clean, pick a bottom-center or bottom-right margin of at least 24 pt, and export crisp vector Helvetica numbering.",
    relatedTools: ["add-page-numbers-to-pdf", "merge-pdf", "delete-pdf-pages"],
    relatedGuides: ["merge-pdf-files-without-uploading", "remove-pages-from-pdf-without-uploading"],
    references: [pdfRef],
    sections: [
      {
        heading: "Skip cover pages while keeping total counts accurate",
        paragraphs: [
          "In a 10-page report with an unnumbered title page, setting Start on page to 2 and First number to 1 labels page 2 as 'Page 1 of 9' through page 10 as 'Page 9 of 9'.",
        ],
        codeBlocks: [
          {
            label: "Recommended numbering presets",
            code: "Formal reports / legal:  Bottom center · Page 1 of N · Start on page 2\nCompact handouts:        Bottom right  · 1 / N       · Start on page 1\nDense bottom footers:    Top right     · Page 1      · 24–30 pt margin",
          },
        ],
        toolLinks: [{ slug: "add-page-numbers-to-pdf", label: "Add page numbers to a PDF locally" }],
      },
      {
        heading: "Best order for assembling a finished PDF packet",
        paragraphs: [
          "Merge your files first, fix any sideways pages with Rotate PDF, drop blank sheets with Delete PDF Pages, and stamp page numbers as the final step so numbering is continuous.",
        ],
        toolLinks: [
          { slug: "merge-pdf", label: "Merge PDFs before numbering" },
          { slug: "rotate-pdf", label: "Fix sideways pages before numbering" },
        ],
      },
    ],
  },
  {
    ...common,
    topic: "Images",
    slug: "convert-pdf-to-lossless-png-images",
    title: "How to convert PDF pages to lossless PNG images",
    description: "Export PDF diagrams, tables, slides and small text as crisp lossless high-DPI PNGs without JPEG artifacts or cloud uploads.",
    summary: "Use PDF to PNG at 2x (144 DPI) for sharp screen docs and slides or 3x (216 DPI) for dense diagrams whenever JPEG compression halos would blur text or thin lines.",
    relatedTools: ["pdf-to-png", "pdf-to-jpg", "image-cropper"],
    relatedGuides: ["convert-pdf-pages-to-jpg-resolution", "crop-images-for-social-and-web-ratios"],
    references: [pdfRef, w3cPng],
    sections: [
      {
        heading: "When lossless PNG clearly beats JPG for PDF pages",
        paragraphs: [
          "JPEG excels at natural photographs, but high-contrast black text, financial tables, CAD lines and UI screenshots develop faint ringing artifacts around edges in JPEG. Lossless PNG preserves every anti-aliased pixel cleanly.",
        ],
        codeBlocks: [
          {
            label: "PDF to PNG vs. PDF to JPG decision rule",
            code: "Tables, code, diagrams, UI slides -> PDF to PNG (2x or 3x DPI)\nPhoto brochures, scanned receipts -> PDF to JPG (2x DPI, 85%–88%)",
          },
        ],
        toolLinks: [{ slug: "pdf-to-png", label: "Convert PDF pages to lossless PNG" }],
      },
      {
        heading: "Crop individual charts after exporting",
        paragraphs: [
          "If you only need a single chart or figure from a full PDF page, render that specific page at 2x or 3x to PNG and trim out the surrounding margins with Image Cropper.",
        ],
        toolLinks: [
          { slug: "image-cropper", label: "Crop a figure from an exported PNG" },
          { slug: "pdf-to-jpg", label: "Use PDF to JPG for smaller photo files" },
        ],
      },
    ],
  },
];
