import type { Guide } from "./guides";

const common = { published: "2026-12-23", updated: "2026-12-23", readTime: "3 min read" } as const;
const pdfRef = {
  title: "PDF 1.7 / ISO 32000-1 Specification",
  publisher: "Adobe / ISO",
  url: "https://opensource.adobe.com/dc-acrobat-sdk-docs/pdfstandards/PDF32000_2008.pdf",
};
const mdnCanvas = {
  title: "HTMLCanvasElement.toBlob()",
  publisher: "MDN Web Docs",
  url: "https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob",
};
const mdnFormats = {
  title: "Image file type and format guide",
  publisher: "MDN Web Docs",
  url: "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types",
};
const w3cSvg = {
  title: "Scalable Vector Graphics (SVG) 2",
  publisher: "W3C",
  url: "https://www.w3.org/TR/SVG2/",
};
const avifRef = {
  title: "AV1 Image File Format (AVIF) Specification",
  publisher: "Alliance for Open Media",
  url: "https://aomediacodec.github.io/av1-avif/",
};

export const pdfAndFormatGuides: Guide[] = [
  {
    ...common,
    topic: "Images",
    slug: "merge-pdf-files-without-uploading",
    title: "How to merge PDF files privately without uploading",
    description: "Combine contracts, invoices and scans into one PDF locally in your browser while preserving selectable vector text and original page sizes.",
    summary: "Copy PDF page trees locally with Merge PDF so selectable text and vector graphics remain sharp, then reorder documents before exporting a single combined file.",
    relatedTools: ["merge-pdf", "split-pdf", "compress-pdf"],
    relatedGuides: ["split-pdf-pages-and-extract-ranges", "compress-pdf-without-losing-readability"],
    references: [pdfRef],
    sections: [
      {
        heading: "Why local page-tree merging beats print-to-PDF",
        paragraphs: [
          "Printing multiple documents into a new PDF often flattens text, alters margins and inflates file size. Combining PDFs at the page-object level keeps every font, vector diagram and page size exactly as authored—and running it in your browser ensures sensitive contracts never touch a third-party server.",
        ],
        codeBlocks: [
          {
            label: "Checklist before combining PDF packets",
            code: "1. Unlock password-protected PDFs first\n2. Queue files in reading order (use ↑ / ↓ to adjust)\n3. Verify total page count matches the sum of inputs",
          },
        ],
        toolLinks: [{ slug: "merge-pdf", label: "Merge PDF files locally" }],
      },
      {
        heading: "Trim or compress after combining",
        paragraphs: [
          "If a merged packet includes blank separator sheets or exceeds an email cap, remove extra pages with Split PDF or shrink scanned pages with Compress PDF.",
        ],
        toolLinks: [
          { slug: "split-pdf", label: "Remove unneeded pages with Split PDF" },
          { slug: "compress-pdf", label: "Shrink large merged PDFs locally" },
        ],
      },
    ],
  },
  {
    ...common,
    topic: "Images",
    slug: "split-pdf-pages-and-extract-ranges",
    title: "How to split a PDF and extract exact page ranges",
    description: "Extract specific pages (like 1-3, 5) into a clean new PDF or burst every page into separate PDF files inside a ZIP archive locally.",
    summary: "Use comma-separated ranges like 1-3, 5 to pull out specific sections losslessly, or switch to Split every N pages to turn a scanned stack into individual PDFs.",
    relatedTools: ["split-pdf", "merge-pdf", "pdf-to-jpg"],
    relatedGuides: ["merge-pdf-files-without-uploading", "convert-pdf-pages-to-jpg-resolution"],
    references: [pdfRef],
    sections: [
      {
        heading: "Choose between range extraction and per-page splitting",
        paragraphs: [
          "Range extraction creates one smaller PDF containing only the pages you list—ideal for sharing a signed signature block or executive summary from a long contract. Splitting every 1 or 2 pages creates separate PDFs inside a ZIP archive, which fits batch-scanned receipts and certificates.",
        ],
        codeBlocks: [
          {
            label: "Examples of valid page range expressions",
            code: "1-3          -> pages 1, 2, 3\n1-2, 5, 8-10 -> pages 1, 2, 5, 8, 9, 10\n4            -> single page 4 only",
          },
        ],
        toolLinks: [{ slug: "split-pdf", label: "Split PDF or extract page ranges" }],
      },
      {
        heading: "Keep text lossless when extracting",
        paragraphs: [
          "Because Split PDF copies pages at the PDF object level rather than screenshotting them, extracted pages keep full text searchability and crisp print quality.",
        ],
        toolLinks: [
          { slug: "merge-pdf", label: "Recombine extracted chapters with Merge PDF" },
          { slug: "pdf-to-jpg", label: "Export specific PDF pages as JPG/PNG" },
        ],
      },
    ],
  },
  {
    ...common,
    topic: "Images",
    slug: "convert-pdf-pages-to-jpg-resolution",
    title: "How to convert PDF pages to crisp JPG or PNG images",
    description: "Pick the right DPI scale (72 to 216 DPI) and choose between JPG and PNG when turning PDF pages into images for slides, docs or social posts.",
    summary: "Render PDF pages at 2x (144 DPI) for crisp readable text on modern screens, choose JPG at 85%–90% for smaller photo brochures, or pick PNG for small tables and diagrams.",
    relatedTools: ["pdf-to-jpg", "image-resizer", "compress-pdf"],
    relatedGuides: ["compress-pdf-without-losing-readability", "split-pdf-pages-and-extract-ranges"],
    references: [pdfRef, mdnCanvas],
    sections: [
      {
        heading: "Match DPI scale to how the image will be viewed",
        paragraphs: [
          "PDF points map to 72 DPI at 1x scale, which looks soft on Retina laptops and phones. Using 2x (144 DPI) doubles both width and height so body text stays crisp in slide decks and docs, while 3x (216 DPI) works well for architectural drawings or dense tables.",
        ],
        codeBlocks: [
          {
            label: "A4 page (595 × 842 pt) pixel dimensions by scale",
            code: "1x   (72 DPI):   595 × 842 px   (quick thumbnail)\n1.5x (108 DPI):  893 × 1263 px  (lightweight web)\n2x   (144 DPI):  1191 × 1684 px (crisp screen default)\n3x   (216 DPI):  1786 × 2526 px (high-detail zoom)",
          },
        ],
        toolLinks: [{ slug: "pdf-to-jpg", label: "Convert PDF pages to JPG or PNG" }],
      },
      {
        heading: "Filter long PDFs before rendering",
        paragraphs: [
          "If you only need two figures from a 60-page report, enter those page numbers in the Pages field before rendering so your browser only rasterizes the pages you actually need.",
        ],
        toolLinks: [
          { slug: "image-resizer", label: "Resize exported images to exact CMS pixels" },
          { slug: "image-cropper", label: "Crop a specific chart out of a rendered page" },
        ],
      },
    ],
  },
  {
    ...common,
    topic: "Images",
    slug: "compress-pdf-without-losing-readability",
    title: "How to compress a PDF without making text unreadable",
    description: "Understand the difference between scanned bitmap PDFs and vector text PDFs, and choose the right compression preset to fit email or portal limits.",
    summary: "Use Balanced (130 DPI, 76% JPG) for heavy scanned PDFs and Lossless structure cleanup for text-only vector PDFs so text stays crisp and files never grow unexpectedly.",
    relatedTools: ["compress-pdf", "split-pdf", "jpg-to-pdf"],
    relatedGuides: ["convert-pdf-pages-to-jpg-resolution", "merge-pdf-files-without-uploading"],
    references: [pdfRef],
    sections: [
      {
        heading: "Why scans shrink dramatically while vector PDFs do not",
        paragraphs: [
          "A 5-page phone scan often embeds 12-megapixel camera JPEGs, reaching 15–25 MB. Downsampling those pages to 130 DPI at 76% JPEG quality routinely cuts size by 70%–85% while keeping handwriting and printed text legible.",
          "By contrast, a digital PDF exported from Word or Google Docs stores compact vector fonts. Rasterizing it turns tiny text commands into pixel bitmaps, which can actually increase size. For digital text PDFs, always pick Lossless structure cleanup.",
        ],
        codeBlocks: [
          {
            label: "Preset guide by PDF source type",
            code: "Phone scans / photo decks  -> Balanced (130 DPI, 76% JPG)\nStrict 2 MB portal limit   -> Smallest (100 DPI, 62% JPG)\nDigital text / contracts   -> Lossless structure cleanup",
          },
        ],
        toolLinks: [{ slug: "compress-pdf", label: "Compress PDF locally and compare bytes" }],
      },
      {
        heading: "Combine compression with page trimming",
        paragraphs: [
          "Before dropping quality too low, check whether appendix or blank pages can be removed with Split PDF—removing unneeded pages preserves higher readability on the remaining pages.",
        ],
        toolLinks: [
          { slug: "split-pdf", label: "Drop unneeded pages before compressing" },
          { slug: "jpg-to-pdf", label: "Build a compact PDF directly from photos" },
        ],
      },
    ],
  },
  {
    ...common,
    topic: "Images",
    slug: "convert-iphone-heic-to-jpg-privately",
    title: "How to convert iPhone HEIC photos to JPG privately",
    description: "Turn Apple .heic and .heif photos into universal JPG or PNG files locally in any browser while automatically stripping camera GPS metadata.",
    summary: "Convert iPhone HEIC photos locally to JPG at 85%–90% quality so they open in Windows, web uploaders and print shops without sending personal photos to remote servers.",
    relatedTools: ["heic-to-jpg", "image-resizer", "image-cropper"],
    relatedGuides: ["prepare-images-for-the-web", "convert-avif-to-jpg-for-compatibility"],
    references: [mdnFormats, mdnCanvas],
    sections: [
      {
        heading: "Why HEIC fails on older apps and web forms",
        paragraphs: [
          "Apple devices default to HEIC (HEIF container with HEVC compression) to save iCloud storage, but many Windows viewers, HR portals and marketplace uploaders still reject .heic extensions. Decoding locally in the browser produces a genuine standard JPEG ready for any uploader.",
        ],
        codeBlocks: [
          {
            label: "Recommended HEIC export settings",
            code: "Photos & forms:  JPG at 88%–90% quality\nEditing / text:  PNG (lossless)\nPrivacy bonus:   Canvas export strips EXIF GPS coordinates",
          },
        ],
        toolLinks: [{ slug: "heic-to-jpg", label: "Convert HEIC to JPG locally" }],
      },
      {
        heading: "Resize after converting if photos are 12–48 MP",
        paragraphs: [
          "Full-resolution iPhone photos often exceed 4000 × 3000 px. If you are uploading to a website or sending via email, follow up with Image Resizer to bring width down to 1600 px.",
        ],
        toolLinks: [
          { slug: "image-resizer", label: "Resize converted JPGs for email or web" },
          { slug: "jpg-to-pdf", label: "Combine converted photos into one PDF" },
        ],
      },
    ],
  },
  {
    ...common,
    topic: "Images",
    slug: "convert-svg-to-png-retina-resolution",
    title: "How to convert SVG to sharp Retina PNG (1x–4x)",
    description: "Export SVG logos, icons and diagrams to crisp high-DPI PNG images with transparent or solid backgrounds directly in your browser.",
    summary: "Scale SVG vectors at 2x or 3x during rasterization rather than enlarging a small PNG afterward, and keep Transparent background checked for clean overlays.",
    relatedTools: ["svg-to-png", "png-to-jpg", "image-compressor"],
    relatedGuides: ["convert-png-to-jpg-transparent-background", "prepare-images-for-the-web"],
    references: [w3cSvg, mdnCanvas],
    sections: [
      {
        heading: "Always scale in vector space before rasterizing",
        paragraphs: [
          "SVG describes curves and typography mathematically via its viewBox. Rendering a 320 × 180 SVG directly at 3x produces a crisp 960 × 540 PNG with razor-sharp anti-aliased edges—whereas exporting at 1x and upscaling later blurs every line.",
        ],
        codeBlocks: [
          {
            label: "Choosing an SVG export multiplier",
            code: "1x -> Standard desktop UI / email signature\n2x -> Retina web graphics & Keynote / PowerPoint slides\n3x–4x -> Print handouts, app store banners & high-DPI icons",
          },
        ],
        toolLinks: [{ slug: "svg-to-png", label: "Convert SVG files or markup to PNG" }],
      },
      {
        heading: "Avoid missing fonts in standalone SVGs",
        paragraphs: [
          "Browsers block SVG images rendered to canvas from loading external Google Fonts or remote images. Convert custom text to outlines in your design tool or use system font stacks so the exported PNG matches your preview.",
        ],
        toolLinks: [
          { slug: "png-to-jpg", label: "Flatten PNG to JPG with a solid matte" },
          { slug: "image-compressor", label: "Optimize exported PNG file size" },
        ],
      },
    ],
  },
  {
    ...common,
    topic: "Images",
    slug: "convert-avif-to-jpg-for-compatibility",
    title: "How to convert AVIF images to JPG or PNG for compatibility",
    description: "Decode .avif files saved from modern websites into standard JPG or lossless PNG images locally without losing quality or uploading files.",
    summary: "Convert AVIF to JPG at 85%–90% quality when desktop apps or upload forms reject .avif, or choose PNG if the AVIF contains transparent edges.",
    relatedTools: ["avif-to-jpg", "webp-to-jpg", "image-compressor"],
    relatedGuides: ["convert-webp-to-jpg-for-compatibility", "convert-iphone-heic-to-jpg-privately"],
    references: [avifRef, mdnFormats],
    sections: [
      {
        heading: "Why AVIF files are tiny and why JPG outputs grow",
        paragraphs: [
          "AVIF (AV1 Image File Format) achieves dramatically tighter compression than classic JPEG. When you convert an AVIF back to JPG for compatibility with Word, PowerPoint or print shops, expect the JPG to be 1.5x–3x larger at similar visual fidelity.",
        ],
        codeBlocks: [
          {
            label: "Choosing JPG vs. PNG when leaving AVIF",
            code: "Opaque photograph -> JPG (85%–90% quality, white matte)\nTransparent graphic / UI -> PNG (lossless RGBA alpha)",
          },
        ],
        toolLinks: [{ slug: "avif-to-jpg", label: "Convert AVIF to JPG or PNG locally" }],
      },
      {
        heading: "Handle WebP and HEIC with the same local workflow",
        paragraphs: [
          "If your folder mixes AVIF, WebP and iPhone HEIC files, each dedicated converter runs locally in your browser with batch ZIP downloads.",
        ],
        toolLinks: [
          { slug: "webp-to-jpg", label: "Convert WebP images to JPG" },
          { slug: "heic-to-jpg", label: "Convert iPhone HEIC photos to JPG" },
        ],
      },
    ],
  },
  {
    ...common,
    topic: "Images",
    slug: "crop-images-for-social-and-web-ratios",
    title: "How to crop images to exact social and web aspect ratios",
    description: "Frame photos cleanly for 1:1 avatars, 16:9 banners, 4:5 portrait feeds and 9:16 stories without stretching or re-uploading.",
    summary: "Pick an aspect ratio preset first to center the largest distortion-free crop box, fine-tune X/Y coordinates if needed, then resize afterward for final pixel dimensions.",
    relatedTools: ["image-cropper", "image-resizer", "image-compressor"],
    relatedGuides: ["resize-images-without-distortion", "prepare-images-for-the-web"],
    references: [mdnCanvas, mdnFormats],
    sections: [
      {
        heading: "Common aspect ratios for web and social publishing",
        paragraphs: [
          "Cropping changes framing without distorting pixels, whereas forcing a new width and height stretches the subject. Start with a standard ratio preset so your photo fills the destination container edge-to-edge.",
        ],
        codeBlocks: [
          {
            label: "Standard aspect ratios and typical uses",
            code: "1:1  -> Profile avatars, product thumbnails, square cards\n4:3  -> Documentation screenshots, slide decks\n16:9 -> YouTube thumbnails, blog hero banners\n4:5  -> Portrait social feed posts\n9:16 -> Mobile stories, Reels and Shorts covers",
          },
        ],
        toolLinks: [{ slug: "image-cropper", label: "Crop, rotate and flip images locally" }],
      },
      {
        heading: "Crop first, resize second",
        paragraphs: [
          "Always crop to your desired composition at full resolution before scaling down with Image Resizer. That avoids double resampling and keeps edges as sharp as possible.",
        ],
        toolLinks: [
          { slug: "image-resizer", label: "Resize cropped images to exact pixel targets" },
          { slug: "image-compressor", label: "Compress final web exports" },
        ],
      },
    ],
  },
];
