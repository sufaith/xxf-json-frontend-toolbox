import type { ToolEditorial } from "./tool-editorial";
import type { ToolExample } from "./tool-examples";
import type { ToolVerification } from "./tool-verification";

const check = { reviewed: "2026-12-23", level: "Automated" } as const;
const localLimit = "Each file can be up to 25 MB. Very large batches stay inside your browser tab memory; download and clear when switching sets.";

export const imageEditorial: Record<string, ToolEditorial> = {
  "jpg-to-pdf": {
    overview: [
      "Combine receipts, scanned forms, slides or product photos into a single shareable PDF without uploading private documents to an online converter. Each image becomes one page with predictable print or screen dimensions.",
    ],
    steps: [
      "Drop or choose up to 30 JPG, PNG or WebP images, or load the built-in sample to preview the layout.",
      "Use the up and down buttons to put pages in the exact reading order, then choose Fit to image, A4 or US Letter along with orientation and margin.",
      "Select Create PDF to generate the file locally and open it in your PDF viewer to verify page order and margins.",
    ],
    sections: [
      {
        id: "page-sizing",
        heading: "Choose A4, US Letter or Fit to image",
        paragraphs: [
          "Standard A4 (595.28 × 841.89 pt) and US Letter (612 × 792 pt) keep every page uniform for printing and office workflows, scaling each photo proportionally inside the chosen margin. Fit to image sizes every page directly to the image aspect ratio at 72 pt per inch so screenshots and slides fill the frame cleanly.",
        ],
        toolSlugs: ["image-resizer", "image-compressor"],
      },
      {
        id: "transparency-and-order",
        heading: "Handle transparent PNGs and mixed orientations",
        paragraphs: [
          "Auto orientation rotates individual A4 or Letter pages to landscape whenever a photo is wider than it is tall, while keeping portrait scans upright. Transparent PNG or WebP inputs are flattened onto your chosen background color before embedding as JPEG streams.",
        ],
        toolSlugs: ["png-to-jpg", "photo-collage-maker"],
      },
    ],
    useCases: [
      "Merge multi-page phone scans or receipts into one expense PDF.",
      "Package design mockups or product photos into a single review deck.",
    ],
    notes: [
      localLimit,
      "Pages are embedded as raster JPEG images inside PDF 1.4. Text inside photos is not OCR-searchable.",
    ],
    guideSlugs: ["convert-jpg-and-png-to-pdf", "prepare-images-for-the-web"],
  },
  "image-resizer": {
    overview: [
      "Change pixel dimensions for web banners, social previews, thumbnails or email attachments without distorting proportions. Inspect exact output dimensions and file size before downloading.",
    ],
    steps: [
      "Add up to 20 PNG, JPG or WebP files (or click Try sample to inspect a 1600 × 1000 test image).",
      "Choose Exact pixels or Percentage, keep Lock aspect ratio enabled to prevent stretching, and enable Do not upscale if smaller files should stay untouched.",
      "Pick an output format (keep original, JPG, PNG or WebP), check each card’s new dimensions and download individually or as a ZIP.",
    ],
    sections: [
      {
        id: "aspect-ratio",
        heading: "Resize to a target box without distortion",
        paragraphs: [
          "When Lock aspect ratio is enabled and you enter both width and height, the resizer fits the image inside that bounding box using the smaller scale factor. Entering only width or only height computes the other side automatically.",
        ],
        toolSlugs: ["image-compressor", "photo-collage-maker"],
      },
      {
        id: "format-selection",
        heading: "Pair resizing with format conversion",
        paragraphs: [
          "Resizing a 4000 px photo down to 1200 px removes over 90% of its pixels before compression even starts. Switch output format to WebP or JPG for photographs, or keep PNG when transparency and sharp UI edges matter.",
        ],
        toolSlugs: ["png-to-jpg", "webp-to-jpg"],
      },
    ],
    useCases: [
      "Scale hero photos and Open Graph cards to exact CMS pixel requirements.",
      "Shrink oversized camera photos before emailing or embedding in documentation.",
    ],
    notes: [
      localLimit,
      "Canvas resizing produces a fresh bitmap without camera EXIF or GPS metadata. Always keep your full-resolution original if you may need print copies later.",
    ],
    guideSlugs: ["resize-images-without-distortion", "prepare-images-for-the-web"],
  },
  "png-to-jpg": {
    overview: [
      "Turn large PNG screenshots or graphics into compact JPG files while controlling how transparent areas are filled. Preview the exact byte savings before downloading.",
    ],
    steps: [
      "Drop one or more PNG files (or click Try sample to test a transparent RGBA PNG).",
      "Pick the background fill color for transparent regions (white, black, light gray or a custom hex color) and adjust the JPEG quality slider.",
      "Check the converted byte size and savings percentage on each card, then download individual JPGs or a batch ZIP.",
    ],
    sections: [
      {
        id: "transparent-background",
        heading: "Avoid black boxes behind transparent PNGs",
        paragraphs: [
          "JPEG stores only opaque color channels. Painting a deliberate matte color underneath the PNG before encoding prevents transparent margins from collapsing into solid black and matches the page or slide background where the JPG will be placed.",
        ],
        toolSlugs: ["webp-to-jpg", "image-compressor"],
      },
      {
        id: "quality-tradeoff",
        heading: "Pick a JPEG quality that fits the subject",
        paragraphs: [
          "Photographs usually look clean at 82%–88% quality while shrinking dramatically compared to PNG. Screenshots with fine text benefit from 90%–95% quality to avoid ringing artifacts around letters.",
        ],
        toolSlugs: ["image-resizer", "jpg-to-pdf"],
      },
    ],
    useCases: [
      "Reduce heavy PNG screenshots before uploading to forms with strict file-size limits.",
      "Prepare opaque JPG product images on a clean white background for marketplaces.",
    ],
    notes: [
      localLimit,
      "JPEG is lossy and removes transparency permanently. Keep the source PNG if you need transparent overlays later.",
    ],
    guideSlugs: ["convert-png-to-jpg-transparent-background", "prepare-images-for-the-web"],
  },
  "webp-to-jpg": {
    overview: [
      "Convert WebP images saved from modern websites into standard JPG files that open reliably in older desktop editors, document tools, email clients and upload portals.",
    ],
    steps: [
      "Drop up to 20 WebP files (or load the sample WebP image to verify the workflow).",
      "Select a background color for any transparent WebP edges and set your preferred JPEG quality.",
      "Inspect the output dimensions and byte count, then download each JPG or save the full batch as a ZIP.",
    ],
    sections: [
      {
        id: "compatibility",
        heading: "Export JPGs for apps that reject WebP",
        paragraphs: [
          "Even though all major browsers display WebP, many legacy CMS forms, presentation tools and print services still validate strictly for .jpg extensions and JPEG headers. Converting locally produces a standard baseline JPEG ready for any uploader.",
        ],
        toolSlugs: ["webp-to-png", "jpg-to-pdf"],
      },
      {
        id: "size-comparison",
        heading: "Understand why JPG can be larger than WebP",
        paragraphs: [
          "WebP achieves tighter compression than classic JPEG at similar visual quality, so an exported JPG at 88% quality may be larger than the source WebP. Lower quality slightly or resize first when you need to meet a strict KB budget.",
        ],
        toolSlugs: ["image-resizer", "image-compressor"],
      },
    ],
    useCases: [
      "Turn downloaded web photos into JPG files for PowerPoint, Word or print shops.",
      "Convert e-commerce WebP assets into JPGs for marketplaces that require JPEG uploads.",
    ],
    notes: [
      localLimit,
      "Animated WebP files export their first frame as a static JPG. Use WebP to PNG if you must retain transparency.",
    ],
    guideSlugs: ["convert-webp-to-jpg-for-compatibility", "convert-webp-to-png-keep-transparency"],
  },
  "webp-to-png": {
    overview: [
      "Convert WebP graphics, icons and stickers into lossless PNG files while preserving full alpha transparency. Ideal when you need to import a WebP asset into an editor that expects PNG.",
    ],
    steps: [
      "Choose or drop up to 20 WebP files (or click Try sample to convert a transparent WebP graphic).",
      "Wait a moment while your browser decodes the RGBA pixels and encodes lossless PNG files locally.",
      "Check the dimensions and file size on each card, then download individual PNGs or click Download all for a ZIP.",
    ],
    sections: [
      {
        id: "alpha-preservation",
        heading: "Preserve soft edges and transparent cutouts",
        paragraphs: [
          "Unlike JPG conversion, WebP to PNG keeps every alpha value from 0 to 255 intact. Drop shadows, rounded corners and anti-aliased sticker edges remain clean when placed onto colored backgrounds.",
        ],
        toolSlugs: ["webp-to-jpg", "png-to-jpg"],
      },
      {
        id: "lossless-size",
        heading: "Expect larger files when leaving lossy WebP",
        paragraphs: [
          "Because PNG stores every decoded pixel losslessly, converting a lossy WebP to PNG does not restore discarded detail and usually increases file size. If you want a smaller web delivery format afterward, compress or resize the result intentionally.",
        ],
        toolSlugs: ["image-compressor", "image-resizer"],
      },
    ],
    useCases: [
      "Open transparent WebP logos or UI assets in design tools that require PNG.",
      "Save clean lossless copies of web diagrams and screenshots without JPEG artifacts.",
    ],
    notes: [
      localLimit,
      "Animated WebP files export only the first frame as a static PNG. Keep the original WebP if you need the animation.",
    ],
    guideSlugs: ["convert-webp-to-png-keep-transparency", "convert-webp-to-jpg-for-compatibility"],
  },
};

