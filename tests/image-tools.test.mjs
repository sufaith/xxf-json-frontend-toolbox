import assert from "node:assert/strict";
import test from "node:test";
import {
  buildImagePdf,
  fitImageRect,
  pageDimensions,
  parseJpegDimensions,
} from "../lib/pdf-builder.ts";
import {
  checkImageFile,
  computeResizeDimensions,
  convertedFileName,
  imageToolModes,
  imageToolSpecs,
  sizeDelta,
} from "../lib/image-jobs.ts";
import { searchTools } from "../lib/tool-search.ts";
import { tools } from "../lib/tools.ts";

// Minimal valid JPEG SOI + SOF0 (width=640, height=480) + EOI for deterministic PDF tests
function makeMinimalJpeg(width, height) {
  return new Uint8Array([
    0xff, 0xd8, // SOI
    0xff, 0xc0, // SOF0
    0x00, 0x0b, // length = 11
    0x08, // 8-bit precision
    (height >> 8) & 0xff, height & 0xff,
    (width >> 8) & 0xff, width & 0xff,
    0x03, // 3 components
    0x01, 0x11, 0x00,
    0xff, 0xd9, // EOI
  ]);
}

test("parseJpegDimensions extracts width and height from SOF0 and rejects non-JPEG", () => {
  const jpeg = makeMinimalJpeg(1600, 1000);
  assert.deepEqual(parseJpegDimensions(jpeg), { width: 1600, height: 1000 });
  assert.equal(parseJpegDimensions(new Uint8Array([0x89, 0x50, 0x4e, 0x47])), null);
});

test("pageDimensions respects A4, US Letter, Fit-to-image and Auto orientation", () => {
  const landscapeA4 = pageDimensions(1600, 1000, {
    pageSize: "a4",
    orientation: "auto",
    margin: "small",
  });
  assert.equal(landscapeA4.width, 841.89);
  assert.equal(landscapeA4.height, 595.28);
  assert.equal(landscapeA4.margin, 24);

  const portraitLetter = pageDimensions(800, 1200, {
    pageSize: "letter",
    orientation: "auto",
    margin: "standard",
  });
  assert.equal(portraitLetter.width, 612);
  assert.equal(portraitLetter.height, 792);
  assert.equal(portraitLetter.margin, 48);

  const fit = pageDimensions(1000, 800, {
    pageSize: "fit",
    orientation: "portrait",
    margin: "none",
  });
  assert.equal(fit.width, 750);
  assert.equal(fit.height, 600);
});

test("fitImageRect centers and preserves aspect ratio inside margins", () => {
  const rect = fitImageRect(1600, 1000, 612, 792, 36);
  // Available box: 540 x 720 -> width-limited -> 540 x 337.5
  assert.equal(rect.width, 540);
  assert.equal(rect.height, 337.5);
  assert.equal(rect.x, 36);
  assert.equal(rect.y, 227.25);
});

test("buildImagePdf creates a valid multi-page PDF 1.4 with DCTDecode streams", () => {
  const pdfBytes = buildImagePdf(
    [
      { jpegBytes: makeMinimalJpeg(1200, 800), width: 1200, height: 800 },
      { jpegBytes: makeMinimalJpeg(800, 1200), width: 800, height: 1200 },
    ],
    { pageSize: "a4", orientation: "auto", margin: "small" },
  );
  const text = new TextDecoder("latin1").decode(pdfBytes);
  assert.ok(text.startsWith("%PDF-1.4\n"));
  assert.ok(text.trimEnd().endsWith("%%EOF"));
  assert.match(text, /\/Type \/Pages \/Kids \[5 0 R 8 0 R\] \/Count 2/);
  assert.match(text, /\/MediaBox \[0 0 841\.89 595\.28\]/);
  assert.match(text, /\/MediaBox \[0 0 595\.28 841\.89\]/);
  assert.equal((text.match(/\/Filter \/DCTDecode/g) ?? []).length, 2);
  assert.match(text, /xref\n0 9\n/);
});

test("computeResizeDimensions handles aspect lock, bounding boxes, percent and no-upscale", () => {
  assert.deepEqual(
    computeResizeDimensions({
      naturalWidth: 1600,
      naturalHeight: 1000,
      mode: "pixels",
      targetWidth: 1200,
      targetHeight: 630,
      lockAspect: true,
      preventUpscale: true,
    }),
    { width: 1008, height: 630 },
  );

  assert.deepEqual(
    computeResizeDimensions({
      naturalWidth: 400,
      naturalHeight: 300,
      mode: "pixels",
      targetWidth: 1200,
      lockAspect: true,
      preventUpscale: true,
    }),
    { width: 400, height: 300 },
  );

  assert.deepEqual(
    computeResizeDimensions({
      naturalWidth: 1000,
      naturalHeight: 500,
      mode: "percent",
      percent: 50,
      lockAspect: true,
      preventUpscale: false,
    }),
    { width: 500, height: 250 },
  );

  assert.deepEqual(
    computeResizeDimensions({
      naturalWidth: 1000,
      naturalHeight: 500,
      mode: "pixels",
      targetWidth: 800,
      targetHeight: 800,
      lockAspect: false,
      preventUpscale: false,
    }),
    { width: 800, height: 800 },
  );
});

test("image file validation, naming and byte delta work across all five tools", () => {
  assert.equal(imageToolModes.length, 5);
  assert.equal(convertedFileName("receipt.png", "jpg-to-pdf"), "receipt.pdf");
  assert.equal(convertedFileName("banner.webp", "webp-to-png"), "banner.png");
  assert.equal(convertedFileName("logo.png", "png-to-jpg"), "logo.jpg");
  assert.equal(convertedFileName("hero.jpg", "image-resizer", "image/webp"), "hero-resized.webp");

  assert.deepEqual(sizeDelta(1000, 400), { percent: 60, label: "−60%" });
  assert.deepEqual(sizeDelta(1000, 1250), { percent: -25, label: "+25%" });
  assert.deepEqual(sizeDelta(1000, 1000), { percent: 0, label: "Same size" });

  assert.equal(checkImageFile({ name: "photo.webp", type: "", size: 1024 }, "webp-to-jpg"), null);
  assert.match(
    checkImageFile({ name: "photo.jpg", type: "image/jpeg", size: 1024 }, "png-to-jpg") ?? "",
    /not a supported PNG/i,
  );
  assert.equal(imageToolSpecs["webp-to-png"].supportsMatte, false);
  assert.equal(imageToolSpecs["png-to-jpg"].supportsMatte, true);
});

test("new image and PDF tools match English and Chinese search queries", () => {
  const cases = [
    ["jpg to pdf", "jpg-to-pdf"],
    ["图片转PDF", "jpg-to-pdf"],
    ["resize image", "image-resizer"],
    ["修改图片大小", "image-resizer"],
    ["png to jpg", "png-to-jpg"],
    ["PNG转JPG", "png-to-jpg"],
    ["webp to jpg", "webp-to-jpg"],
    ["WebP转JPG", "webp-to-jpg"],
    ["webp to png", "webp-to-png"],
    ["WebP转PNG", "webp-to-png"],
  ];
  for (const [query, expectedSlug] of cases) {
    const matches = searchTools(tools, query);
    assert.ok(
      matches.some((tool) => tool.slug === expectedSlug),
      `Query "${query}" should match ${expectedSlug}`,
    );
  }
});
