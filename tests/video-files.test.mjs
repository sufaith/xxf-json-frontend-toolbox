import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { checkVideo, initial, jobArgs, videoModes } from "../lib/video-jobs.ts";
import { videoGuides } from "../lib/video-guides.ts";
import { tools } from "../lib/tools.ts";
import { searchTools } from "../lib/tool-search.ts";

const args = (mode, overrides = {}, seconds = 60) => jobArgs(mode, {...initial(mode), ...overrides}, seconds);
const value = (list, flag) => list.includes(flag) ? list[list.indexOf(flag)+1] : undefined;
const html = path => readFile(new URL("../out/" + path + "index.html", import.meta.url), "utf8");

test("local video tools accept only supported nonempty files within the memory limit", () => {
  const max = 128 * 1024 * 1024;
  for (const mode of videoModes) {
    checkVideo({name:"Camera.MOV",size:max},mode);
    assert.throws(() => checkVideo({name:"x.mov",size:max+1},mode),/128 MiB/);
    assert.throws(() => checkVideo({name:"x.mov",size:0},mode),/nonempty/);
    assert.throws(() => checkVideo({name:"x.mov.txt",size:22},mode),/Choose/);
  }
  assert.throws(() => checkVideo({name:"video.mp4",size:12},"mov-to-mp4"),/mov/);
});

test("MP3 exports trim the first audio track and exclude video", () => {
  const a = args("mp4-to-mp3",{start:"75",duration:"27",bitrate:128},140);
  assert.equal(value(a,"-ss"),"75");
  assert.equal(value(a,"-t"),"27");
  assert.equal(value(a,"-map"),"0:a:0");
  assert.ok(a.includes("-vn"));
  assert.equal(value(a,"-b:a"),"128k");
  assert.equal(a.at(-1),"result.mp3");
  assert.ok(!args("mp4-to-mp3").includes("-t"));
  assert.throws(() => args("mp4-to-mp3",{start:"60"}),/start/);
  assert.throws(() => args("mp4-to-mp3",{duration:"-1"}),/length/);
});

test("GIF limits apply before the palette filter buffers frames", () => {
  const a = args("video-to-gif",{duration:"10",pixels:320,fps:8});
  assert.equal(value(a,"-t"),"10");
  assert.ok(a.indexOf("-t") < a.indexOf("-i"));
  assert.match(value(a,"-vf"),/^fps=8,scale=.*320.*palettegen.*paletteuse/);
  assert.equal(value(a,"-loop"),"0");
  assert.ok(a.includes("-an"));
  for (const duration of ["","0","10.01","Infinity"]) assert.throws(() => args("video-to-gif",{duration}),/duration/);
});

test("a one minute 9 MB budget matches the guide and makes room for sound", () => {
  const target = "9";
  const a = args("video-compressor",{target});
  assert.equal(value(a,"-b:v"),"1032k");
  assert.ok(!a.includes("-crf"));
  const muted = args("video-compressor",{target,mute:true});
  assert.equal(value(muted,"-b:v"),"1128k");
  assert.ok(muted.includes("-an") && !muted.includes("-c:a"));
  assert.equal(value(args("video-compressor"),"-crf"),"28");
  assert.throws(() => args("video-compressor",{target},0),/duration/);
  assert.throws(() => args("video-compressor",{target:"0.1"}),/larger/);
});

test("MOV fast mode copies unfiltered tracks while compatible mode encodes H.264", () => {
  const fast = args("mov-to-mp4",{copy:true});
  assert.equal(value(fast,"-c"),"copy");
  assert.ok(!fast.includes("-vf"));
  const compatible = args("mov-to-mp4");
  assert.equal(value(compatible,"-c:v"),"libx264");
  assert.equal(value(compatible,"-c:a"),"aac");
  assert.ok(compatible.includes("0:a:0?"));
  assert.equal(value(compatible,"-movflags"),"+faststart");
});

test("video search, home, sitemap and guide links cover both directions", async () => {
  const home = await html("");
  const sitemap = await readFile(new URL("../out/sitemap.xml",import.meta.url),"utf8");
  const phrases = [["extract audio from video","提取音频"],["mp4 to gif","视频转动图"],["reduce video file size","视频压缩"],["quicktime to mp4","MOV转MP4"]];
  for (const [i,slug] of videoModes.entries()) {
    for (const phrase of phrases[i]) assert.ok(searchTools(tools,phrase,"Video").some(t=>t.slug===slug),phrase);
    const guide = videoGuides.find(g=>g.relatedTools[0]===slug);
    const t = "tools/"+slug+"/", g = "guides/"+guide.slug+"/";
    for (const path of [t,g]) {
      assert.ok(home.includes('href="/'+path+'"'),path);
      assert.ok(sitemap.includes("<loc>https://xxf.app/"+path+"</loc>"),path);
    }
    assert.ok((await html(t)).includes('href="/'+g+'"'),g);
    assert.ok((await html(g)).includes('href="/'+t+'"'),t);
  }
});
