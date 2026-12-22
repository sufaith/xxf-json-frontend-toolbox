import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { joinSegments, localClip, parsePlaylist, playlistUrl, segmentGap, remotePlaylist, maxMediaBytes } from "../lib/hls-export.ts";
import { tools } from "../lib/tools.ts";
import { searchTools } from "../lib/tool-search.ts";

const base = "https://xxf.app/samples/hls/";
const sample = name => readFile(new URL("../public/samples/hls/" + name, import.meta.url));
const playlist = (await sample("playlist.m3u8")).toString();
const signal = new AbortController().signal;
const names = ["segment-000.ts","segment-001.ts","segment-002.ts"];
const files = await Promise.all(names.map(async name => new File([await sample(name)], name)));

test("adaptive HLS resolves each rendition against its own playlist", async () => {
  const { variants } = parsePlaylist((await sample("master.m3u8")).toString(), base + "master.m3u8");
  assert.deepEqual(variants.map(v => v.url), [base + "playlist.m3u8", base + "360p/playlist.m3u8"]);
  const clip = parsePlaylist(playlist,variants[1].url);
  assert.equal(clip.seconds,13);
  assert.deepEqual(clip.parts,names.map(name => base + "360p/" + name));
});

test("reject incomplete, encrypted, live and unsupported HLS and cross-origin references", () => {
  for (const tag of ["#EXT-X-KEY:METHOD=AES-128", "#EXT-X-MAP:URI=init.mp4", "#EXT-X-DISCONTINUITY", "#EXT-X-GAP", "#EXT-X-BYTERANGE:188", "#EXT-X-MEDIA:TYPE=AUDIO"]) {
    assert.throws(() => parsePlaylist(playlist.replace("#EXTM3U", "#EXTM3U\n" + tag),base));
  }
  assert.throws(() => parsePlaylist(playlist.replace("#EXT-X-ENDLIST","")), /ENDLIST/);
  assert.throws(() => parsePlaylist(playlist.replace("segment-001.ts","")), /Incomplete/);
  assert.throws(() => parsePlaylist(playlist.replace("segment-001.ts","//example.org/b.ts"),base), /origin/);
  for (const url of ["file:///private","http://example.org","https://a:b@example.org","javascript:alert()"]) assert.throws(() => playlistUrl(url));
});

test("local playlists preserve order, reject missing segments and never fetch links", async () => {
  const list = new File([playlist],"playlist.m3u8");
  const clip = await localClip([list,...files.toReversed()]);
  assert.deepEqual(clip.parts.map(p => p.name),names);
  const progress = [];
  const bytes = await joinSegments(clip, signal, n => progress.push(n));
  assert.deepEqual(progress,[1,2,3]);
  assert.deepEqual(Buffer.from(bytes), Buffer.concat(await Promise.all(names.map(sample))));
  await assert.rejects(localClip([list, files[0]]),/segment-001/);
  await assert.rejects(localClip([new File([playlist.replace(names[0],base+names[0])],"test.m3u8"),...files]),/Missing/);
  await assert.rejects(localClip([{name:"huge.ts",size:maxMediaBytes+1}]),/128 MiB/);
  await assert.rejects(joinSegments({parts:[new File(["<html>"],"p.ts")]},signal,()=>{}),/Segment 1/);
  await assert.rejects(joinSegments(clip,AbortSignal.abort(),()=>{}),/abort/i);
});

test("TS order and gap hints distinguish consecutive sequences from unrelated names", async () => {
  const {parts} = await localClip(["p10.ts","p8.ts","p9.ts"].map(n=>new File([],n)));
  assert.deepEqual(parts.map(f=>f.name),["p8.ts","p9.ts","p10.ts"]);
  assert.equal(segmentGap(parts),undefined);
  assert.match(segmentGap([parts[0],parts[2]]),/8 to 10/);
  assert.equal(segmentGap([{name:"a1.ts"},{name:"b4.ts"}]),undefined);
});

test("remote reading omits credentials, refuses redirects and caps streamed manifests", async t => {
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.equal(opts.credentials,"omit");
    assert.equal(opts.referrerPolicy,"no-referrer");
    assert.equal(opts.redirect,"error");
    return new Response("a".repeat(512*1024+1));
  });
  await assert.rejects(remotePlaylist(base+"list.m3u8",signal),/512 KiB/);
});

test("the home page, guides and search surface both export tools", async () => {
  const html = path => readFile(new URL("../out/" + path + "index.html", import.meta.url),"utf8");
  const home = await html("");
  for (const [slug,guide,query] of [["ts-to-mp4","merge-ts-files-to-mp4","merge ts files"],["m3u8-to-mp4","convert-m3u8-to-mp4","hls to mp4 converter"]]) {
    assert.ok(home.includes('href="/tools/'+slug+'/"'));
    assert.ok(home.includes('href="/guides/'+guide+'/"'));
    assert.ok((await html("guides/"+guide+"/")).includes('href="/tools/'+slug+'/"'));
    assert.ok((await html("tools/"+slug+"/")).includes('href="/guides/'+guide+'/"'));
    assert.ok(searchTools(tools,query).some(t=>t.slug===slug));
  }
});
