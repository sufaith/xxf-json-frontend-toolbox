import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { clipArgs, clipDefaults, clipModes, clipSpecs, mergeArgs, range, trackInfo, validateClips } from "../lib/clip-jobs.ts";
import { clipGuides } from "../lib/clip-guides.ts";
import { tools } from "../lib/tools.ts";
import { searchTools } from "../lib/tool-search.ts";

const value = (a,key) => a[a.indexOf(key)+1];
const cut = {...clipDefaults, start:"1", end:"4"};
const page = p => readFile(new URL("../out/"+p,import.meta.url),"utf8");

test("inputs are bounded by count, extension and total size",()=>{
  const file = {name:"Scene.MP4", size:1024};
  validateClips("merge-videos",Array(6).fill(file));
  assert.throws(()=>validateClips("merge-videos",Array(7).fill(file)),/six/);
  assert.throws(()=>validateClips("merge-videos",[file,{...file,size:128*1024*1024}]),/128/);
  assert.throws(()=>validateClips("mp3-cutter",[file]),/mp3/);
  assert.throws(()=>validateClips("video-cutter",[file,file]),/single/);
  assert.throws(()=>validateClips("gif-to-mp4",[{name:"a.gif",size:0}]),/nonempty/);
});

test("start and end mark an interval on the original timeline",()=>{
  assert.deepEqual(range(cut,5),{start:1,end:4,length:3});
  assert.equal(range({...cut,end:""},5).length,4);
  assert.equal(range({...cut,start:"1.1",end:"1.2"},5).length,0.1);
  for(const patch of [{start:"-1"},{start:"4"},{end:"5.5"},{end:"NaN"},{start:"3.95"}])
    assert.throws(()=>range({...cut,...patch},5));
  const a = clipArgs("video-cutter",{...cut,rotation:"right",mute:true},"video.webm",5);
  assert.equal(value(a,"-ss"),"1");
  assert.equal(value(a,"-t"),"3");
  assert.equal(value(a,"-f"),"matroska");
  assert.match(value(a,"-vf"),/^transpose=clock,/);
  assert.ok(a.includes("-an") && !a.includes("aac"));
});

test("MP3 fades stay within the selected time",()=>{
  const a=clipArgs("mp3-cutter",{...cut,fade:0.25},"test.mp3",5);
  assert.match(value(a,"-af"),/afade=t=in:d=0.25,afade=t=out:st=2.7500:d=0.25/);
  assert.equal(a.at(-1),"result.mp3");
  assert.throws(()=>clipArgs("mp3-cutter",{...cut,end:"1.4",fade:0.25},"test.mp3",5),/fade/);
});

test("GIF repeat count includes the initial play, WebM audio is optional",()=>{
  for (const n of [1,2,3,5]) {
    const a=clipArgs("gif-to-mp4",{...clipDefaults,repeats:n},"a.gif");
    assert.equal(value(a,"-stream_loop"),String(n-1));
    assert.equal(value(a,"-ignore_loop"),"1");
    assert.ok(a.includes("-an"));
  }
  assert.throws(()=>clipArgs("gif-to-mp4",{...clipDefaults,repeats:0},"a.gif"));
  const webm=clipArgs("webm-to-mp4",clipDefaults,"a.webm");
  assert.ok(webm.includes("0:a:0?") && webm.includes("libx264") && webm.includes("aac"));
});

test("FFmpeg wasm can return -1 for a valid report, but broken or missing tracks fail",()=>{
  const report = JSON.stringify({streams:[{codec_type:"video",duration:"2"},{codec_type:"audio"}],format:{duration:"3"}});
  for(const code of [-1,0]) assert.deepEqual(trackInfo(code,report,0),{seconds:2,audio:true});
  assert.throws(()=>trackInfo(1,report,0));
  for(const text of ["", "null", "{}", '{"streams":[{"codec_type":"audio"}]}','{"streams":[{"codec_type":"video"}]}'])
    assert.throws(()=>trackInfo(-1,text,1),/clip 2/);
  assert.equal(trackInfo(0,'{"streams":[{"codec_type":"video"}],"format":{"duration":"7"}}',0).seconds,7);
});

test("merge keeps silent time before a voiced clip and supports video-only output",()=>{
  const files=["portrait.mp4","wide.webm"];
  const info=[{seconds:2,audio:false},{seconds:5,audio:true}];
  const a=mergeArgs(files,info,clipDefaults);
  const graph=value(a,"-filter_complex");
  assert.match(graph,/anullsrc=.*atrim=duration=2.00000/);
  assert.match(graph,/\[v0\]\[a0\]\[v1\]\[a1\]concat=n=2:v=1:a=1/);
  assert.match(graph,/pad=854:480/);
  assert.ok(a.includes("matroska"));
  const muted=mergeArgs(files,info,{...clipDefaults,mute:true});
  assert.doesNotMatch(value(muted,"-filter_complex"),/anullsrc|aresample/);
  assert.ok(muted.includes("-an"));
  assert.throws(()=>mergeArgs(["a.mp4"],[info[0]],clipDefaults),/two/);
});

test("new tools have relevant search terms, samples, home links and a two-way guide link",async()=>{
  const home = await page("index.html"), map = await page("sitemap.xml");
  const terms = {
    "gif-to-mp4":["gif to video","动图转视频"], "video-cutter":["video trimmer","视频剪辑"],
    "mp3-cutter":["mp3 trimmer","音频剪辑"], "webm-to-mp4":["webm to mp4","录屏转换"],
    "merge-videos":["combine videos","合并视频"],
  };
  for (const mode of clipModes) {
    for (const term of terms[mode]) assert.ok(searchTools(tools,term).some(t=>t.slug===mode),term);
    const slug=clipGuides.find(g=>g.relatedTools[0]===mode).slug;
    const tool="tools/"+mode+"/", guide="guides/"+slug+"/";
    for (const url of [tool,guide]) {
      assert.ok(home.includes('href="/'+url+'"'),url);
      assert.ok(map.includes("<loc>https://xxf.app/"+url+"</loc>"),url);
    }
    assert.ok((await page(tool+"index.html")).includes('href="/'+guide+'"'));
    assert.ok((await page(guide+"index.html")).includes('href="/'+tool+'"'));
    for(const sample of clipSpecs[mode].sample) assert.ok((await readFile(new URL("../out/samples/"+sample,import.meta.url))).length>1000);
  }
});
