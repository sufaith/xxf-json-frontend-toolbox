import { mediaInputFormat } from "./audio-jobs.ts";
import type { Cue } from "./subtitles";

export const transcriptSpecs = {
  "audio-to-text": {accepts:".mp3,.wav,.m4a,.flac",sample:"xxf-speech.m4a",kind:"audio"},
  "video-to-text": {accepts:".mp4,.mov,.m4v,.webm",sample:"xxf-speech.mp4",kind:"video"},
} as const;
export type TranscriptMode = keyof typeof transcriptSpecs;
export const transcriptModes = Object.keys(transcriptSpecs) as TranscriptMode[];
export type Passage = {start:number; length:number};

export function passageAt(start:string,length:string,duration?:number):Passage {
  if (!start.trim() || !Number.isFinite(+start) || +start<0 || (duration!==undefined && +start>=duration))
    throw new Error("Enter a start time within this recording.");
  if (!Number.isFinite(+length) || +length<1 || +length>300)
    throw new Error("Choose 1 to 300 seconds per pass.");
  return {start:+start,length:+length};
}

export function speechArgs(name:string, passage?:Passage) {
  return ["-hide_banner","-f",mediaInputFormat(name),"-i","recording",
    ...(passage ? ["-ss",String(passage.start)] : []),"-map","0:a:0","-vn","-ac","1","-ar","16000",
    "-t",String(passage?.length ?? 301),"-f","f32le","audio.raw"];
}

export function timeLabel(seconds:number) {
  const n=Math.floor(seconds);
  return [Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(x=>String(x).padStart(2,"0")).join(":");
}

export function transcriptText(lines:Cue[],timed:boolean) {
  return lines.filter(line=>line.text.trim()).map(line=>
    (timed ? "["+timeLabel(+line.start)+"] " : "")+line.text.trim()
  ).join("\n");
}
