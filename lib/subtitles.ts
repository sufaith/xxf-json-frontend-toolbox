export type Cue = { start: string; end: string; text: string };
type Segment = {timestamp:[number|null,number|null];text:string};
export type CaptionFormat = "srt" | "vtt" | "txt";

export function makeCues(chunks:Segment[], seconds:number) {
  const cues:Cue[] = [];
  let previous = 0;
  for (const [i,chunk] of chunks.entries()) {
    const text = chunk.text.trim();
    if (!text) continue;
    const start = Math.max(previous,chunk.timestamp[0] ?? previous);
    const end = Math.min(seconds,chunk.timestamp[1] ?? chunks[i+1]?.timestamp[0] ?? seconds);
    if (!Number.isFinite(start+end) || end-start < 0.001) continue;
    cues.push({start:String(+start.toFixed(3)),end:String(+end.toFixed(3)),text});
    previous = end;
  }
  return cues;
}

export function captionError(cues:Cue[], duration?:number) {
  let last = 0;
  for (const [i,c] of cues.entries()) {
    const start = Math.round(Number(c.start)*1000), end = Math.round(Number(c.end)*1000);
    const prefix = "Caption "+(i+1)+" needs ";
    if (!c.start.trim() || !c.end.trim() || !Number.isFinite(start+end) || start < 0 || end <= start)
      return prefix+"a valid start and a later end.";
    if (start < last) return prefix+"a start at or after the previous end.";
    if (duration && end > Math.round(duration*1000)) return prefix+"an end within the recording.";
    if (!c.text.trim()) return prefix+"text.";
    last = end;
  }
  return "";
}

function clock(seconds:string, separator:string) {
  const ms = Math.round(Number(seconds)*1000);
  return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60]
    .map(n=>String(n).padStart(2,"0")).join(":")+separator+String(ms%1000).padStart(3,"0");
}

export function serializeCues(cues:Cue[], format:CaptionFormat) {
  const problem = captionError(cues);
  if (problem) throw new Error(problem);
  if (format==="txt") return cues.map(c=>c.text.trim()).join("\n")+"\n";
  const srt = format==="srt", sep = srt ? "," : ".";
  return (srt ? "" : "WEBVTT\n\n")+cues.map((c,i)=>{
    const line = c.text.trim().replace(/\r\n?/g,"\n").replace(/\n\s*\n/g,"\n")
      .replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
    return (srt ? (i+1)+"\n" : "")+clock(c.start,sep)+" --> "+clock(c.end,sep)+"\n"+line;
  }).join("\n\n")+"\n";
}
