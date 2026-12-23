import type { ToolEditorial } from "./tool-editorial";
import type { ToolExample } from "./tool-examples";
import type { ToolVerification } from "./tool-verification";

const check = { reviewed: "2026-12-23", level: "Automated" } as const;
const pdfLimit = "Files up to 50 MB each stay strictly in browser tab memory. Password-protected PDFs must be unlocked before local processing.";
const imgLimit = "Files stay inside your browser tab memory with zero server uploads. Download and clear between large batches.";

export const pdfAndFormatEditorial: Record<string, ToolEditorial> = {
  "merge-pdf": {
    overview: [
      "Combine contracts, invoices, scans or report chapters into one clean PDF without uploading confidential documents to third-party servers. Original vector text, fonts and mixed page sizes stay intact.",
    ],
    steps: [
      "Drop or choose up to 30 PDF files, or click Try sample to load two multi-page sample PDFs.",
      "Review each file’s page count and use the up and down buttons to arrange the exact document order.",
      "Click Merge PDFs to build the combined PDF locally with pdf-lib and verify page order in your PDF reader.",
    ],
    sections: [
      {
        id: "preserve-vectors",
        heading: "Keep selectable text and original page geometry",
        paragraphs: [
          "Instead of converting pages to bitmaps, Merge PDF copies page trees directly into a new PDF document with object streams enabled. Text remains searchable, links and vector lines stay sharp, and mixed portrait/landscape pages retain their original dimensions.",
        ],
        toolSlugs: ["split-pdf", "jpg-to-pdf"],
      },
      {
        id: "shrink-after-merging",
        heading: "Combine first, then optimize if the file exceeds email limits",
        paragraphs: [
          "Merging several scanned PDFs can quickly push total size past 10 MB. After combining your files in order, run the result through Compress PDF if you need a lighter attachment.",
        ],
        toolSlugs: ["compress-pdf", "pdf-to-jpg"],
      },
    ],
    useCases: [
      "Combine signed agreements, exhibits and receipts into a single submission PDF.",
      "Assemble monthly invoices or multi-chapter reports in exact reading order.",
    ],
    notes: [
      pdfLimit,
      "Merging does not modify or strip existing text layers; bookmarks from separate source files are not automatically merged into one outline.",
    ],
    guideSlugs: ["merge-pdf-files-without-uploading", "split-pdf-pages-and-extract-ranges"],
  },
  "split-pdf": {
    overview: [
      "Pull out only the pages you need from a long PDF or break a multi-page packet into individual PDF files packaged in a single ZIP archive—all locally in your browser.",
    ],
    steps: [
      "Choose a PDF file (or click Try sample to load a 4-page test document).",
      "Select Extract page range (for example 1-3, 5) to export one trimmed PDF, or choose Split every N pages to export separate PDFs in a ZIP.",
      "Click Split PDF and verify the downloaded pages against the original page numbers.",
    ],
    sections: [
      {
        id: "range-syntax",
        heading: "Use exact page ranges with immediate validation",
        paragraphs: [
          "Comma-separated numbers and ranges such as 1-3, 5, 8-10 let you pull non-contiguous sections in one pass without creating duplicate pages. Out-of-bounds or reversed ranges are caught before any file is written.",
        ],
        toolSlugs: ["merge-pdf", "pdf-to-jpg"],
      },
      {
        id: "burst-pages",
        heading: "Split every page into individual files for filing",
        paragraphs: [
          "When scanning a stack of receipts or certificates into one PDF, Split every 1 page separates every sheet into its own labeled PDF inside a clean ZIP archive.",
        ],
        toolSlugs: ["compress-pdf", "jpg-to-pdf"],
      },
    ],
    useCases: [
      "Extract a single signed signature page or summary table from a 50-page report.",
      "Separate batch-scanned invoices into individual per-vendor PDF files.",
    ],
    notes: [
      pdfLimit,
      "Page extraction is lossless and preserves selectable text, vector drawings and embedded fonts.",
    ],
    guideSlugs: ["split-pdf-pages-and-extract-ranges", "merge-pdf-files-without-uploading"],
  },
  "pdf-to-jpg": {
    overview: [
      "Render PDF pages into crisp JPG or lossless PNG images locally using PDF.js. Pick the exact DPI scale, preview every rendered page and download individually or as a ZIP.",
    ],
    steps: [
      "Drop a PDF file (or click Try sample to load a 2-page sample deck).",
      "Choose JPG or PNG, pick a resolution scale (2x / 144 DPI is ideal for crisp screen text) and optionally limit pages with a range like 1-3.",
      "Click Render pages to inspect thumbnails and dimensions, then download single pages or the full ZIP.",
    ],
    sections: [
      {
        id: "dpi-scale",
        heading: "Pick the right DPI scale for slides, web or print",
        paragraphs: [
          "PDF pages default to 72 points per inch. Rendering at 1x produces compact previews, 2x (144 DPI) delivers sharp readable text for presentations and docs, and 3x (216 DPI) preserves fine print and diagrams for zooming.",
        ],
        toolSlugs: ["image-resizer", "image-compressor"],
      },
      {
        id: "jpg-vs-png",
        heading: "Choose JPG for scans and PNG for crisp diagrams",
        paragraphs: [
          "JPG at 85%–90% quality keeps multi-page photo brochures lightweight. PNG avoids JPEG compression halos around tiny tables, charts and line art.",
        ],
        toolSlugs: ["png-to-jpg", "compress-pdf"],
      },
    ],
    useCases: [
      "Turn PDF slides or flyers into JPG images for social posts and chat previews.",
      "Export specific PDF pages as crisp PNGs to embed in documentation or wikis.",
    ],
    notes: [
      pdfLimit,
      "Rendering high-DPI images for very long PDFs uses browser memory; use the Pages filter to render in smaller batches if needed.",
    ],
    guideSlugs: ["convert-pdf-pages-to-jpg-resolution", "compress-pdf-without-losing-readability"],
  },
  "compress-pdf": {
    overview: [
      "Shrink heavy scanned PDFs and image-rich slide decks locally with transparent before-and-after byte readouts. Switch between Balanced, Small, High Quality or Lossless structure cleanup.",
    ],
    steps: [
      "Drop a PDF file (or click Try sample to test a bitmap-heavy 2-page scan).",
      "Pick Balanced (130 DPI, 76% JPG) for scans, Smallest file for strict upload limits, or Lossless structure cleanup to keep selectable vector text.",
      "Click Compress PDF, inspect the exact byte delta and download only when the size reduction fits your goal.",
    ],
    sections: [
      {
        id: "scans-vs-vectors",
        heading: "Know when raster compression helps vs. when lossless is better",
        paragraphs: [
          "Scanned PDFs and phone-camera documents often store oversized high-DPI bitmaps, so re-encoding at 100–130 DPI cuts size by 60%–85%. By contrast, pure text-and-vector PDFs are already tiny; choose Lossless structure cleanup so text stays selectable and never inflates.",
        ],
        toolSlugs: ["pdf-to-jpg", "split-pdf"],
      },
      {
        id: "hit-upload-caps",
        heading: "Meet strict 2 MB or 5 MB portal attachment limits",
        paragraphs: [
          "If Balanced mode is still slightly above a portal cap, step down to Smallest file or remove unneeded appendix pages first with Split PDF.",
        ],
        toolSlugs: ["split-pdf", "merge-pdf"],
      },
    ],
    useCases: [
      "Shrink multi-page scanned contracts and tax forms to fit email or portal upload caps.",
      "Clean up bloated PDF exports without uploading sensitive files to cloud compressors.",
    ],
    notes: [
      pdfLimit,
      "Image-based presets (Small, Balanced, High) flatten pages to raster JPEG streams so text is no longer selectable; use Lossless mode when selectable text is required.",
    ],
    guideSlugs: ["compress-pdf-without-losing-readability", "convert-pdf-pages-to-jpg-resolution"],
  },
  "heic-to-jpg": {
    overview: [
      "Convert iPhone and iPad HEIC/HEIF photos into universal JPG or lossless PNG files locally in Chrome, Firefox, Edge or Safari. No cloud upload queue and no watermark.",
    ],
    steps: [
      "Drop up to 20 .heic or .heif photos from your iPhone or Mac, or click Try sample to test the export pipeline.",
      "Choose JPG (universal, smaller) or PNG (lossless) and tune JPEG quality if needed.",
      "Inspect output dimensions and byte sizes, then download individual photos or a single ZIP archive.",
    ],
    sections: [
      {
        id: "cross-browser-heic",
        heading: "Decode Apple HEIC privately in any modern browser",
        paragraphs: [
          "Because Chrome and Firefox do not natively decode HEIC images, this workbench loads a browser-local WebAssembly HEIC decoder only when you drop a .heic or .heif file, converting every photo inside your tab memory.",
        ],
        toolSlugs: ["image-resizer", "image-compressor"],
      },
      {
        id: "privacy-and-exif",
        heading: "Strip camera GPS metadata automatically on export",
        paragraphs: [
          "Drawing the decoded bitmap onto an HTML canvas produces a clean JPG or PNG without embedded GPS coordinates or camera serial tags—ready for web forms and marketplaces.",
        ],
        toolSlugs: ["jpg-to-pdf", "image-cropper"],
      },
    ],
    useCases: [
      "Convert iPhone HEIC photos to JPG for Windows PCs, web upload forms and print services.",
      "Batch-export HEIC product photos into clean, GPS-free JPGs for listings.",
    ],
    notes: [
      imgLimit,
      "Live Photos export their primary still frame. HDR gain maps and camera EXIF tags are not copied into the exported JPG.",
    ],
    guideSlugs: ["convert-iphone-heic-to-jpg-privately", "prepare-images-for-the-web"],
  },
  "svg-to-png": {
    overview: [
      "Rasterize SVG files or pasted SVG markup into razor-sharp 1x, 2x, 3x or 4x PNG images locally. Keep transparent backgrounds intact or fill with any solid matte color.",
    ],
    steps: [
      "Upload .svg files, click Paste SVG code to enter markup directly, or click Try sample to render a 640 × 360 vector badge.",
      "Pick an export scale (2x or 3x for Retina displays and slides) and choose Transparent background or a custom fill color.",
      "Verify the exported pixel dimensions and download individual PNGs or a batch ZIP.",
    ],
    sections: [
      {
        id: "retina-scaling",
        heading: "Export 2x–4x PNGs directly from vector geometry",
        paragraphs: [
          "Because SVG scales mathematically before rasterization, rendering at 2x or 3x produces crisp edges with zero pixelation—far sharper than scaling up a small PNG afterward.",
        ],
        toolSlugs: ["image-resizer", "png-to-jpg"],
      },
      {
        id: "self-contained-svg",
        heading: "Keep SVG assets self-contained for consistent rendering",
        paragraphs: [
          "Browsers sandbox SVG images drawn to canvas so external stylesheets, remote web fonts and linked external images cannot be fetched. Inline styles and convert custom typography to paths for exact reproduction.",
        ],
        toolSlugs: ["image-compressor", "image-to-base64"],
      },
    ],
    useCases: [
      "Export Retina PNG logos and icons from SVG files for pitch decks and app stores.",
      "Turn pasted SVG chart or badge markup into shareable PNG images in seconds.",
    ],
    notes: [
      imgLimit,
      "External web fonts and remote <image href='https://...'> references inside SVG are blocked by browser canvas security rules.",
    ],
    guideSlugs: ["convert-svg-to-png-retina-resolution", "convert-png-to-jpg-transparent-background"],
  },
  "avif-to-jpg": {
    overview: [
      "Turn modern .avif images saved from websites into universal JPG or lossless PNG files locally. Control background matte fill for transparent AVIFs and batch-download as a ZIP.",
    ],
    steps: [
      "Drop up to 20 .avif files (or click Try sample to preview the conversion flow).",
      "Choose JPG for wide compatibility and smaller files (with quality and matte color), or PNG to keep transparency losslessly.",
      "Check the output dimensions and byte sizes, then download one file or the entire ZIP.",
    ],
    sections: [
      {
        id: "avif-compatibility",
        heading: "Convert AVIF for tools that still expect JPG or PNG",
        paragraphs: [
          "Although modern browsers display AVIF natively, many desktop editors, office apps, chat tools and legacy CMS uploaders reject .avif files. Re-encoding locally produces standard JPEG or PNG streams that open everywhere.",
        ],
        toolSlugs: ["webp-to-jpg", "webp-to-png"],
      },
      {
        id: "size-expectations",
        heading: "Understand why JPG and PNG outputs are larger than AVIF",
        paragraphs: [
          "AVIF uses AV1 intra-frame compression, which is significantly denser than classic JPEG or lossless PNG. Keep JPG quality around 85%–90% for a practical balance instead of pushing to 100%.",
        ],
        toolSlugs: ["image-compressor", "image-resizer"],
      },
    ],
    useCases: [
      "Save web-downloaded AVIF photos as standard JPGs for PowerPoint, Word or print.",
      "Convert transparent AVIF graphics to lossless PNGs for editing.",
    ],
    notes: [
      imgLimit,
      "Animated AVIF sequences export their first frame as a still image. Requires a modern browser with built-in AVIF decoding (Chrome, Edge, Firefox or Safari 16+).",
    ],
    guideSlugs: ["convert-avif-to-jpg-for-compatibility", "convert-webp-to-jpg-for-compatibility"],
  },
  "image-cropper": {
    overview: [
      "Crop PNG, JPG and WebP images to exact pixel coordinates or social aspect ratios, rotate 90° or mirror horizontally/vertically, and export locally without uploading.",
    ],
    steps: [
      "Choose a PNG, JPG or WebP image (or click Try sample to load a 1280 × 800 banner).",
      "Pick a ratio preset (Free, 1:1, 4:3, 16:9, 3:2, 4:5 or 9:16), refine exact X, Y, Width and Height pixels, and optionally rotate or flip.",
      "Select JPG, PNG or WebP output format and click Download cropped image.",
    ],
    sections: [
      {
        id: "social-aspect-ratios",
        heading: "Frame photos cleanly for avatars, banners and stories",
        paragraphs: [
          "Preset ratios compute the largest centered crop box inside your photo automatically: 1:1 for square avatars, 16:9 for widescreen thumbnails, 4:5 for vertical feed posts and 9:16 for full-screen mobile stories.",
        ],
        toolSlugs: ["image-resizer", "photo-collage-maker"],
      },
      {
        id: "crop-then-resize",
        heading: "Crop first, then resize or compress for web publishing",
        paragraphs: [
          "Cropping removes unwanted margins before you scale down to final pixel dimensions, keeping your subject centered and crisp without double compression.",
        ],
        toolSlugs: ["image-resizer", "image-compressor"],
      },
    ],
    useCases: [
      "Trim screenshots and frame product photos to exact 1:1 or 16:9 ratios.",
      "Fix sideways phone photos with 90° rotation and mirror flips before sharing.",
    ],
    notes: [
      imgLimit,
      "Exporting to JPG fills any transparent regions with white; choose PNG or WebP when preserving transparency.",
    ],
    guideSlugs: ["crop-images-for-social-and-web-ratios", "resize-images-without-distortion"],
  },
};

