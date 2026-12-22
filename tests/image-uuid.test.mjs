import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { uuidInfo, uuidReport } from "../lib/uuid-report.ts";
import { encodeImage, decodeImage, imageLimit } from "../lib/image-base64.ts";
import { runTool } from "../lib/transformers.ts";
import { tools } from "../lib/tools.ts";
import { searchTools } from "../lib/tool-search.ts";

const id = "018bcfe5-6800-7000-8000-000000000001";
test("UUID version, variant, special values and millisecond timestamp", () => {
  assert.match(uuidInfo(id).detail, /UUID v7 · RFC variant · 2023-11-14T22:13:20.000Z/);
  assert.equal(uuidInfo("00000000-0000-0000-0000-000000000000").detail, "Nil UUID · special value");
  assert.equal(uuidInfo("FFFFFFFF-FFFF-FFFF-FFFF-FFFFFFFFFFFF").detail, "Max UUID · special value");
  for (const bad of [id.slice(1), "{" + id + "}", id.replace("-8000-", "-7000-"), id.replace("-7000", "-9000")])
    assert.equal(uuidInfo(bad).ok, false);
});

test("UUID batches keep original line numbers and handle duplicates independently", async () => {
  const report = uuidReport("\r\n" + id + "\nwrong\n\n" + id.toUpperCase());
  assert.match(report, /2 passed · 1 flagged · 1 duplicate/);
  assert.match(report, /Line 5 .*duplicate of line 2/);
  assert.throws(() => uuidReport((id + "\n").repeat(1001)));
  const batch = await runTool("uuid-generator", "100");
  assert.match(uuidReport(batch), /^100 passed · 0 flagged · 0 duplicates/);
});

test("sample PNG round trips both ways without changing file bytes", async () => {
  const file = await readFile(new URL("../public/samples/qr-code.png", import.meta.url));
  const image = encodeImage(file);
  assert.deepEqual([image.format, image.size, image.raw.length, image.url.length], ["png", 1882, 2512, 2534]);
  for (const input of [image.raw, image.url, image.raw.match(/.{1,76}/g).join("\n")]) {
    const result = decodeImage(input);
    assert.deepEqual(Buffer.from(result.raw, "base64"), file);
    assert.equal(result.url, image.url);
  }
  assert.throws(() => decodeImage(image.url.replace("image/png", "image/jpeg")), /does not match/);
});

test("reject malformed Base64, unsupported content and oversized files", () => {
  for (const text of [
    "https://example.com/file.png",
    "data:image/svg+xml;base64,PHN2Zz4=",
    "SGVsbG8=",
    "AAAA=",
    "A",
    "",
    "!",
  ])
    assert.throws(() => decodeImage(text));
  assert.throws(() => encodeImage(new Uint8Array(imageLimit + 1)), /2 MiB/);
  assert.throws(() => decodeImage("a".repeat(3000001)), /2 MiB/);
});

test("URL component mode and form mode differ for plus, space and reserved characters", async () => {
  for (const formValue of [true, false]) {
    const tool = "url-encoder-decoder";
    const value = "C++ tips 中文 & ~=";
    const encoded = await runTool(tool, value, { formValue });
    assert.equal(encoded, formValue ? "C%2B%2B+tips+%E4%B8%AD%E6%96%87+%26+%7E%3D" : encodeURIComponent(value));
    assert.equal(await runTool(tool, encoded, { direction: 1, formValue }), value);
    assert.equal(await runTool(tool, "C%2B%2B+tips", { direction: 1, formValue }), formValue ? "C++ tips" : "C+++tips");
    assert.equal(await runTool(tool, "   ", { formValue }), formValue ? "+++" : "%20%20%20");
    await assert.rejects(runTool(tool, "%FE", { direction: 1, formValue }));
  }
});

test("JSON root expectations separate syntax errors from type mismatches", async () => {
  const check = (s, expectedRoot) => runTool("json-validator", s, { expectedRoot });
  assert.match(await check('{"items":[]}', "object"), /Root type: object/);
  assert.match(await check('[{"id":1}]', "array"), /Root type: array/);
  for (const str of ["null", "false", "1", "[]", '"text"']) assert.match(await check(str, "object"), /root mismatch/);
  assert.match(await check("null", "any"), /Valid JSON/);
  await assert.rejects(check("[1,]", "array"));
});

test("homepage, task guides and prior landing pages lead into the correct tools", async () => {
  const read = (path) => readFile(new URL("../out/" + path + "index.html", import.meta.url), "utf8");
  for (const [slug, q, guide, other] of [
    ["uuid-validator", "uuid lookup", "check-uuid-version-and-timestamp", ["uuid-generator"]],
    [
      "image-to-base64",
      "base64 image",
      "convert-images-to-base64-data-urls",
      ["base64-encoder-decoder", "image-compressor"],
    ],
    ["url-encoder-decoder", "url encoder decoder", "frontend-encoding-cheat-sheet", []],
    ["json-validator", "validate json object", "how-to-format-and-validate-json", []],
  ]) {
    assert.ok(
      searchTools(tools, q).some((t) => t.slug === slug),
      q,
    );
    for (const path of ["", "guides/" + guide + "/", ...other.map((t) => "tools/" + t + "/")]) {
      assert.ok((await read(path)).includes('href="/tools/' + slug + '/"'), path + " → " + slug);
    }
    assert.ok((await read("tools/" + slug + "/")).includes('href="/guides/' + guide + '/"'));
  }
});
