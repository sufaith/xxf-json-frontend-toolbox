import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { inspectVod, playbackError } from "../lib/hls-report.ts";

const read = name => readFile(new URL("../out/" + name, import.meta.url), "utf8");
const playlist = await read("samples/hls/playlist.m3u8");
const segments = ["segment-000.ts", "segment-001.ts", "segment-002.ts"];

test("built sample contains the verified 13-second VOD package", async () => {
  const dir = new URL("../out/samples/hls/", import.meta.url);
  assert.deepEqual(inspectVod(playlist, (await readdir(dir)).filter(n => n.endsWith(".ts"))),
    { duration:13, shortest:1, longest:6 });
  for (const file of segments) {
    const media = await readFile(new URL(file,dir));
    assert.ok(media.length > 188 && media.length % 188 === 0);
    for (let pos=0; pos<media.length; pos+=188) assert.equal(media[pos],0x47);
  }
  assert.equal((await readFile(new URL("xxf-test.mp4",dir))).toString("ascii",4,8), "ftyp");
});

test("VOD check rejects broken, duplicated or missing files and invalid timings", () => {
  for (const bad of [playlist.replace("#EXT-X-ENDLIST",""), playlist.replace("6.000000","NaN"),
    playlist.replace("segment-001.ts","segment-000.ts"), playlist.replace("segment-000.ts","../segment-000.ts"),
    playlist.replace("segment-002.ts",""), playlist.replace("#EXTINF:1.000000,","")]) {
    assert.throws(()=>inspectVod(bad,segments));
  }
  assert.throws(()=>inspectVod(playlist,segments.slice(0,2)));
  assert.throws(()=>inspectVod(playlist,[...segments,"segment-003.ts"]));
});

test("HLS diagnostics distinguish playlists, segments and key access", () => {
  assert.match(playbackError("manifestLoadError",404),/M3U8 playlist .*404.*relative path/);
  assert.match(playbackError("fragLoadError",404),/Media segment .*404/);
  assert.match(playbackError("keyLoadError",403),/Encryption key .*permissions/);
  assert.match(playbackError("levelLoadError"),/Variant playlist .*CORS/);
});

test("static export preserves native worker imports and isolates the WASM policy", async () => {
  for (const file of ["worker.js","const.js","errors.js"]) {
    assert.equal(await read("workers/ffmpeg/"+file),await readFile(new URL(file,import.meta.resolve("@ffmpeg/ffmpeg/worker")),"utf8"));
  }
  const nginx=await readFile(new URL("../deploy/nginx-xxf.conf",import.meta.url),"utf8");
  const rules=[...nginx.matchAll(/add_header Content-Security-Policy "([^"]+)"/g)].map(m=>m[1]);
  assert.doesNotMatch(rules[0],/unsafe-eval|jsdelivr/);
  assert.match(rules[1],/'wasm-unsafe-eval'/);
  assert.match(rules[1],/ffmpeg-core\.wasm/);
  assert.match(nginx,/video\/mp2t ts;/);
});

test("video pages, hosting and playback guides, and the 301 checker are linked", async () => {
  const converter=await read("tools/video-to-m3u8/index.html");
  const player=await read("tools/m3u8-player/index.html");
  const playback=await read("guides/understand-m3u8-hls-playback/index.html");
  const hosting=await read("guides/convert-mp4-to-m3u8-and-host-hls/index.html");
  const redirect=await read("tools/redirect-checker/index.html");
  assert.ok(converter.includes('href="/samples/hls/xxf-test.mp4"'));
  assert.match(player,/Load 13s HLS sample/);
  assert.ok(converter.includes('"dateModified":"2026-12-23"'));
  assert.ok(hosting.includes('"dateModified":"2026-12-20"'));
  assert.ok(player.includes('"dateModified":"2026-12-23"'));
  assert.ok(playback.includes('"dateModified":"2026-12-20"'));
  for (const page of [playback,hosting,player]) assert.ok(page.includes('href="/tools/redirect-checker/"'));
  for (const page of [redirect,converter,hosting,playback]) assert.ok(page.includes('href="/tools/m3u8-player/"'));
  assert.ok(playback.includes("https://xxf.app/samples/hls/playlist.m3u8"));
  assert.ok(hosting.includes("segment-002.ts"));
});

test("HLS sample links point only to fixed local examples", async () => {
  const { hlsSamples, sampleFromHash } = await import("../lib/hls-samples.ts");
  const guide = await read("guides/hls-test-streams/index.html");
  assert.equal(hlsSamples.length, 3);
  for (const sample of hlsSamples) {
    assert.equal(sampleFromHash("#sample-" + sample.id), sample);
    assert.ok(guide.includes("https://xxf.app" + sample.path));
    assert.ok(guide.includes('href="/tools/m3u8-player/#sample-' + sample.id + '"'));
    assert.match(await read(sample.path.slice(1)), /^#EXTM3U/);
  }
  for (const invalid of ["", "#sample-https://example.org/", "#sample-180p?track=1", "#sample-../", "#sample-toString"]) {
    assert.equal(sampleFromHash(invalid), undefined);
  }
  for (const path of ["index.html", "tools/m3u8-player/index.html", "tools/video-to-m3u8/index.html", "guides/understand-m3u8-hls-playback/index.html", "guides/convert-mp4-to-m3u8-and-host-hls/index.html"]) {
    assert.ok((await read(path)).includes('href="/guides/hls-test-streams/"'), path);
  }
});

test("adaptive variants have aligned manifests, real TS payloads and measured bandwidth", async () => {
  const master = await read("samples/hls/master.m3u8");
  const variants = [...master.matchAll(/#EXT-X-STREAM-INF:BANDWIDTH=(\d+),AVERAGE-BANDWIDTH=(\d+),RESOLUTION=([\dx]+),.*\n([^\n]+)/g)];
  assert.deepEqual(variants.map(v=>[v[3], v[4]]), [["320x180","playlist.m3u8"],["640x360","360p/playlist.m3u8"]]);
  for (const [,peak,average,,file] of variants) {
    const url = new URL("../out/samples/hls/" + file, import.meta.url);
    assert.equal(await readFile(url, "utf8"), playlist);
    const sizes = await Promise.all(segments.map(async name => {
      const bytes = await readFile(new URL(name, url));
      assert.equal(bytes.length % 188, 0);
      assert.equal(bytes[0], 0x47);
      return bytes.length;
    }));
    const [a,b,c] = sizes;
    assert.equal(+average, Math.round(8*(a+b+c)/13));
    // For a 6 s target the eligible contiguous windows span 3–9 seconds.
    assert.equal(+peak, Math.ceil(8*Math.max(a/6,b/6,(b+c)/7)));
  }
});

test("anonymous CORS is scoped to the HLS examples", async () => {
  const nginx = await readFile(new URL("../deploy/nginx-xxf.conf",import.meta.url), "utf8");
  const rule = nginx.match(/map \$uri \$xxf_sample_origin \{\s+default "";\s+~([^ ]+) "\*";/);
  const matcher = new RegExp(rule[1]);
  for (const url of ["/samples/hls/master.m3u8","/samples/hls/360p/playlist.m3u8","/samples/hls/segment-000.ts"]) assert.ok(matcher.test(url));
  for (const url of ["/", "/api/check-redirects","/c/media/segment-000.ts","/samples/hls/input.json", "/samples/hls/segment-000.ts/private"]) assert.ok(!matcher.test(url));
  assert.ok(nginx.includes("add_header Access-Control-Allow-Origin $xxf_sample_origin;"));
});
