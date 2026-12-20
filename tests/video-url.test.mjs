import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { directVideoUrl, fetchVideo, maxVideoBytes, readVideoResponse } from "../lib/video-url.ts";
import { bufferedAhead, liveTarget } from "../lib/hls-report.ts";
import { tools } from "../lib/tools.ts";
import { searchTools } from "../lib/tool-search.ts";

const read = name => readFile(new URL("../out/" + name, import.meta.url), "utf8");
const mp4 = await readFile(new URL("../public/samples/hls/xxf-test.mp4", import.meta.url));
const noop = () => {};

test("only explicit HTTPS video links are eligible, with query strings kept intact", () => {
  assert.equal(directVideoUrl(" https://example.org/file?a=1%2B2&b=3#clip "), "https://example.org/file?a=1%2B2&b=3");
  for (const bad of ["http://example.org/f", "https://test:x@example.org", "//example.org", "data:text/html,hi", "file:///tmp/foo","https://example.org/a b"]) {
    assert.throws(() => directVideoUrl(bad), /HTTPS/);
  }
  assert.throws(() => directVideoUrl("https://example.org/file.M3U8?q=1"), /player/);
});

test("browser import keeps split file headers and consumes all bytes without sending credentials", async t => {
  const body = new ReadableStream({start(controller) {
    controller.enqueue(mp4.subarray(0, 3));
    controller.enqueue(mp4.subarray(3));
    controller.close();
  }});
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://example.org/object?version=1");
    assert.equal(options.credentials, "omit");
    assert.equal(options.referrerPolicy, "no-referrer");
    assert.equal(options.cache, "no-store");
    assert.equal(options.mode, "cors");
    return new Response(body);
  });
  const progress = [];
  const file = await fetchVideo("https://example.org/object?version=1", new AbortController().signal, bytes => progress.push(bytes));
  assert.equal(file.name, "video.mp4");
  assert.deepEqual(Buffer.from(await file.arrayBuffer()), mp4);
  assert.deepEqual(progress, [3,mp4.length]);
});

test("rejects pages, manifests, partial downloads, empty and oversized responses", async () => {
  const responses = [
    [new Response("Forbidden",{status:403}), /403/],
    [new Response(mp4,{status:206}), /part of the file/],
    [new Response(mp4,{headers:{"content-length": String(maxVideoBytes)}}), /500 MiB/],
    [new Response(null), /500 MiB/],
    [new Response("<html>Login required</html>",{headers:{"content-type":"video/mp4"}}), /direct MP4/],
    [new Response(mp4,{headers:{"content-type":"text/html"}}), /direct MP4/],
    [new Response("#EXTM3U\n#EXTINF:6\nfile.ts",{headers:{"content-type":"application/octet-stream"}}), /playlist/],
    [new Response(mp4,{headers:{"content-type":"application/vnd.apple.mpegurl"}}), /playlist/],
  ];
  for (const [response, error] of responses) await assert.rejects(readVideoResponse(response,noop), error);
});

test("streaming limit works without Content-Length and cancels the body", async () => {
  const block = new Uint8Array(1024 * 1024);
  block.set(mp4);
  let cancelled = false;
  const body = new ReadableStream({pull(c) { c.enqueue(block); },cancel(){cancelled = true;}});
  await assert.rejects(readVideoResponse(new Response(body),noop),/500 MiB/);
  assert.ok(cancelled);
});

test("a cancelled request is distinct from an unreadable cross-origin response", async t => {
  const controller = new AbortController();
  const url = "https://example.org/file.mp4";
  t.mock.method(globalThis, "fetch", async (_url, {signal}) => new Promise((_, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason));
  }));
  const pending = fetchVideo(url, controller.signal, noop);
  controller.abort();
  await assert.rejects(pending, /cancelled/);
  t.mock.restoreAll();
  t.mock.method(globalThis, "fetch", async () => {throw new TypeError("Failed to fetch");});
  await assert.rejects(fetchVideo(url, new AbortController().signal,noop), /CORS/);
});

test("continuous buffer stops at gaps and live seek stays within the newest range", () => {
  const ranges = { length: 2, start:i=>[0,12][i], end:i=>[4,22][i] };
  assert.equal(bufferedAhead(ranges, 2.5), 1.5);
  assert.equal(bufferedAhead(ranges, 4), 0);
  assert.equal(bufferedAhead(ranges, 10), 0);
  assert.equal(bufferedAhead(ranges, 12), 10);
  assert.equal(liveTarget(ranges, 18), 18);
  assert.equal(liveTarget(ranges, 2), 19);
  assert.equal(liveTarget(ranges, null), 19);
  assert.equal(liveTarget({length:0}, 5), null);
});

test("URL conversion and HLS playback are linked and searchable separately", async () => {
  const converter = await read("tools/video-to-m3u8/index.html");
  const player = await read("tools/m3u8-player/index.html");
  const guide = await read("guides/url-to-m3u8/index.html");
  const home = await read("index.html");
  for (const page of [home,player,guide]) assert.ok(page.includes('href="/tools/video-to-m3u8/#url-to-m3u8"'));
  for (const page of [home,converter]) assert.ok(page.includes('href="/guides/url-to-m3u8/"'));
  for (const page of [guide,converter]) assert.ok(page.includes('href="/tools/m3u8-player/"'));
  assert.match(converter,/id="url-to-m3u8"/);
  assert.match(converter,/Use sample MP4 URL/);
  assert.match(guide,/xxf-test.mp4/);
  for (const q of ["url to m3u8 converter online","link to m3u8 converter","视频直链"]) {
    assert.ok(searchTools(tools,q).some(t=>t.slug==="video-to-m3u8"),q);
  }
  for (const q of ["m3u8 online player","play m3u8 online","HLS播放器"]) {
    assert.ok(searchTools(tools,q).some(t=>t.slug==="m3u8-player"),q);
  }
});
