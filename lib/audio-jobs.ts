import { scale } from "./video-jobs.ts";

export function mediaInputFormat(name:string) {
  const ext = name.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "webm": return "matroska";
    case "mp4": case "m4v": case "m4a": case "mov": return "mov";
    case "mp3": case "flac": case "wav": return ext;
    default: throw new Error("Unsupported media extension.");
  }
}

export const compressionRates = [32,48,64,80,96,112,128,160,192,224,256];
export function savings(before:number,after:number) {
  if (after>=before) return "No size reduction. Try a lower bitrate or keep the original.";
  return ((1-after/before)*100).toFixed(1)+"% smaller · "+(before-after).toLocaleString("en-US")+" bytes saved.";
}

export const soundSpecs = {
  "m4a-to-mp3": {accepts:".m4a", sample:["xxf-tone.m4a"], output:"MP3", features:["M4A voice memo conversion","96 to 320 kbps MP3","Mono or stereo"]},
  "flac-to-mp3": {accepts:".flac", sample:["xxf-tone.flac"], output:"MP3", features:["FLAC decoding","320 kbps MP3 option","Preview before saving"]},
  "mp3-compressor": {accepts:".mp3", sample:["xxf-tone.mp3"], output:"MP3", features:["MP3 size estimate","32 to 256 kbps","Actual bytes saved"]},
  "mp3-to-wav": {accepts:".mp3", sample:["xxf-tone.mp3"], output:"WAV", features:["16-bit PCM WAV","Sample rate selection","Mono or stereo"]},
  "wav-to-mp3": {accepts:".wav", sample:["xxf-short.wav"], output:"MP3", features:["MP3 bitrate selection","Mono or stereo","Audio preview"]},
  "audio-joiner": {accepts:".mp3,.wav,.m4a", sample:["xxf-tone.mp3","xxf-short.wav"], output:"MP3", features:["Reorder recordings","Optional gaps","MP3 or WAV output"]},
  "remove-audio-from-video": {accepts:".mp4,.m4v,.mov,.webm", sample:["xxf-pattern.mp4"], output:"MP4", features:["Remove every audio track","Copy compatible video","H.264 conversion"]},
};
export type SoundMode = keyof typeof soundSpecs;
export const soundModes = Object.keys(soundSpecs) as SoundMode[];
export function isSoundMode(mode:string):mode is SoundMode {
  return Object.hasOwn(soundSpecs,mode);
}
export const soundDefaults = {rate:44100, channels:2, gap:0, wav:false, copyVideo:true};
type Settings = typeof soundDefaults & {bitrate:number};

export function checkSounds(mode:SoundMode, files:Pick<File,"name"|"size">[]) {
  if (!files.length || files.length>(mode==="audio-joiner" ? 6 : 1)) throw new Error("Choose "+(mode==="audio-joiner"?"up to six files.":"a single file."));
  const formats=soundSpecs[mode].accepts.split(",");
  if (files.some(f=>!formats.some(ext=>f.name.toLowerCase().endsWith(ext)))) throw new Error("Choose files ending in "+formats.join(", ")+".");
  if (files.some(f=>!f.size) || files.reduce((n,f)=>n+f.size,0)>128*1024*1024) throw new Error("Choose nonempty files totaling up to 128 MiB.");
}
export function soundFormat(mode:SoundMode,o:Settings) {
  return mode==="audio-joiner" && o.wav ? "WAV" : soundSpecs[mode].output;
}

export function soundArgs(mode:SoundMode,names:string[],o:Settings) {
  const args=["-hide_banner","-xerror"];
  const strip=["-map_metadata","-1","-map_chapters","-1"];
  if (mode==="remove-audio-from-video") {
    const webm=/\.webm$/i.test(names[0]);
    const codec = !webm && o.copyVideo ? ["-c:v","copy"] :
      ["-vf",scale(1920),"-c:v","libx264","-crf","21","-threads","1","-preset","veryfast","-pix_fmt","yuv420p"];
    return [...args,"-f",webm?"matroska":"mov","-i","source0",...strip,"-map","0:V:0","-an","-sn","-dn",...codec,"-movflags","+faststart","result.mp4"];
  }
  if (mode==="audio-joiner" && (names.length<2 || names.length>6)) throw new Error("Add two to six audio files.");
  if (![0,0.5,1,2].includes(o.gap) || ![44100,48000,16000].includes(o.rate) || ![1,2].includes(o.channels)) throw new Error("Choose supported audio settings.");
  if (mode==="mp3-compressor" && !compressionRates.includes(o.bitrate)) throw new Error("Choose a supported compression bitrate.");
  const wav = soundFormat(mode,o)==="WAV";
  const rate=wav ? o.rate : 44100;
  const layout=o.channels===1?"mono":"stereo";
  names.forEach((name,i)=>args.push("-f",mediaInputFormat(name),"-i","source"+i));
  if (mode==="audio-joiner") {
    const graph=names.map((_,i)=>{
      const pad = i < names.length-1 && o.gap ? ",apad=pad_len="+Math.round(o.gap*rate) : "";
      return "["+i+":a:0]aresample="+rate+",aformat=sample_fmts=fltp:channel_layouts="+layout+pad+",asetpts=N/SR/TB[a"+i+"]";
    });
    graph.push(names.map((_,i)=>"[a"+i+"]").join("")+"concat=n="+names.length+":v=0:a=1[joined]");
    args.push("-filter_complex",graph.join(";"),"-map","[joined]");
  } else args.push("-map","0:a:0");
  args.push(...strip,"-vn","-ac",String(o.channels),"-ar",String(rate),"-fs","134217728");
  return wav ? [...args,"-c:a","pcm_s16le","result.wav"] : [...args,"-c:a","libmp3lame","-b:a",o.bitrate+"k","result.mp3"];
}
