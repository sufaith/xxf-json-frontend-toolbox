import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { PNG } from "pngjs";
import { hopChanges } from "../lib/redirect-report.ts";
import { prettySource } from "../lib/json-whitespace.ts";
import { decodeQrPixels, qrDetails } from "../lib/qr-code.ts";
import { searchTools } from "../lib/tool-search.ts";
import { tools } from "../lib/tools.ts";

test("a chain identifies the rule losing a campaign tag and changing repeated values", () => {
  const rows = [
    {url:"http://www.example.com/old?tag=a&tag=b&utm_source=demo", status:301},
    {url:"https://example.com/sale?tag=a&tag=b&utm_source=demo", status:302},
    {url:"https://example.com/store?tag=b&tag=a&lang=en", status:200},
  ];
  assert.deepEqual(hopChanges(rows), [
    {hop:1, status:301, details:["http → https", "Host changed", "Path changed"]},
    {hop:2, status:302, details:["Path changed", 'Changed "tag"', 'Dropped "utm_source"', 'Added "lang"']},
  ]);
  assert.deepEqual(hopChanges([rows[0], {...rows[1], status:"Blocked target"}]), []);
  assert.deepEqual(hopChanges([rows[2]]), []);
});

test("equivalent decoded query values are distinguished from a dropped parameter", () => {
  assert.deepEqual(hopChanges([
    {url:"https://example.com/?q=red+blue&lang=en", status:308},
    {url:"https://example.com/?lang=en&q=red%20blue", status:200},
  ])[0].details, ["Query order or encoding changed"]);
});

test("whitespace-only prettify and minify preserve the original JSON tokens", () => {
  const source = String.raw`{"id":9007199254740993,"tag":"one","tag":"two","price":1.00,"escaped":"\u003e, [ ] \"","nest":[{},[],null,-0,1e+03]}`;
  for (const indent of [2,4]) {
    const printed = prettySource(source, indent);
    assert.ok(printed.startsWith("{\n" + " ".repeat(indent) + '"id": 9007199254740993,'));
    assert.equal(prettySource(printed, 0), source);
    assert.deepEqual(JSON.parse(printed), JSON.parse(source));
  }
  assert.equal(prettySource('  " a b " ', 2), '" a b "');
  assert.throws(() => prettySource("[1,]", 2));
  assert.throws(() => prettySource("[0]", 3));
});

test("location sample decodes to the published coordinates", async () => {
  const image = PNG.sync.read(await readFile(new URL("../public/samples/qr-location.png", import.meta.url)));
  const result = await decodeQrPixels(new Uint8ClampedArray(image.data), image.width, image.height);
  assert.equal(result.text, "geo:31.2304,121.4737");
  assert.deepEqual(qrDetails(result.text), {kind:"location", latitude:"31.2304", longitude:"121.4737"});
  assert.equal(qrDetails("geo:-90,180,2;u=20").latitude, "-90");
});

test("QR links expose the parsed host and path without treating arbitrary text as links", () => {
  assert.deepEqual(qrDetails("HTTPS://EXAMPLE.COM:443/qr?ref=a"), {kind:"link",host:"example.com",path:"/qr",protocol:"HTTPS"});
  for (const s of ["geo:91,2","geo:30,-182","geo:13","WIFI:S:test;;","https://","javascript:alert(1)","https://a@b.com/"]) assert.equal(qrDetails(s),null);
});

test("site search returns the appropriate tool for each target query", () => {
  for (const [slug, terms] of Object.entries({
    "json-formatter":["make json pretty","json prettify","长数字"],
    "redirect-checker":["redirect chain checker","test redirect url","参数丢失"],
    "qr-code-decoder":["qr link decoder","location qr code decoder","extract url from qr code","二维码提取链接"],
  })) {
    for (const q of terms) assert.ok(searchTools(tools,q).some(t => t.slug === slug),q);
  }
});
