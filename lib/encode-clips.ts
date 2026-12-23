import { clipArgs, mergeArgs, trackInfo, validateClips, type ClipMode, type ClipOptions, type MediaInfo } from "./clip-jobs";
import { readExport, withMediaEngine } from "./encode-video";

export function renderClips(mode: ClipMode, files: File[], options: ClipOptions, duration: number | undefined,
  signal: AbortSignal, status: (message: string) => void) {
  validateClips(mode, files);
  const single = mode === "merge-videos" ? null : clipArgs(mode, options, files[0].name, duration);
  if (!single && files.length < 2) throw new Error("Add another clip to merge.");
  status("Loading FFmpeg from jsDelivr…");
  return withMediaEngine(signal, async engine => {
    const info: MediaInfo[] = [];
    for (const [i,file] of files.entries()) {
      signal.throwIfAborted();
      status("Reading file " + (i+1) + " of " + files.length + "…");
      const bytes = new Uint8Array(await file.arrayBuffer());
      signal.throwIfAborted();
      await engine.writeFile("source"+i,bytes);
      if (single) continue;
      const report = "tracks"+i+".json";
      const code = await engine.ffprobe(["-v","error","-f",/\.webm$/i.test(file.name) ? "matroska" : "mov",
        "-show_entries","format=duration:stream=codec_type,duration","-of","json","source"+i,"-o",report],15000);
      const data = await engine.readFile(report,"utf8").catch(()=>"");
      signal.throwIfAborted();
      info.push(trackInfo(code, String(data), i));
    }
    const args = single ?? mergeArgs(files.map(f=>f.name),info,options);
    signal.throwIfAborted();
    const label = single ? "Encoding" : "Merging";
    status(label + " on this device…");
    let last = 0;
    if (mode === "webm-to-mp4") engine.on("progress", ({progress}) => {
      const percent = Math.floor(progress * 100);
      if (!signal.aborted && percent > last && percent < 100) {
        last = percent;
        status(label + "… " + percent + "%");
      }
    });
    const exit = await engine.exec(args,300000);
    signal.throwIfAborted();
    if (exit !== 0) throw new Error("Could not finish this export. Check the file format and try a shorter recording or smaller output.");
    return mode === "mp3-cutter" ? readExport(engine,"mp3","audio/mpeg") : readExport(engine,"mp4","video/mp4");
  });
}
