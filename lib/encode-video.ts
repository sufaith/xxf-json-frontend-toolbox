import type { FFmpeg as Engine } from "@ffmpeg/ffmpeg";
import { settings, type VideoMode } from "./video-jobs";

const core = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm";

export async function encodeVideo(file: File, mode: VideoMode, args: string[], signal: AbortSignal, notify: (text: string) => void) {
  return withMediaEngine(signal, async engine => {
    let reason = "";
    let last = -1;
    engine.on("log", ({message}) => {
      if (message.includes("matches no streams")) reason = mode === "mp4-to-mp3" ? "No audio track found. Pick a recording with sound." : "No video track found.";
      if (message.includes("Unknown encoder")) reason = "The browser engine does not include the selected encoder.";
    });
    engine.on("progress", ({ progress }) => {
      const pct = Math.floor(progress * 100);
      if (pct > last && pct <= 99 && !signal.aborted && !args.includes("-t") && !args.includes("-ss")) {
        last = pct;
        notify("Converting… " + pct + "%");
      }
    });
    notify("Converting on this device…");
    const bytes = new Uint8Array(await file.arrayBuffer());
    signal.throwIfAborted();
    await engine.writeFile("source", bytes);
    const code = await engine.exec(args, 300000);
    signal.throwIfAborted();
    if (code !== 0) throw new Error(reason || (args.includes("copy")
      ? "These tracks could not be copied. Switch to H.264 conversion."
      : "Conversion failed or took over five minutes. Try a shorter H.264 recording with AAC audio."));
    return readExport(engine, settings[mode].ext, settings[mode].mime);
  });
}

export async function readExport(engine: Engine, ext: string, mime: string) {
  const data = await engine.readFile("result." + ext);
  if (typeof data === "string" || data.length < 100) throw new Error("Empty output. Check the clip range and try again.");
  return new Blob([new Uint8Array(data)], {type: mime});
}

export async function withMediaEngine(signal: AbortSignal, run: (engine: Engine) => Promise<Blob>) {
  const { FFmpeg } = await import("@ffmpeg/ffmpeg");
  signal.throwIfAborted();
  const engine = new FFmpeg();
  const stop = () => engine.terminate();
  const timer = setTimeout(stop, 90000);
  signal.addEventListener("abort", stop);
  try {
    await engine.load({
      classWorkerURL: new URL("/workers/ffmpeg/worker.js", location.origin).href,
      coreURL: core + "/ffmpeg-core.js", wasmURL: core + "/ffmpeg-core.wasm",
    }).catch(() => { throw new Error("Could not load FFmpeg. Check access to jsDelivr and retry."); });
    clearTimeout(timer);
    signal.throwIfAborted();
    return await run(engine);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", stop);
    stop();
  }
}
