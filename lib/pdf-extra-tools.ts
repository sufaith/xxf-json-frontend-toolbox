import type { ToolDefinition } from "./tools";

const published = "2026-12-23";

export const pdfExtraTools: ToolDefinition[] = [
  {
    slug: "rotate-pdf",
    name: "Rotate PDF",
    eyebrow: "Fix sideways PDF pages",
    category: "Image",
    kind: "image-transform",
    usesInput: false,
    published,
    contentUpdated: published,
    seoTitle: "Rotate PDF Online Free – Permanently Rotate PDF Pages Locally",
    description: "Rotate all or selected PDF pages by 90° clockwise, 180° or 90° counter-clockwise locally in your browser. Saves permanent rotation with zero uploads.",
    seoDescription: "Rotate PDF pages permanently online for free without uploading. Turn all pages or specific ranges (1, 3-5) by 90°, 180° or 270° losslessly in your browser.",
    keywords: ["rotate pdf", "rotate pdf pages", "turn pdf sideways", "fix upside down pdf", "rotate pdf online free"],
    inputLabel: "PDF file",
    outputLabel: "Rotated PDF",
    action: "Rotate PDF",
    fileExtension: "pdf",
    sample: "scanned-form.pdf · 3 pages",
    faq: [
      {
        question: "Does rotating a PDF save the orientation permanently?",
        answer: "Yes. Rotate PDF updates the PDF page rotation dictionary directly and exports a new PDF file, so every reader opens the pages upright.",
      },
      {
        question: "Can I rotate only specific sideways pages instead of the whole document?",
        answer: "Yes. Enter page numbers or ranges such as 2, 4-5 in the Pages field, or leave it blank to rotate every page.",
      },
      {
        question: "Does rotating a PDF reduce text sharpness or rasterize pages?",
        answer: "No. Page rotation is 100% lossless—selectable text, vector graphics and embedded images remain untouched.",
      },
      {
        question: "Are my PDF files uploaded during rotation?",
        answer: "No. Rotation runs locally inside your browser tab with pdf-lib and nothing is uploaded.",
      },
    ],
  },
  {
    slug: "delete-pdf-pages",
    name: "Delete PDF Pages",
    eyebrow: "Remove unwanted PDF pages",
    category: "Image",
    kind: "image-transform",
    usesInput: false,
    published,
    contentUpdated: published,
    seoTitle: "Delete PDF Pages Online Free – Remove Pages from PDF Locally",
    description: "Remove blank, cover or appendix pages from a PDF locally in your browser. Enter page numbers or ranges like 2, 4-5 and export a clean lossless PDF.",
    seoDescription: "Delete unwanted pages from a PDF online for free without uploading. Remove single pages or ranges losslessly while keeping all remaining pages and text intact.",
    keywords: ["delete pdf pages", "remove pages from pdf", "remove pdf pages online", "delete blank page pdf"],
    inputLabel: "PDF file",
    outputLabel: "Trimmed PDF",
    action: "Delete pages",
    fileExtension: "pdf",
    sample: "draft-packet.pdf · 4 pages",
    faq: [
      {
        question: "How do I specify which pages to delete from a PDF?",
        answer: "Enter comma-separated page numbers or ranges such as 2, 4-6. All other pages stay in their original order in the exported PDF.",
      },
      {
        question: "What happens if I accidentally enter all pages?",
        answer: "The tool blocks deleting every page and asks you to leave at least one page in the output document.",
      },
      {
        question: "Does deleting pages affect the quality of remaining pages?",
        answer: "No. Remaining pages are copied losslessly at the PDF object level so text stays selectable and crisp.",
      },
      {
        question: "Are sensitive PDFs uploaded to a server?",
        answer: "No. Page deletion executes completely inside your browser memory.",
      },
    ],
  },
  {
    slug: "add-page-numbers-to-pdf",
    name: "Add Page Numbers to PDF",
    eyebrow: "Number PDF pages cleanly",
    category: "Image",
    kind: "image-transform",
    usesInput: false,
    published,
    contentUpdated: published,
    seoTitle: "Add Page Numbers to PDF Online Free – Stamp PDF Page Numbers Locally",
    description: "Add crisp vector page numbers to any PDF in your browser. Choose position, format (1, Page 1, 1 / N, Page 1 of N), skip cover pages and customize font size.",
    seoDescription: "Add page numbers to a PDF online for free without uploading. Pick bottom or top alignment, Page 1 of N format, skip cover pages and export locally.",
    keywords: ["add page numbers to pdf", "number pdf pages", "pdf page numbering online", "insert page numbers pdf"],
    inputLabel: "PDF file",
    outputLabel: "Numbered PDF",
    action: "Add page numbers",
    fileExtension: "pdf",
    sample: "project-brief.pdf · 4 pages",
    faq: [
      {
        question: "Can I skip numbering the cover page of a PDF?",
        answer: "Yes. Set Start on page to 2 (or any page number) and keep First number at 1 so page 2 is labeled Page 1 while the cover stays clean.",
      },
      {
        question: "What page number formats are supported?",
        answer: "Choose between Page 1 of N, 1 / N, Page 1 or plain 1, and place the label at bottom center, bottom right, bottom left, top right or top center.",
      },
      {
        question: "Are the added page numbers crisp vector text?",
        answer: "Yes. Numbers are stamped using embedded Helvetica vector text via pdf-lib, so they remain sharp at any zoom level and print cleanly.",
      },
      {
        question: "Do my documents leave my computer?",
        answer: "No. Numbering runs locally in your browser with zero server uploads.",
      },
    ],
  },
  {
    slug: "pdf-to-png",
    name: "PDF to PNG Converter",
    eyebrow: "Export lossless PNGs from PDF",
    category: "Image",
    kind: "image-transform",
    usesInput: false,
    published,
    contentUpdated: published,
    seoTitle: "PDF to PNG Converter Online Free – High-DPI Lossless PNG Export",
    description: "Convert PDF pages into lossless high-DPI PNG images locally in your browser. Ideal for sharp text, tables, charts and diagrams with single or ZIP download.",
    seoDescription: "Convert PDF to lossless PNG online for free without uploading. Render pages at 72 to 216 DPI with zero JPEG artifacts and download individual PNGs or a batch ZIP.",
    keywords: ["pdf to png", "convert pdf to png", "pdf to png high resolution", "lossless pdf to image", "pdf page to png"],
    inputLabel: "PDF file",
    outputLabel: "PNG images",
    action: "Export PNGs",
    fileExtension: "png",
    sample: "slide-deck.pdf · 2 pages",
    faq: [
      {
        question: "Why choose PDF to PNG instead of PDF to JPG?",
        answer: "PNG is lossless and avoids JPEG compression halos around thin lines, small spreadsheet text, UI mockups and technical diagrams.",
      },
      {
        question: "Which DPI scale gives the sharpest PNGs for slides or docs?",
        answer: "2x (144 DPI) is the best balance of crispness and file size for presentations and documentation. Pick 3x (216 DPI) for dense schematics or fine print.",
      },
      {
        question: "Can I convert only specific pages of a PDF to PNG?",
        answer: "Yes. Enter a range such as 1-2, 5 in the Pages field before clicking Render pages.",
      },
      {
        question: "Are my PDFs uploaded to a server during conversion?",
        answer: "No. Rendering runs locally inside your browser using a same-origin PDF.js worker.",
      },
    ],
  },
];
