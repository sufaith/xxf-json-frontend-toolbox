import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { httpAddress, redirectReport } from "../lib/redirect-report.ts";
const start = "https://www.xxf.app/tools/url-parser/?ref=demo";
const end = "https://xxf.app/tools/url-parser/?ref=demo";
const chain = [{ url: start, status: 301 }, { url: end, status: 200 }];

test("www example compares a single 301 and a final response separately", () => {
  const r = redirectReport(chain, end + "#section");
  assert.equal(r.count, 1);
  assert.equal(r.headline, "301 Permanent redirect");
  assert.equal(r.final.status, 200);
  assert.equal(r.matches, true);
  assert.deepEqual(r.notes, []);
  assert.equal(redirectReport(chain).matches, null);
  assert.equal(redirectReport([chain[1]]).headline, "No HTTP redirect");
});

test("matching URL is independent of success, query and path differences are surfaced", () => {
  assert.equal(redirectReport(chain, end.split("?")[0]).matches, false);
  assert.match(redirectReport(chain, "http://www.xxf.app/").notes.join(), /scheme, host, path, query/);
  const r = redirectReport([chain[0], { url: end, status: 404 }], end);
  assert.equal(r.matches, true);
  assert.match(r.notes.join(), /404/);
});

test("multiple redirects, temporary redirects and scheme downgrade", () => {
  const r = redirectReport([{ url:start, status:307 }, {url:"http://xxf.app/", status:308}, chain[1]]);
  assert.equal(r.count, 2);
  assert.equal(r.headline, "307 Temporary redirect");
  assert.match(r.notes.join(), /Multiple redirects.*Temporary redirect.*HTTPS to HTTP/);
});

test("loop, blocked destination, limit and unfinished responses have no final URL", () => {
  for (const status of ["Loop", "Blocked target", "Max hops", 302, 304]) {
    const r = redirectReport([chain[0], { url:end, status }], end);
    assert.equal(r.matches, null);
    assert.equal(r.final, null);
    assert.match(r.notes.join(), /stopped/);
  }
});

test("invalid input and empty traces fail before any comparison", () => {
  for (const input of ["data:,xxf", "no-scheme", "https://name:password@example.org/"]) assert.throws(() => httpAddress(input));
  assert.equal(httpAddress("HTTPS://XXF.APP:443/#private"), "https://xxf.app/");
  for (const invalid of [[],[{}],[{url:end,status:0}]]) assert.throws(() => redirectReport(invalid));
});

test("the static home, 301 checker and guide form a linked path with the tested example", async () => {
  const [home, tool, guide, xml] = await Promise.all(["index.html","tools/redirect-checker/index.html","guides/diagnose-http-redirect-chains/index.html","sitemap.xml"].map(f=>readFile(new URL("../out/"+f,import.meta.url),"utf8")));
  assert.ok(home.includes('href="/tools/redirect-checker/">Open Redirect Chain Checker'));
  assert.ok(home.includes('href="/guides/diagnose-http-redirect-chains/">How to spot extra hops'));
  assert.match(tool, /<h1>Redirect Chain Checker<\/h1>/);
  assert.match(tool, /Expected final URL \(optional\)/);
  assert.ok(tool.includes('href="/guides/diagnose-http-redirect-chains/"'));
  assert.ok(guide.includes('href="/tools/redirect-checker/"'));
  for (const page of [tool,guide]) {
    assert.ok(page.includes(start) && page.includes(end));
    assert.ok(page.includes('"dateModified":"2026-12-16"'));
  }
  for (const path of ["tools/redirect-checker/", "guides/diagnose-http-redirect-chains/"]) {
    assert.ok(xml.includes("https://xxf.app/"+path+"</loc>\n<lastmod>2026-12-16"));
  }
});
