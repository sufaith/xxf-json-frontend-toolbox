import { withMediaEngine, readExport } from "./encode-video";
import { checkSounds, soundArgs, soundFormat, type SoundMode } from "./audio-jobs";

export async function renderSounds(mode:SoundMode, files:File[], options:Parameters<typeof soundArgs>[2], signal:AbortSignal, notify:(text:string)=>void) {
  checkSounds(mode,files);
  const args=soundArgs(mode,files.map(f=>f.name),options);
  const format=soundFormat(mode,options);
  notify("Loading FFmpeg from jsDelivr…");
  return withMediaEngine(signal,async engine=>{
    for (const [i,f] of files.entries()) {
      signal.throwIfAborted();
      const bytes=new Uint8Array(await f.arrayBuffer());
      signal.throwIfAborted();
      await engine.writeFile("source"+i,bytes);
    }
    notify("Creating "+format+" on this device…");
    const code=await engine.exec(args,300000);
    signal.throwIfAborted();
    if (code!==0) throw new Error(args.includes("copy") ? "Cannot copy this video. Choose H.264 instead." : "Could not finish this export. Check the input tracks and try a shorter file.");
    const mime = format==="MP4"?"video/mp4":format==="MP3"?"audio/mpeg":"audio/wav";
    const blob=await readExport(engine,format.toLowerCase(),mime);
    if(format!=="MP4" && blob.size>=128*1024*1024-65536) throw new Error("Output is too large. Shorten the recording or use mono audio.");
    return blob;
  });
}
