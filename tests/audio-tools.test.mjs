import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { soundArgs,soundDefaults,soundSpecs,checkSounds } from "../lib/audio-jobs.ts";
import { makeCues,captionError,serializeCues } from "../lib/subtitles.ts";
import { audioGuides } from "../lib/audio-guides.ts";
import { audioTools } from "../lib/audio-tools.ts";
import { searchTools } from "../lib/tool-search.ts";

const o={...soundDefaults,bitrate:128};
const value=(a,k)=>a[a.indexOf(k)+1];
const read=path=>readFile(new URL("../out/"+path,import.meta.url),"utf8");

test("MP3 to WAV sets PCM depth, rate and channel count",()=>{
  const a=soundArgs("mp3-to-wav",["voice.mp3"],{...o,rate:16000,channels:1});
  assert.equal(value(a,"-c:a"),"pcm_s16le");
  assert.equal(value(a,"-ac"),"1");
  assert.equal(value(a,"-ar"),"16000");
  assert.equal(a.at(-1),"result.wav");
  assert.ok(!a.includes("libmp3lame"));
});
test("WAV to MP3 selects the requested bitrate and limits output bytes",()=>{
  const a=soundArgs("wav-to-mp3",["speech.WAV"],o);
  assert.equal(value(a,"-b:a"),"128k");
  assert.equal(value(a,"-f"),"wav");
  assert.equal(value(a,"-fs"),String(128*1024*1024));
  assert.equal(a.at(-1),"result.mp3");
});
test("audio joins pad only internal boundaries and normalize input streams",()=>{
  const files=["intro.mp3","voice.wav","end.m4a"];
  const a=soundArgs("audio-joiner",files,{...o,wav:true,gap:0.5});
  const graph=value(a,"-filter_complex");
  assert.equal(graph.match(/apad=pad_len=22050/g).length,2);
  assert.match(graph,/\[a0\]\[a1\]\[a2\]concat=n=3:v=0:a=1/);
  assert.equal(a.at(-1),"result.wav");
  const b=soundArgs("audio-joiner",files,o);
  assert.doesNotMatch(value(b,"-filter_complex"),/apad/);
  assert.equal(b.at(-1),"result.mp3");
  assert.throws(()=>soundArgs("audio-joiner",["a.mp3"],o),/two/);
});
test("input constraints reject oversized, empty or mistyped files",()=>{
  const a={name:"A.MP3",size:10};
  checkSounds("mp3-to-wav",[a]);
  assert.throws(()=>checkSounds("audio-joiner",Array(7).fill(a)));
  assert.throws(()=>checkSounds("audio-joiner",[a,{...a,size:128*1024*1024}]));
  assert.throws(()=>checkSounds("wav-to-mp3",[a]));
  assert.throws(()=>checkSounds("mp3-to-wav",[{...a,size:0}]));
});
test("video muting maps only the first video, WebM always re-encodes",()=>{
  for (const n of ["test.mp4","phone.mov","clip.webm"]) {
    const a=soundArgs("remove-audio-from-video",[n],o);
    assert.equal(value(a,"-map"),"0:V:0");
    assert.equal(a.filter(v=>v==="-map").length,1);
    assert.ok(a.includes("-an") && a.includes("-sn") && a.includes("-dn"));
    assert.equal(value(a,"-c:v"),n.endsWith(".webm")?"libx264":"copy");
  }
});
test("Whisper segments clamp to the source duration and skip empty text",()=>{
  const a=makeCues([{timestamp:[0,1.2],text:" Hello"},{timestamp:[1.1,null],text:"世界 "},{timestamp:[3,9],text:" "}],2);
  assert.deepEqual(a,[{start:"0",end:"1.2",text:"Hello"},{start:"1.2",end:"2",text:"世界"}]);
  assert.equal(captionError(a,2),"");
  assert.match(captionError(a,1.7),/within/);
  assert.match(captionError([a[0],{...a[1],start:"1"}]),/previous/);
  for(const end of ["0","-1","","NaN","0.0001"])assert.ok(captionError([{...a[0],end}]));
});
test("SRT, WebVTT and text use independent wrappers and consistent timestamps",()=>{
  const a=[{start:"59.9999",end:"61.55",text:"Hello & <world>\n\n你好"}];
  assert.equal(serializeCues(a,"srt"),"1\n00:01:00,000 --> 00:01:01,550\nHello &amp; &lt;world&gt;\n你好\n");
  assert.match(serializeCues(a,"vtt"),/^WEBVTT\n\n00:01:00\.000 --> 00:01:01\.550/);
  assert.equal(serializeCues(a,"txt"),a[0].text+"\n");
  assert.throws(()=>serializeCues([{...a[0],text:"  "}],"srt"));
});
test("media tools and guides are discoverable through search, home and sitemap",async()=>{
  const terms={"video-to-text":"视频转文字","audio-to-text":"音频转文字","m4a-to-mp3":"M4A转MP3","flac-to-mp3":"FLAC转MP3","mp3-compressor":"MP3压缩","mp3-to-wav":"MP3转WAV","wav-to-mp3":"WAV转MP3","audio-joiner":"音频合并","remove-audio-from-video":"视频去声音","video-to-subtitles":"视频转字幕"};
  const home=await read("index.html"), sitemap=await read("sitemap.xml");
  for (const tool of audioTools) {
    const {slug}=tool;
    for(const q of [terms[slug],tool.keywords[0]])assert.ok(searchTools(audioTools,q).some(x=>x.slug===slug),q);
    const g=audioGuides.find(x=>x.relatedTools[0]===slug);
    const t="tools/"+slug+"/", u="guides/"+g.slug+"/";
    for(const p of [t,u]){
      assert.ok(home.includes('href="/'+p+'"'),p);
      assert.ok(sitemap.includes("<loc>https://xxf.app/"+p+"</loc>"));
    }
    assert.ok((await read(t+"index.html")).includes('href="/'+u+'"'));
    assert.ok((await read(u+"index.html")).includes('href="/'+t+'"'));
    for(const f of soundSpecs[slug]?.sample??[slug==="audio-to-text"?"xxf-speech.m4a":"xxf-speech.mp4"])assert.ok((await readFile(new URL("../out/samples/"+f,import.meta.url))).length>100);
  }
});
test("speech recognition loads only on request under a separate worker policy",async()=>{
  const worker=await read("workers/subtitles.js");
  const conf=await readFile(new URL("../deploy/nginx-xxf.conf",import.meta.url),"utf8");
  const policy=conf.split("location = /workers/subtitles.js")[1].split("location /samples")[0];
  assert.match(policy,/wasm-unsafe-eval/);
  assert.match(policy,/huggingface\.co/);
  assert.ok(policy.includes(worker.match(/https:\/\/cdn\.jsdelivr\.net[^"]+dist\//)[0]));
  assert.doesNotMatch(await read("tools/video-to-subtitles/index.html"),/<script[^>]+src="https:\/\/cdn\.jsdelivr\.net/);
});
