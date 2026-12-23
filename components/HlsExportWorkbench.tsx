"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { joinSegments, localClip, remotePlaylist, remuxArgs, type Clip } from "@/lib/hls-export";
import { hlsSamples } from "@/lib/hls-samples";
import { TsQueue } from "./TsQueue";

const core = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm";

export function HlsExportWorkbench({ tsOnly = false }: { tsOnly?: boolean }) {
  const job = useRef<AbortController | null>(null);
  const [url, setUrl] = useState("");
  const [variants, setVariants] = useState<Awaited<ReturnType<typeof remotePlaylist>>["variants"]>([]);
  const [choice, setChoice] = useState("");
  const [clip, setClip] = useState<Clip>();
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{href: string; size: number}>();

  useEffect(() => () => job.current?.abort(), []);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.href); }, [result]);

  function reset() {
    setError("");
    setStatus("");
    setClip(undefined);
    setResult(undefined);
    setChoice("");
    setVariants([]);
  }

  async function run(message: string, action: (signal: AbortSignal) => Promise<void>) {
    if (job.current) return;
    const controller = new AbortController();
    job.current = controller;
    setBusy(true);
    setError("");
    setStatus(message);
    try {
      await action(controller.signal);
    } catch (e) {
      if (controller.signal.aborted) setStatus("Cancelled.");
      else {
        setStatus("");
        setError(e instanceof Error ? e.message : "Could not read this recording.");
      }
    } finally {
      setBusy(false);
      job.current = null;
    }
  }

  function inspect(address: string, rendition = false) {
    if (!rendition) reset();
    setClip(undefined);
    setResult(undefined);
    void run("Reading playlist…", async signal => {
      const parsed = await remotePlaylist(address, signal);
      signal.throwIfAborted();
      if (parsed.variants.length) {
        if (rendition) throw new Error("Nested master playlists are unsupported. Paste a media playlist URL.");
        setVariants(parsed.variants);
        setStatus("Choose one quality to export.");
      } else {
        setClip(parsed);
        setStatus("Playlist checked. Segments will load when you convert.");
      }
    });
  }

  function changeQueue(parts: File[]) {
    reset();
    if (parts.length) {
      setClip({parts});
      setStatus("Order updated. Review before export.");
    }
  }

  function selectFiles(files: File[]) {
    if (!files.length || busy) return;
    reset();
    setUrl("");
    void run("Checking files…", async signal => {
      if (tsOnly && files.some(f => !/\.ts$/i.test(f.name))) throw new Error("Choose MPEG-TS files only. Use M3U8 to MP4 for playlists.");
      const local = await localClip(files);
      signal.throwIfAborted();
      setClip(local);
      setStatus(local.seconds ? "Files matched in playlist order." : "Sorted by filename. Check the order before converting.");
    });
  }

  function convert() {
    if (!clip) return;
    void run("Reading segments…", async signal => {
      const bytes = await joinSegments(clip, signal, n => {
        if (!signal.aborted) setStatus("Read " + n + " of " + clip.parts.length + " segments");
      });
      signal.throwIfAborted();
      setStatus("Loading FFmpeg from jsDelivr…");
      const { FFmpeg } = await import("@ffmpeg/ffmpeg");
      signal.throwIfAborted();
      const engine = new FFmpeg();
      const stop = () => engine.terminate();
      signal.addEventListener("abort", stop);
      const timer = setTimeout(stop, 90000);
      try {
        await engine.load({
          classWorkerURL: new URL("/workers/ffmpeg/worker.js", location.origin).href,
          coreURL: core + "/ffmpeg-core.js", wasmURL: core + "/ffmpeg-core.wasm",
        }).catch(() => { throw new Error("FFmpeg could not load. Check access to jsDelivr and retry."); });
        clearTimeout(timer);
        setStatus("Copying tracks into MP4…");
        await engine.writeFile("source.ts", bytes);
        const code = await engine.exec([...remuxArgs], 120000);
        if (code !== 0) throw new Error("MP4 export failed. Check for continuous H.264 video with optional AAC audio.");
        const data = await engine.readFile("video.mp4");
        signal.throwIfAborted();
        if (typeof data === "string" || !data.length) throw new Error("No MP4 was produced.");
        const blob = new Blob([new Uint8Array(data)], { type: "video/mp4" });
        setResult({href: URL.createObjectURL(blob), size: blob.size});
        setStatus("MP4 ready. Check playback before closing this tab.");
      } finally {
        clearTimeout(timer);
        signal.removeEventListener("abort", stop);
        stop();
      }
    });
  }

  return (
    <section className="video-converter-workbench hls-export" aria-label={tsOnly ? "TS to MP4 workspace" : "M3U8 to MP4 workspace"}>
      <header className="utility-workbench__hero">
        {tsOnly ? <div><h1>TS to MP4 Converter</h1>
          <p>Convert one MPEG-TS video or join consecutive files into one MP4. Check numbering and change the order before saving. Files stay in your browser.</p>
        </div> : <div><h1>M3U8 to MP4 Converter</h1>
          <p>Save a recorded HLS stream as one MP4, or merge local TS files. Keep the original quality without uploading your video.</p>
        </div>}
        <span className="video-converter__engine">STREAM COPY</span>
      </header>
      <div className="video-converter__layout">
        <div className="video-source">
          {!tsOnly && <form className="video-url" onSubmit={e => { e.preventDefault(); inspect(url); }}>
            <label htmlFor="hls-source">M3U8 URL</label>
            <input id="hls-source" type="url" autoComplete="off" spellCheck={false} placeholder="https://media.example.com/playlist.m3u8" required disabled={busy} value={url} onChange={e => { reset(); setUrl(e.target.value); }} />
            <div className="video-converter__actions">
              <button className="primary-button" disabled={busy || !url.trim()}>Check playlist</button>
              <button type="button" className="ghost-button" disabled={busy} onClick={() => {
                const sample = new URL(hlsSamples[0].path, "https://xxf.app").href;
                setUrl(sample);
                inspect(sample);
              }}>Try 13s sample</button>
            </div>
          </form>}
          <label className="video-converter__dropzone" onDragOver={e => e.preventDefault()} onDrop={e => {e.preventDefault(); selectFiles(Array.from(e.dataTransfer.files));}}>
            <input type="file" multiple disabled={busy} accept={tsOnly ? ".ts" : ".m3u8,.ts"} onChange={e => {selectFiles(Array.from(e.target.files ?? [])); e.target.value = "";}} />
            <span className="video-converter__drop-icon" aria-hidden="true">+</span>
            <b>{tsOnly ? "Choose or drop TS files" : "Choose or drop local files"}</b>
            <small>{tsOnly ? "One recording · up to 128 MiB" : "One .m3u8 with its .ts files, or TS files alone"}</small>
          </label>
          {tsOnly && clip && <TsQueue busy={busy} files={clip.parts.filter(part => typeof part !== "string")} change={changeQueue} />}
        </div>
        <div className="video-converter__settings">
          <h2>MP4 export</h2>
          {!!variants.length && <>
            <label htmlFor="hls-quality">Video quality</label>
            <select id="hls-quality" value={choice} disabled={busy} onChange={e => {setChoice(e.target.value); inspect(e.target.value, true);}}>
              <option value="" disabled>Choose quality</option>
              {variants.map((v,i) => <option key={i} value={v.url}>{v.label}</option>)}
            </select>
          </>}
          {clip ? <>
            <strong>{clip.parts.length} segment{clip.parts.length > 1 ? "s" : ""}{clip.seconds ? " · " + Number(clip.seconds.toFixed(3)) + " s" : ""}</strong>
            {!tsOnly && typeof clip.parts[0] !== "string" && <details><summary>Check file order</summary>
              <ol>{clip.parts.map((part,i) => <li key={i}>{typeof part !== "string" && part.name}</li>)}</ol>
            </details>}
          </> : <p>{tsOnly ? "Pick consecutive TS files from one recording. Check the file list for gaps before merging." : "Check a playlist or select files to see the segment count. Choose one resolution for an adaptive stream."}</p>}
          <p role="status">{status}</p>
          {error && <p role="alert">{error}</p>}
          {busy ? <button className="primary-button" onClick={() => job.current?.abort()}>Cancel</button> :
            result ? <>
              <video playsInline controls src={result.href} aria-label="MP4 preview" />
              <a className="primary-button" href={result.href} download="video.mp4">Download MP4 · {Math.ceil(result.size/1024)} KiB</a>
            </> : <button className="primary-button" disabled={!clip} onClick={convert}>Convert to MP4</button>}
          {!busy && (clip || url || error) && <button className="hls-reset" onClick={() => {reset();setUrl("");}}>Clear</button>}
        </div>
      </div>
      <p className="video-converter__note">Use recordings you own or have permission to save. Up to 128 MiB and 300 continuous MPEG-TS segments. Use H.264 with optional AAC. No live or encrypted streams. {!tsOnly && "URL mode requests files directly from one HTTPS origin with CORS and no redirects."} FFmpeg loads from jsDelivr on conversion.</p>
      <p>After saving your MP4, you can <Link className="video-demo-link" href="/tools/mp4-to-mp3/">extract its audio as MP3</Link>, <Link className="video-demo-link" href="/tools/video-compressor/">reduce its file size</Link> or <Link className="video-demo-link" href="/tools/video-to-gif/">make a short GIF</Link>.</p>
      <p>{tsOnly ? <Link className="video-demo-link" href="/tools/m3u8-to-mp4/">Have a playlist? Convert M3U8 to MP4</Link> : <Link className="video-demo-link" href="/tools/ts-to-mp4/">Reorder and merge TS files</Link>} · <Link className="video-demo-link" href="/tools/m3u8-player/">Play live HLS</Link> · <Link className="video-demo-link" href="/tools/video-to-m3u8/">Convert MP4 to M3U8</Link></p>
    </section>
  );
}
