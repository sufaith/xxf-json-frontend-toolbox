import assert from "node:assert/strict";
import test from "node:test";
import {
  checkPdfFile,
  inspectPdfPageCount,
  makeSamplePdf,
  mergePdfBuffers,
  optimizePdfStructure,
  parsePageRanges,
  pdfToolModes,
  splitPdfBuffer,
  splitPdfEveryN,
} from "../lib/pdf-jobs.ts";
import {
  advancedConvertedFileName,
  advancedImageModes,
  checkAdvancedImageFile,
  clampCropRect,
  computeCropBox,
  parseSvgDimensions,
  SAMPLE_SVG_MARKUP,
} from "../lib/media-image-jobs.ts";
import { searchTools } from "../lib/tool-search.ts";
import { tools } from "../lib/tools.ts";

test("parsePageRanges validates ranges, deduplicates pages and rejects out-of-bounds input", () => {
  assert.deepEqual(parsePageRanges("", 4), { pages: [1, 2, 3, 4] });
  assert.deepEqual(parsePageRanges("1-2, 4, 2", 5), { pages: [1, 2, 4] });
  assert.match(parsePageRanges("1-6", 5).error ?? "", /outside/i);
  assert.match(parsePageRanges("4-2", 5).error ?? "", /greater than/i);
  assert.match(parsePageRanges("abc", 5).error ?? "", /invalid/i);
});

test("mergePdfBuffers, splitPdfBuffer, splitPdfEveryN and optimizePdfStructure work end-to-end with pdf-lib", async () => {
  const pdfA = await makeSamplePdf("Doc A", 2);
  const pdfB = await makeSamplePdf("Doc B", 3);
  assert.equal(await inspectPdfPageCount(pdfA), 2);
  assert.equal(await inspectPdfPageCount(pdfB), 3);

  const merged = await mergePdfBuffers([pdfA, pdfB]);
  assert.equal(merged.pageCount, 5);
  assert.equal(await inspectPdfPageCount(merged.bytes), 5);

  const extracted = await splitPdfBuffer(merged.bytes, [1, 3, 5]);
  assert.equal(await inspectPdfPageCount(extracted), 3);

  const chunks = await splitPdfEveryN(merged.bytes, 2);
  assert.equal(chunks.length, 3);
  assert.deepEqual(
    chunks.map((c) => [c.label, c.pageCount]),
    [
      ["pages-1-2", 2],
      ["pages-3-4", 2],
      ["page-5", 1],
    ],
  );

  const optimized = await optimizePdfStructure(merged.bytes);
  assert.equal(await inspectPdfPageCount(optimized), 5);
});

test("parseSvgDimensions handles viewBox, explicit units, single axis and fallback", () => {
  assert.deepEqual(parseSvgDimensions(SAMPLE_SVG_MARKUP), { width: 640, height: 360 });
  assert.deepEqual(parseSvgDimensions('<svg viewBox="0 0 240 120"></svg>'), { width: 240, height: 120 });
  assert.deepEqual(parseSvgDimensions('<svg width="72pt" height="72pt"></svg>'), { width: 96, height: 96 });
  assert.deepEqual(parseSvgDimensions('<svg width="400" viewBox="0 0 200 100"></svg>'), { width: 400, height: 200 });
  assert.deepEqual(parseSvgDimensions("<svg></svg>"), { width: 800, height: 600 });
});

test("computeCropBox and clampCropRect preserve centered ratios and pixel bounds", () => {
  assert.deepEqual(computeCropBox(1280, 800, 1), { x: 240, y: 0, width: 800, height: 800 });
  assert.deepEqual(computeCropBox(1000, 1000, 16 / 9), { x: 0, y: 218, width: 1000, height: 563 });
  assert.deepEqual(computeCropBox(800, 600, null), { x: 0, y: 0, width: 800, height: 600 });
  assert.deepEqual(
    clampCropRect({ x: -20, y: 500, width: 400, height: 300 }, 800, 600),
    { x: 0, y: 300, width: 400, height: 300 },
  );
});

test("PDF and advanced image file validation and naming cover all eight tools", () => {
  assert.equal(pdfToolModes.length, 8);
  assert.equal(advancedImageModes.length, 4);
  assert.equal(checkPdfFile({ name: "report.pdf", type: "application/pdf", size: 2048 }, "merge-pdf"), null);
  assert.match(checkPdfFile({ name: "photo.jpg", type: "image/jpeg", size: 2048 }, "split-pdf") ?? "", /not a PDF/i);
  assert.equal(checkAdvancedImageFile({ name: "IMG_001.HEIC", type: "", size: 4096 }, "heic-to-jpg"), null);
  assert.equal(checkAdvancedImageFile({ name: "icon.svg", type: "image/svg+xml", size: 512 }, "svg-to-png"), null);
  assert.equal(checkAdvancedImageFile({ name: "hero.avif", type: "image/avif", size: 4096 }, "avif-to-jpg"), null);
  assert.match(checkAdvancedImageFile({ name: "doc.pdf", type: "application/pdf", size: 4096 }, "image-cropper") ?? "", /not a supported/i);

  assert.equal(advancedConvertedFileName("IMG_001.HEIC", "heic-to-jpg", "jpg"), "IMG_001.jpg");
  assert.equal(advancedConvertedFileName("logo.svg", "svg-to-png", "png"), "logo.png");
  assert.equal(advancedConvertedFileName("banner.png", "image-cropper", "webp"), "banner-cropped.webp");
});

test("all eight new PDF and image format tools match English and Chinese search queries", () => {
  const cases = [
    ["merge pdf", "merge-pdf"],
    ["合并PDF", "merge-pdf"],
    ["split pdf", "split-pdf"],
    ["拆分PDF", "split-pdf"],
    ["pdf to jpg", "pdf-to-jpg"],
    ["PDF转图片", "pdf-to-jpg"],
    ["compress pdf", "compress-pdf"],
    ["压缩PDF", "compress-pdf"],
    ["heic to jpg", "heic-to-jpg"],
    ["苹果照片转JPG", "heic-to-jpg"],
    ["svg to png", "svg-to-png"],
    ["SVG转PNG", "svg-to-png"],
    ["avif to jpg", "avif-to-jpg"],
    ["AVIF转JPG", "avif-to-jpg"],
    ["crop image", "image-cropper"],
    ["图片裁剪", "image-cropper"],
  ];
  for (const [query, expectedSlug] of cases) {
    const matches = searchTools(tools, query);
    assert.ok(
      matches.some((tool) => tool.slug === expectedSlug),
      `Query "${query}" should match ${expectedSlug}`,
    );
  }
});
