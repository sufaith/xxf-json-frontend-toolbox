import test from "node:test";
import assert from "node:assert/strict";
import { soundArgs, soundDefaults, savings, checkSounds } from "../lib/audio-jobs.ts";
import { passageAt, timeLabel, transcriptText, speechArgs } from "../lib/transcript.ts";

const value=(args,flag)=>args[args.indexOf(flag)+1];

test("M4A and FLAC select the right demuxer with MP3 audio only",()=>{
  for (const [mode,name,format,bitrate] of [["m4a-to-mp3","voice.M4A","mov",128],["flac-to-mp3","song.Flac","flac",320]]) {
    checkSounds(mode,[{name,size:5000}]);
    const args=soundArgs(mode,[name],{...soundDefaults,bitrate});
    assert.equal(value(args,"-f"),format);
    assert.equal(value(args,"-b:a"),bitrate+"k");
    assert.equal(value(args,"-c:a"),"libmp3lame");
    assert.ok(args.includes("-vn"));
    assert.equal(args.at(-1),"result.mp3");
    assert.throws(()=>checkSounds(mode,[{name:"image.png",size:10}]));
  }
});

test("compression compares actual sizes and handles expansion",()=>{
  assert.match(savings(81230,40586),/50.0% smaller · 40,644 bytes saved/);
  assert.match(savings(200,300),/No size reduction/);
  assert.match(savings(200,200),/No size reduction/);
  const encode=bitrate=>soundArgs("mp3-compressor",["in.mp3"],{...soundDefaults,bitrate});
  assert.equal(value(encode(32),"-b:a"),"32k");
  assert.throws(()=>encode(61));
});

test("speech extraction supports the advertised audio and video formats",()=>{
  for(const [ext,f] of Object.entries({mp3:"mp3",wav:"wav",flac:"flac",m4a:"mov",mp4:"mov",m4v:"mov",mov:"mov",webm:"matroska"})){
    const args=speechArgs("sample."+ext,{start:195,length:60});
    assert.equal(value(args,"-f"),f);
    assert.equal(value(args,"-ss"),"195");
    assert.equal(value(args,"-t"),"60");
    assert.equal(value(args,"-map"),"0:a:0");
    assert.equal(value(args,"-ar"),"16000");
  }
  assert.throws(()=>speechArgs("recording.txt"));
  assert.equal(value(speechArgs("video.mov"),"-t"),"301");
});

test("passages start in the recording and span at most five minutes",()=>{
  assert.deepEqual(passageAt("0.5","300",3),{start:0.5,length:300});
  for(const [s,l] of [["0","301"],["","1"],["-1","2"],["3","5"],["0","0"],["NaN","5"]]) {
    assert.throws(()=>passageAt(s,l,3));
  }
});

test("transcripts keep edited Unicode, skip blank lines and use original times",()=>{
  const lines=[{start:"195.42",text:"  你好 & <Hi> "},{start:"202",text:"  "},{start:"3661",text:"End."}];
  assert.equal(transcriptText(lines,false),"你好 & <Hi>\nEnd.");
  assert.equal(transcriptText(lines,true),"[00:03:15] 你好 & <Hi>\n[01:01:01] End.");
  assert.equal(timeLabel(59.999),"00:00:59");
});
