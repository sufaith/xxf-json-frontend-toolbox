import type { Guide } from "./guides";

const common = { published: "2026-12-23", updated: "2026-12-23", readTime: "3 min read" } as const;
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
const rfcWebp = {
  title: "WebP Image Format (RFC 9649)",
  publisher: "IETF RFC Editor",
  url: "https://www.rfc-editor.org/rfc/rfc9649",
};
const w3cPng = {
  title: "Portable Network Graphics (PNG) Specification",
  publisher: "W3C",
  url: "https://www.w3.org/TR/png-3/",
};
const pdfRef = {
  title: "PDF 1.7 / ISO 32000-1 Specification",
  publisher: "Adobe / ISO",
  url: "https://opensource.adobe.com/dc-acrobat-sdk-docs/pdfstandards/PDF32000_2008.pdf",
};

export const imageGuides: Guide[] = [
  {
    ...common,
    topic: "Images",
    slug: "convert-jpg-and-png-to-pdf",
    title: "How to combine JPG and PNG images into one PDF",
    description: "Turn receipts, scans or slides into a clean multi-page PDF locally. Choose A4, US Letter or fit-to-image pages and avoid cropped margins.",
    summary: "Order your images first, choose A4 or US Letter with Auto orientation for printing (or Fit to image for screens), and keep a small margin so printers do not clip photo edges.",
    relatedTools: ["jpg-to-pdf", "image-resizer", "png-to-jpg"],
    relatedGuides: ["resize-images-without-distortion", "prepare-images-for-the-web"],
    references: [pdfRef, mdnFormats],
    sections: [
      {
        heading: "Match page size and orientation to how the PDF will be used",
        paragraphs: [
          "PDF page dimensions are measured in points (72 pt per inch). A4 measures 595.28 × 841.89 pt and US Letter measures 612 × 792 pt. If you are sending expense receipts or signed forms to print, pick A4 or US Letter with Auto orientation so portrait scans stay upright and wide screenshots rotate to landscape automatically.",
          "If the PDF is only meant for screen viewing—such as a design review deck—choose Fit to image so every page wraps its image cleanly without mismatched whitespace.",
        ],
        codeBlocks: [
          {
            label: "Standard PDF page sizes in points (72 pt = 1 inch)",
            code: "A4 portrait:        595.28 × 841.89 pt\nUS Letter portrait: 612.00 × 792.00 pt\nFit to image:       width_px × 0.75 pt by height_px × 0.75 pt",
          },
        ],
        toolLinks: [{ slug: "jpg-to-pdf", label: "Combine images into one PDF" }],
      },
      {
        heading: "Keep file size reasonable before exporting",
        paragraphs: [
          "Phone cameras easily produce 12-megapixel photos that turn a 10-page PDF into a 40 MB attachment. Lowering JPEG quality to 80%–85% inside JPG to PDF—or resizing oversized photos to 1600 px first—keeps text crisp while fitting comfortably under email attachment limits.",
          "When mixing transparent PNG diagrams with JPG photos, pick a white background color so transparent regions do not render as dark rectangles in strict PDF viewers.",
        ],
        toolLinks: [
          { slug: "image-resizer", label: "Resize large photos before building a PDF" },
          { slug: "png-to-jpg", label: "Flatten transparent PNGs with a matte background" },
        ],
      },
    ],
  },
  {
    ...common,
    topic: "Images",
    slug: "resize-images-without-distortion",
    title: "How to resize images to exact pixels without distortion",
    description: "Scale JPG, PNG and WebP files cleanly for websites, social cards and email attachments while preserving aspect ratio and avoiding blurry upscaling.",
    summary: "Keep Lock aspect ratio enabled, enter a target width or bounding box, and turn on Do not upscale so smaller source images never get stretched and blurred.",
    relatedTools: ["image-resizer", "image-compressor", "png-to-jpg"],
    relatedGuides: ["prepare-images-for-the-web", "convert-jpg-and-png-to-pdf"],
    references: [mdnCanvas, mdnFormats],
    sections: [
      {
        heading: "Understand bounding-box scaling vs. forced dimensions",
        paragraphs: [
          "Changing both width and height freely stretches subjects whenever the target aspect ratio differs from the original photo. With Lock aspect ratio enabled, entering a single dimension calculates the other side automatically, and entering both width and height fits the image inside that box using the smaller ratio.",
          "Resizing down also delivers the single biggest file-size win: scaling a 4000 × 3000 photo to 1200 × 900 cuts pixel count by 91% before format compression even runs.",
        ],
        codeBlocks: [
          {
            label: "Proportional fit inside a 1200 × 630 target box",
            code: "Source: 1600 × 1000 (aspect 1.60)\nScale:  min(1200 / 1600, 630 / 1000) = 0.63\nOutput: 1008 × 630 (aspect 1.60, zero distortion)",
          },
        ],
        toolLinks: [{ slug: "image-resizer", label: "Resize images with aspect-ratio lock" }],
      },
      {
        heading: "Avoid upscaling and pick the right output format",
        paragraphs: [
          "Enlarging a 400 px thumbnail to 1200 px cannot invent missing detail; it only softens edges and inflates byte size. Keep Do not upscale enabled for batch exports so small assets stay crisp.",
          "After resizing, export photographs as WebP or JPG at 82%–88% quality, and keep PNG for transparent icons or sharp interface screenshots.",
        ],
        toolLinks: [
          { slug: "image-compressor", label: "Compress resized images for web delivery" },
          { slug: "webp-to-jpg", label: "Convert WebP assets to JPG" },
        ],
      },
    ],
  },
  {
    ...common,
    topic: "Images",
    slug: "convert-png-to-jpg-transparent-background",
    title: "How to convert PNG to JPG without black transparent backgrounds",
    description: "Replace PNG transparency with white or a custom matte color before JPEG encoding, and choose the right quality setting for photos and screenshots.",
    summary: "Because JPEG has no alpha channel, always composite transparent PNGs over white or a matching background color before converting, then choose 85%–90% quality for photos.",
    relatedTools: ["png-to-jpg", "image-compressor", "webp-to-jpg"],
    relatedGuides: ["prepare-images-for-the-web", "convert-webp-to-png-keep-transparency"],
    references: [w3cPng, mdnCanvas],
    sections: [
      {
        heading: "Why transparent PNG pixels turn black in naive converters",
        paragraphs: [
          "A 32-bit PNG stores red, green, blue and alpha channels. Many transparent pixels carry RGB values of (0, 0, 0) with alpha set to 0. When a converter drops the alpha channel directly without compositing over a solid color, those invisible pixels suddenly appear as solid black.",
          "Painting an explicit matte color—such as #FFFFFF for product listings or #F3F4F6 for light cards—underneath the image before encoding preserves clean anti-aliased edges.",
        ],
        codeBlocks: [
          {
            label: "Canvas compositing order before JPEG export",
            code: "1. ctx.fillStyle = '#FFFFFF';\n2. ctx.fillRect(0, 0, width, height);\n3. ctx.drawImage(pngImage, 0, 0, width, height);\n4. canvas.toBlob(cb, 'image/jpeg', 0.88);",
          },
        ],
        toolLinks: [{ slug: "png-to-jpg", label: "Convert PNG to JPG with custom matte color" }],
      },
      {
        heading: "Check whether JPG actually saves space on your image",
        paragraphs: [
          "Photographic PNG screenshots often shrink by 70%–85% as JPG at 88% quality. By contrast, tiny flat-color icons or simple geometric diagrams can stay sharper and smaller as PNG.",
          "Check the before-and-after byte badge in the queue before downloading, and keep your original PNG archive if you may need transparency again.",
        ],
        toolLinks: [
          { slug: "image-compressor", label: "Compare Smart WebP, JPG and PNG compression" },
          { slug: "jpg-to-pdf", label: "Combine converted JPGs into one PDF" },
        ],
      },
    ],
  },
  {
    ...common,
    topic: "Images",
    slug: "convert-webp-to-jpg-for-compatibility",
    title: "How to convert WebP images to JPG for universal compatibility",
    description: "Turn downloaded .webp files into standard .jpg images that open in older editors, office suites and strict upload forms.",
    summary: "Convert WebP to JPG at 85%–90% quality whenever an app or upload form rejects .webp, and switch to WebP to PNG instead if the image has a transparent background.",
    relatedTools: ["webp-to-jpg", "webp-to-png", "image-resizer"],
    relatedGuides: ["convert-webp-to-png-keep-transparency", "convert-png-to-jpg-transparent-background"],
    references: [rfcWebp, mdnFormats],
    sections: [
      {
        heading: "Why websites save WebP and when JPG is still needed",
        paragraphs: [
          "Content delivery networks automatically serve WebP (RFC 9649) to modern browsers because it produces smaller files than classic JPEG. However, desktop publishing apps, older versions of Office, print kiosks and legacy web forms still expect standard JPEG files.",
          "Renaming .webp to .jpg does not change the internal file header and still fails validation in strict uploaders. Re-encoding locally via the browser canvas produces a genuine JPEG stream.",
        ],
        codeBlocks: [
          {
            label: "File header comparison (first 4 bytes)",
            code: "WebP container: 52 49 46 46  ('RIFF' ... 'WEBP')\nJPEG stream:    FF D8 FF E0  (SOI + JFIF/Exif marker)",
          },
        ],
        toolLinks: [{ slug: "webp-to-jpg", label: "Convert WebP to standard JPG locally" }],
      },
      {
        heading: "Balance file size and visual clarity",
        paragraphs: [
          "Because WebP compresses more aggressively than JPEG, a converted JPG at 88% quality is often slightly larger than the original WebP file. That is normal and expected—avoid pushing quality to 100%, which inflates bytes without recovering detail already lost in the source WebP.",
          "If your WebP has transparent areas that must remain see-through, convert it to PNG instead of flattening it onto a JPG matte.",
        ],
        toolLinks: [
          { slug: "webp-to-png", label: "Keep transparency with WebP to PNG" },
          { slug: "image-resizer", label: "Resize large images before sharing" },
        ],
      },
    ],
  },
  {
    ...common,
    topic: "Images",
    slug: "convert-webp-to-png-keep-transparency",
    title: "How to convert WebP to PNG while keeping transparency",
    description: "Decode transparent WebP graphics, stickers and logos into lossless 32-bit PNG files without flattening the alpha channel.",
    summary: "Use WebP to PNG whenever you need to preserve transparent backgrounds or sharp UI edges; expect larger lossless PNG file sizes compared to lossy WebP.",
    relatedTools: ["webp-to-png", "webp-to-jpg", "image-compressor"],
    relatedGuides: ["convert-webp-to-jpg-for-compatibility", "convert-png-to-jpg-transparent-background"],
    references: [rfcWebp, w3cPng],
    sections: [
      {
        heading: "Preserve the full RGBA alpha channel",
        paragraphs: [
          "WebP supports both lossy and lossless alpha transparency, making it popular for stickers, product cutouts and UI badges. Converting directly to PNG keeps every semi-transparent pixel intact so shadows and rounded edges blend cleanly in slide decks and image editors.",
        ],
        codeBlocks: [
          {
            label: "Format selection rule for WebP conversions",
            code: "Has transparency or crisp UI text  -> WebP to PNG (RGBA lossless)\nOpaque photograph, smaller size    -> WebP to JPG (85%–90% quality)",
          },
        ],
        toolLinks: [{ slug: "webp-to-png", label: "Convert WebP to transparent PNG" }],
      },
      {
        heading: "Why lossless PNG files are bigger than WebP",
        paragraphs: [
          "Converting a lossy WebP to PNG stores the decoded pixels losslessly; it does not reconstruct original camera detail, and the output file is typically 2× to 5× larger than the source WebP. If you are publishing back to the web, keep the original WebP or optimize the asset with Image Compressor.",
        ],
        toolLinks: [
          { slug: "image-compressor", label: "Optimize web images with Smart compression" },
          { slug: "webp-to-jpg", label: "Convert opaque WebP photos to JPG" },
        ],
      },
    ],
  },
];