export const imageExamples: Record<string, ToolExample> = {
  "jpg-to-pdf": {
    scenario: "Combine two mixed-orientation photos (1600 × 1000 landscape and 900 × 1200 portrait) into an A4 PDF with Auto orientation and Small margins.",
    observation: "Page 1 uses an A4 landscape MediaBox (841.89 × 595.28 pt) and Page 2 uses an A4 portrait MediaBox (595.28 × 841.89 pt), centering each image proportionally inside the 24 pt margin.",
  },
  "image-resizer": {
    scenario: "Resize a 1600 × 1000 PNG banner into a 1200 × 630 bounding box with Lock aspect ratio and Do not upscale enabled.",
    observation: "The smaller height ratio (630 / 1000) governs the scale, exporting a crisp 1008 × 630 image with zero horizontal stretching.",
  },
  "png-to-jpg": {
    scenario: "Convert a 960 × 640 RGBA PNG badge with transparent corners to JPG at 88% quality using a white (#FFFFFF) matte background.",
    observation: "Transparent corners blend cleanly into white instead of turning black, and the file size drops substantially compared to the uncompressed PNG.",
  },
  "webp-to-jpg": {
    scenario: "Convert a 1080 × 720 WebP photo to JPG at 88% quality for an upload portal that only accepts .jpg files.",
    observation: "The output carries standard JPEG headers and a .jpg filename, with the queue displaying the exact output dimensions and byte delta.",
  },
  "webp-to-png": {
    scenario: "Convert a 960 × 640 transparent WebP sticker into a lossless PNG for a slide deck editor.",
    observation: "All transparent pixels and anti-aliased edges stay intact in the exported PNG, and the queue reports the exact lossless file size.",
  },
};

