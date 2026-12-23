import { withMediaEngine } from "./encode-video";
import { makeCues, type Cue } from "./subtitles";

export async function transcribe(file: File, language: string, signal: AbortSignal, notify:(text:string)=>void) {
  notify("Loading FFmpeg from jsDelivr…");
  const pcm = await withMediaEngine(signal, async engine=>{
    notify("Extracting speech locally…");
    const bytes = new Uint8Array(await file.arrayBuffer());
    signal.throwIfAborted();
    await engine.writeFile("recording",bytes);
    const code = await engine.exec(["-hide_banner","-f",/\.webm$/i.test(file.name) ? "matroska":"mov",
      "-i","recording","-map","0:a:0","-vn","-ac","1","-ar","16000","-t","301","-f","f32le","audio.raw"],120000);
    if (code!==0) throw new Error("No readable audio track. Choose a video with speech or enter captions manually.");
    const raw = await engine.readFile("audio.raw");
    if (typeof raw==="string" || raw.length<6400) throw new Error("Audio is too short for recognition.");
    if (raw.length>16000*4*300.1) throw new Error("Trim the recording to five minutes or less first.");
    return new Blob([new Uint8Array(raw)]);
  });
  const audio = new Float32Array(await pcm.arrayBuffer());
  signal.throwIfAborted();
  if (!audio.some(s=>Math.abs(s)>0.001)) throw new Error("The audio appears silent. Check the first audio track.");
  const seconds = audio.length / 16000;
  notify("Loading Whisper Tiny. The first run may take a few minutes…");
  return new Promise<Cue[]>((resolve,reject)=>{
    const worker = new Worker("/workers/subtitles.js",{type:"module"});
    const abort = ()=>finish(new Error("Cancelled."));
    const timer = setTimeout(()=>finish(new Error("Recognition timed out. Try a shorter video or enter captions manually.")),600000);
    function finish(error?:Error, cues?:Cue[]) {
      clearTimeout(timer);
      signal.removeEventListener("abort",abort);
      worker.terminate();
      if (error) reject(error);
      else if (!cues?.length) reject(new Error("No speech detected. Select the spoken language or add captions below."));
      else resolve(cues);
    }
    signal.addEventListener("abort",abort,{once:true});
    worker.onerror = ()=>finish(new Error("Speech engine unavailable. Retry or enter captions manually."));
    worker.onmessage = ({data})=>{
      if (data.error) finish(new Error(data.error));
      else if (data.status) notify(data.status);
      else finish(undefined,makeCues(data.chunks,seconds));
    };
    worker.postMessage({audio,language},[audio.buffer]);
  });
}
