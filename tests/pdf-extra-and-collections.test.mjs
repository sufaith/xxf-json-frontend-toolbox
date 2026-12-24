import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { PDFDocument } from "pdf-lib";
import {
  addPageNumbersToPdfBuffer,
  deletePdfPagesBuffer,
  formatPageNumberLabel,
  inspectPdfPageCount,
  makeSamplePdf,
  pdfToolModes,
  rotatePdfBuffer,
} from "../lib/pdf-jobs.ts";
import { collectionHubForTool, collectionHubs, getCollectionHub } from "../lib/collections.ts";
import { searchTools } from "../lib/tool-search.ts";
import { tools } from "../lib/tools.ts";

const outDir = new URL("../out/", import.meta.url);

test("rotatePdfBuffer rotates targeted or all pages permanently modulo 360", async () => {
  const sample = await makeSamplePdf("Rotate Test", 3);
  const { bytes, rotatedCount } = await rotatePdfBuffer(sample, 90, [2]);
  assert.equal(rotatedCount, 1);

  const doc = await PDFDocument.load(bytes);
  assert.equal(doc.getPageCount(), 3);
  assert.equal(doc.getPage(0).getRotation().angle, 0);
  assert.equal(doc.getPage(1).getRotation().angle, 90);
  assert.equal(doc.getPage(2).getRotation().angle, 0);

  const second = await rotatePdfBuffer(bytes, 180);
  assert.equal(second.rotatedCount, 3);
  const doc2 = await PDFDocument.load(second.bytes);
  assert.equal(doc2.getPage(0).getRotation().angle, 180);
  assert.equal(doc2.getPage(1).getRotation().angle, 270);
  assert.equal(doc2.getPage(2).getRotation().angle, 180);
});

test("deletePdfPagesBuffer removes selected pages and blocks deleting every page", async () => {
  const sample = await makeSamplePdf("Delete Test", 4);
  const { bytes, remainingPages } = await deletePdfPagesBuffer(sample, [2, 4]);
  assert.equal(remainingPages, 2);
  assert.equal(await inspectPdfPageCount(bytes), 2);

  await assert.rejects(
    () => deletePdfPagesBuffer(sample, [1, 2, 3, 4]),
    /Cannot delete every page/i,
  );
});

test("addPageNumbersToPdfBuffer stamps page numbers and supports skipping cover page", async () => {
  assert.equal(formatPageNumberLabel(1, 5, "n"), "1");
  assert.equal(formatPageNumberLabel(2, 5, "page-n"), "Page 2");
  assert.equal(formatPageNumberLabel(3, 5, "n-of-total"), "3 / 5");
  assert.equal(formatPageNumberLabel(4, 5, "page-n-of-total"), "Page 4 of 5");

  const sample = await makeSamplePdf("Numbering Test", 4);
  const { bytes, numberedCount } = await addPageNumbersToPdfBuffer(sample, {
    position: "bottom-center",
    format: "page-n-of-total",
    startFromPage: 2,
    firstNumber: 1,
    fontSize: 11,
    margin: 24,
  });
  assert.equal(numberedCount, 3);
  assert.equal(await inspectPdfPageCount(bytes), 4);
});

test("all 5 SEO collection hubs render statically and link valid tools, guides and home", async () => {
  assert.equal(pdfToolModes.length, 8);
  assert.equal(collectionHubs.length, 5);
  const toolSlugs = new Set(tools.map((t) => t.slug));
  const guideEntries = await readdir(new URL("guides/", outDir), { withFileTypes: true });
  const guideSlugs = new Set(guideEntries.filter((e) => e.isDirectory()).map((e) => e.name));
  const homeHtml = await readFile(new URL("index.html", outDir), "utf8");

  for (const hub of collectionHubs) {
    assert.ok(getCollectionHub(hub.slug), `Hub ${hub.slug} resolves`);
    assert.ok(hub.toolSlugs.length >= 8, `Hub ${hub.slug} has >= 8 tools`);
    assert.ok(hub.guideSlugs.length >= 8, `Hub ${hub.slug} has >= 8 guides`);
    assert.ok(homeHtml.includes(`href="/collections/${hub.slug}/"`), `Home links to ${hub.slug}`);
    const hubHtml = await readFile(new URL(`collections/${hub.slug}/index.html`, outDir), "utf8");
    assert.match(hubHtml, /CollectionPage/);
    assert.match(hubHtml, /ItemList/);
    assert.match(hubHtml, /FAQPage/);
    assert.match(hubHtml, /BreadcrumbList/);
    for (const slug of hub.toolSlugs) {
      assert.ok(toolSlugs.has(slug), `Hub ${hub.slug} tool ${slug} exists`);
      assert.ok(hubHtml.includes(`href="/tools/${slug}/"`), `Hub ${hub.slug} links tool ${slug}`);
    }
    for (const slug of hub.guideSlugs) {
      assert.ok(guideSlugs.has(slug), `Hub ${hub.slug} guide ${slug} exists`);
      assert.ok(hubHtml.includes(`href="/guides/${slug}/"`), `Hub ${hub.slug} links guide ${slug}`);
    }
  }
  assert.equal(collectionHubForTool("rotate-pdf")?.slug, "pdf-tools");
  assert.equal(collectionHubForTool("heic-to-jpg")?.slug, "image-tools");
  assert.equal(collectionHubForTool("m3u8-player")?.slug, "video-tools");
  assert.equal(collectionHubForTool("m4a-to-mp3")?.slug, "audio-tools");
  assert.equal(collectionHubForTool("json-formatter")?.slug, "json-developer-tools");
});

test("new advanced PDF tools match English and Chinese search queries", () => {
  const cases = [
    ["rotate pdf", "rotate-pdf"],
    ["旋转PDF", "rotate-pdf"],
    ["delete pdf pages", "delete-pdf-pages"],
    ["删除PDF页面", "delete-pdf-pages"],
    ["add page numbers to pdf", "add-page-numbers-to-pdf"],
    ["PDF加页码", "add-page-numbers-to-pdf"],
    ["pdf to png", "pdf-to-png"],
    ["PDF转PNG", "pdf-to-png"],
  ];
  for (const [query, expectedSlug] of cases) {
    const matches = searchTools(tools, query);
    assert.ok(
      matches.some((tool) => tool.slug === expectedSlug),
      `Query "${query}" should match ${expectedSlug}`,
    );
  }
});