export const imageVerification: Record<string, ToolVerification> = {
  "jpg-to-pdf": {
    ...check,
    method: "Build multi-page PDF 1.4 buffers in Node from valid JPEG streams across A4, US Letter and Fit-to-image layouts, verifying PDF header, xref table, /Count, /MediaBox points and /DCTDecode streams.",
    invariant: "Every generated PDF begins with %PDF-1.4, ends with %%EOF, contains exact page counts matching input order and preserves image aspect ratios within page margins.",
    boundary: "Outputs raster image pages without OCR text layers; very large multi-megapixel batches remain bounded by browser tab memory (25 MB per file, up to 30 files).",
  },
  "image-resizer": {
    ...check,
    method: "Test pixel bounding-box scaling, single-axis aspect-ratio lock, percentage scaling, unlocked distortion mode and no-upscale clamping across landscape, portrait and small-source fixtures.",
    invariant: "Locked resizing preserves source aspect ratio within 1 pixel of rounding, and enabling Do not upscale guarantees output width and height never exceed the source.",
    boundary: "Canvas re-encoding removes EXIF orientation/camera metadata and caps individual output axes at 16,384 px to avoid browser canvas allocation failures.",
  },
  "png-to-jpg": {
    ...check,
    method: "Validate PNG input filtering, extension-based MIME fallback, .jpg filename generation, byte-delta calculation and canvas matte-fill logic prior to JPEG export.",
    invariant: "Transparent pixels are always composited over the selected opaque matte color before JPEG encoding, and output filenames replace the .png suffix with .jpg.",
    boundary: "JPEG encoding is inherently lossy and cannot preserve alpha transparency; flat-color graphics may occasionally produce larger files than indexed PNG.",
  },
  "webp-to-jpg": {
    ...check,
    method: "Verify WebP file validation, matte-color compositing configuration, JPEG extension naming, size-delta reporting for size increases and batch ZIP packaging paths.",
    invariant: "Accepted WebP inputs emit standard image/jpeg outputs with .jpg filenames and report accurate positive or negative size deltas without mislabeling larger files as savings.",
    boundary: "Animated WebP inputs decode only the first frame on HTML canvas; transparency is flattened onto the chosen background color.",
  },
  "webp-to-png": {
    ...check,
    method: "Verify WebP acceptance rules, lossless image/png output routing with alpha preservation enabled, .png output naming and honest size-delta reporting when PNG exceeds lossy WebP.",
    invariant: "Every converted WebP exports as image/png without painting an opaque matte behind transparent pixels, preserving the decoded RGBA alpha channel.",
    boundary: "Animated WebP files export only the first frame as a still PNG, and converting lossy WebP to lossless PNG does not recover previously discarded compression detail.",
  },
};
