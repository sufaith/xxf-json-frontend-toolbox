import { speechArgs, type Passage } from "./transcript";
import { withMediaEngine } from "./encode-video";
import { makeCues, type Cue } from "./subtitles";

export async function transcribe(file: File, language: string, signal: AbortSignal, notify:(text:string)=>void, passage?:Passage) {
  notify("Loading FFmpeg from jsDelivr…");
  const pcm = await withMediaEngine(signal, async engine=>{
    notify("Extracting speech locally…");
    const bytes = new Uint8Array(await file.arrayBuffer());
    signal.throwIfAborted();
    await engine.writeFile("recording",bytes);
    const code = await engine.exec(speechArgs(file.name,passage),120000);

    if (code!==0) throw new Error("No readable audio track. Choose a recording with speech.");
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
      else {
        const offset = passage?.start ?? 0;
        finish(undefined,makeCues(data.chunks,seconds).map(c=>({
          ...c,start:String(+c.start+offset),end:String(+c.end+offset),
        })));
      }
    };
    worker.postMessage({audio,language},[audio.buffer]);
  });
}
