import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { describeLifetime, inspectJwtTimeClaims } from "../lib/jwt-time-claims.ts";
import { redirectReport } from "../lib/redirect-report.ts";
import { runTool } from "../lib/transformers.ts";
import { searchTools } from "../lib/tool-search.ts";
import { tools } from "../lib/tools.ts";
import { toolEditorial } from "../lib/tool-editorial.ts";

const read = path => readFile(new URL("../out/" + path, import.meta.url), "utf8");

test("URL-safe Base64 works for UTF-8, both padding lengths and the published examples", async () => {
  const slug = "base64-encoder-decoder";
  const blocks = toolEditorial[slug].sections.find(s => s.id === "base64-url-safe-encoding").codeBlocks;
  const [input, standard, urlSafe] = blocks.map(b => b.code);
  assert.equal(await runTool(slug, input), standard);
  assert.equal(await runTool(slug, input, { base64Url: true }), urlSafe);
  for (const text of [input, "🚀", "你好", "ab", "a", "abc", "   ", "a\nb", "🌐🌐"]) {
    const encoded = await runTool(slug, text, { base64Url: true });
    assert.equal(encoded, Buffer.from(text).toString("base64url"));
    const padded = encoded.padEnd(Math.ceil(encoded.length / 4) * 4, "=");
    for (const data of [encoded, padded]) {
      assert.equal(await runTool(slug, data, { direction: 1, base64Url: true }), text);
    }
  }
  for (const bad of [standard, "a", "ab=c", "Zg=", "Zg===", "a b", "_w", "a.b.c"]) {
    await assert.rejects(runTool(slug, bad, { direction: 1, base64Url: true }));
  }
  await assert.rejects(runTool(slug, urlSafe, { direction: 1 }));
});

test("lifetime is independent of current clock and absent when dates are missing or invalid", async () => {
  const source = await readFile(new URL("../components/ToolWorkbench.tsx", import.meta.url), "utf8");
  const token = source.match(/setInput\("([^"]+)"\)\}>Try an expired JWT/)[1];
  const {payload} = JSON.parse(await runTool("jwt-decoder", token));
  const fixture = toolEditorial["jwt-decoder"].sections.find(s => s.id === "jwt-lifetime");
  assert.deepEqual(payload, JSON.parse(fixture.codeBlocks[0].code));
  const lifetime = (value, now = 0) => describeLifetime(inspectJwtTimeClaims(value, now));
  assert.equal(lifetime(payload), "1h");
  assert.equal(lifetime(payload, payload.exp + 300), "1h");
  assert.match(lifetime({iat: 5, exp: 0}), /precedes/);
  assert.match(lifetime({iat: 0, exp: 0}), /^0s/);
  assert.equal(lifetime({iat: 1.2, exp: 1.8}), "under 1s");
  for (const data of [{}, {iat:0}, {iat:"0",exp:30}, {iat:0,exp:1e25}]) assert.match(lifetime(data), /numeric/);
});

test("HTTP upgrade and terminal status are reported independently", () => {
  const start = {url:"http://www.example.com/",status:301};
  const end = {url:"https://example.com/",status:200};
  assert.match(redirectReport([start,end]).upgrade, /Direct HTTP to HTTPS/);
  assert.match(redirectReport([start,{...end,status:404}]).notes.join(), /404/);
  assert.match(redirectReport([start,{url:"https://www.example.com/",status:308},end]).upgrade, /multiple hops/);
  assert.match(redirectReport([{...start,status:200}]).upgrade, /still uses HTTP/);
  assert.match(redirectReport([start]).upgrade, /unknown/);
  assert.equal(redirectReport([end]).upgrade,null);
});

test("tools and guides have working links, exact canonical URLs and matching revision dates", async () => {
  const xml = await read("sitemap.xml");
  const home = await read("index.html");
  for (const [slug, guide, term, label] of [
    ["jwt-decoder","debug-jwt-tokens-safely","jwt parser","Try an expired JWT"],
    ["base64-encoder-decoder","frontend-encoding-cheat-sheet","base64 url safe encoding","Try Base64URL"],
    ["redirect-checker","diagnose-http-redirect-chains","url redirect checker","Load HTTP to HTTPS example"],
  ]) {
    assert.ok(searchTools(tools,term).some(t => t.slug === slug));
    const toolPath = "tools/" + slug + "/";
    const guidePath = "guides/" + guide + "/";
    const page = await read(toolPath + "index.html");
    assert.ok(page.includes(label));
    assert.ok(home.includes('href="/' + toolPath + '"'));
    assert.ok(page.includes('href="/' + guidePath + '"'));
    assert.ok((await read(guidePath + "index.html")).includes('href="/' + toolPath + '"'));
    for (const path of [toolPath, guidePath]) {
      const html = await read(path + "index.html");
      const canonical = "https://xxf.app/" + path;
      assert.ok(html.includes('<link rel="canonical" href="' + canonical + '"'));
      assert.ok(html.includes('"dateModified":"2026-12-30"'));
      assert.ok(xml.includes("<loc>" + canonical + "</loc>\n<lastmod>2026-12-30"));
    }
  }
});