export const pdfAndFormatExamples: Record<string, ToolExample> = {
  "merge-pdf": {
    scenario: "Combine two 2-page PDFs (proposal-part-a.pdf and appendix-part-b.pdf) into one document.",
    observation: "The merged PDF contains 4 selectable vector pages in exact queue order with object streams enabled and original A4 page dimensions preserved.",
  },
  "split-pdf": {
    scenario: "Extract pages 1-2, 4 from a 4-page quarterly packet using custom page range syntax.",
    observation: "The exported PDF contains exactly 3 pages (original pages 1, 2 and 4) in lossless vector form, while out-of-range tokens like 9 are rejected before export.",
  },
  "pdf-to-jpg": {
    scenario: "Render a 2-page A4 slide deck PDF at 2x (144 DPI) into JPG images at 88% quality.",
    observation: "Each page exports as a crisp 1191 × 1684 JPG preview with individual download buttons and a single ZIP archive option.",
  },
  "compress-pdf": {
    scenario: "Compress a 2-page high-resolution scanned bitmap PDF using Balanced mode (130 DPI, 76% JPG).",
    observation: "The workbench reports exact before-and-after byte counts and percentage savings while warning if a pure vector PDF should use Lossless mode instead.",
  },
  "heic-to-jpg": {
    scenario: "Convert an iPhone .heic photo to standard .jpg at 90% quality in Chrome.",
    observation: "The local WebAssembly decoder converts the HEIC bitstream to a universal GPS-free JPEG with exact output pixel dimensions and byte readout.",
  },
  "svg-to-png": {
    scenario: "Render a 640 × 360 SVG badge at 2x Retina scale with Transparent background enabled.",
    observation: "The exported PNG measures exactly 1280 × 720 pixels with sharp vector edges and full alpha transparency around rounded corners.",
  },
  "avif-to-jpg": {
    scenario: "Convert a 1280 × 800 .avif photo downloaded from the web to standard .jpg at 90% quality.",
    observation: "The output carries standard JPEG headers and a .jpg extension accepted by legacy editors and upload portals.",
  },
  "image-cropper": {
    scenario: "Apply a 1:1 square preset to a 1280 × 800 banner image.",
    observation: "The cropper centers an 800 × 800 square at X = 240, Y = 0 and exports a crisp 800 × 800 image with zero distortion.",
  },
};

export const pdfAndFormatVerification: Record<string, ToolVerification> = {
  "merge-pdf": {
    ...check,
    method: "Generate real multi-page PDF buffers with pdf-lib in Node, merge them via mergePdfBuffers and verify resulting page counts, PDF headers and structure.",
    invariant: "Merged output always equals the exact sum of source page counts in queue order and reloads cleanly as a valid PDF document.",
    boundary: "Password-protected PDFs cannot be merged without unlocking first, and very large batches remain bounded by browser tab memory (50 MB per file, up to 30 files).",
  },
  "split-pdf": {
    ...check,
    method: "Exercise parsePageRanges, splitPdfBuffer and splitPdfEveryN across valid ranges, duplicates, inverted ranges, out-of-bounds pages and chunked splits in Node.",
    invariant: "Valid ranges extract the exact deduplicated page subset losslessly, while invalid or out-of-bounds tokens return explicit errors before writing output.",
    boundary: "Encrypted PDFs require unlocking beforehand; chunking into dozens of individual files packages them into a single ZIP to avoid browser multi-download blocks.",
  },
  "pdf-to-jpg": {
    ...check,
    method: "Verify PDF file validation, page-range filtering, same-origin PDF.js worker staging under public/workers/pdfjs/pdf.worker.min.mjs and JPG/PNG export routing.",
    invariant: "Page-range filters constrain rendering strictly to valid 1-based page indices, and the worker loads exclusively from same-origin /workers/pdfjs/ within CSP limits.",
    boundary: "High-DPI (3x) rendering of very long PDFs consumes proportional canvas memory; use page ranges for 50+ page documents.",
  },
  "compress-pdf": {
    ...check,
    method: "Test lossless PDF structure optimization via optimizePdfStructure and image-based PDF rebuilding via buildImagePdf alongside accurate sizeDelta reporting.",
    invariant: "Lossless mode preserves page count and vector text layers, while sizeDelta reports both reductions and size increases honestly without masking larger outputs.",
    boundary: "Raster presets (Small, Balanced, High) convert pages into JPEG bitmaps and remove selectable text; pure text PDFs should use Lossless mode.",
  },
  "heic-to-jpg": {
    ...check,
    method: "Verify .heic/.heif file extension and MIME validation, output filename conversion to .jpg/.png and lazy dynamic import of heic-to/next so other pages stay lightweight.",
    invariant: "Only valid non-empty HEIC/HEIF files within the 35 MB browser limit enter the decoder, and output names cleanly swap .heic/.heif for .jpg or .png.",
    boundary: "Live Photos export the primary still frame only, and canvas re-encoding intentionally strips EXIF/GPS metadata and HDR gain maps.",
  },
  "svg-to-png": {
    ...check,
    method: "Test parseSvgDimensions across explicit width/height units (px, pt, in, cm), viewBox-only SVGs, mixed single-axis sizing and fallback dimensions in Node.",
    invariant: "Intrinsic width and height derive deterministically from SVG attributes or viewBox, scaling cleanly by 1x–4x while capping output axes at 16,384 px.",
    boundary: "Browser canvas security blocks remote web fonts and external network image URLs referenced inside SVG files unless embedded inline.",
  },
  "avif-to-jpg": {
    ...check,
    method: "Verify .avif extension and image/avif MIME validation, matte-fill routing for JPEG vs. alpha preservation for PNG and batch naming rules in Node.",
    invariant: "Accepted AVIF inputs produce standard .jpg or .png filenames and report accurate positive or negative byte deltas compared to the denser AVIF source.",
    boundary: "Requires a modern browser with native AVIF image decoding; animated AVIF files export their first frame as a still image.",
  },
  "image-cropper": {
    ...check,
    method: "Verify computeCropBox and clampCropRect across landscape, portrait and square dimensions for 1:1, 16:9, 4:5 and out-of-bounds pixel inputs in Node.",
    invariant: "Computed crop boxes always stay centered within [0, naturalWidth] × [0, naturalHeight] with integer dimensions >= 1 px and exact requested aspect ratios.",
    boundary: "Exporting to JPG flattens transparent pixels onto white; use PNG or WebP output when keeping transparent regions.",
  },
};
