"use client";

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import { M3uPlaylistBuilder } from "./M3uPlaylistBuilder";
import Link from "next/link";
import { fetchVideo, maxVideoBytes } from "@/lib/video-url";
import { hlsArgs, hlsCommand } from "@/lib/hls-encoder";
import { inspectVod } from "@/lib/hls-report";
import type { FFmpeg } from "@ffmpeg/ffmpeg";

const coreBaseUrl = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm";
const acceptedExtensions = /\.(mp4|webm|mov|mkv|avi|m4v|mpeg|mpg)$/i;

type ConversionOutput = {
  zipUrl: string;
  playlistUrl: string;
  zipName: string;
  playlistName: string;
  segments: number;
  size: number;
  playlist: string;
  timing: ReturnType<typeof inspectVod>;
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MiB`;
}

function safeBaseName(name: string) {
  return (name.replace(/\.[^.]+$/, "").replace(/[^a-z0-9_-]+/gi, "-").replace(/^-+|-+$/g, "") || "video").slice(0, 80);
}

function isVideoFile(file: File) {
  return file.type.startsWith("video/") || acceptedExtensions.test(file.name);
}

export function VideoToM3u8Workbench() {
  const inputRef = useRef<HTMLInputElement>(null);
  const ffmpegRef = useRef<FFmpeg | null>(null);

  const outputUrlsRef = useRef<string[]>([]);
  const downloadRef = useRef<AbortController | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [url, setUrl] = useState("");
  const [source, setSource] = useState<File | null>(null);
  const [quality, setQuality] = useState("23");
  const [segmentDuration, setSegmentDuration] = useState("6");
  const [isDragging, setIsDragging] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [isEngineLoaded, setIsEngineLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Choose a file or enter a direct URL.");
  const [error, setError] = useState("");
  const [output, setOutput] = useState<ConversionOutput | null>(null);

  useEffect(() => () => {
    downloadRef.current?.abort();
    outputUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    ffmpegRef.current?.terminate();
  }, []);

  function clearOutput() {
    outputUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    outputUrlsRef.current = [];
    setOutput(null);
  }

  function editUrl(value: string) {
    setSource(null);
    setUrl(value);
    clearOutput();
    setProgress(0);
    setError("");
    setStatus(value.trim() ? "Ready to download and convert the video." : "Choose a file or enter a direct URL.");
  }

  function selectFile(file: File | undefined) {
    if (!file || isConverting) return;
    setUrl("");
    setError("");
    clearOutput();
    if (!isVideoFile(file)) {
      setSource(null);
      setError("Choose a video file such as MP4, WebM, MOV, MKV or AVI.");
      return;
    }
    if (!file.size || file.size >= maxVideoBytes) {
      setSource(null);
      setError("For browser conversion, choose a nonempty video under 500 MiB.");
      return;
    }
    setSource(file);
    setProgress(0);
    setStatus("Ready · choose Convert to M3U8 when you are ready.");
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    selectFile(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files?.[0]);
  }

  async function getEngine() {
    if (ffmpegRef.current?.loaded) return ffmpegRef.current;
    setStatus("Loading the conversion engine from jsDelivr…");
    const { FFmpeg } = await import("@ffmpeg/ffmpeg");
    const ffmpeg = new FFmpeg();
    ffmpegRef.current = ffmpeg;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        ffmpeg.load({
          classWorkerURL: new URL("/workers/ffmpeg/worker.js", window.location.origin).href,
          coreURL: coreBaseUrl + "/ffmpeg-core.js",
          wasmURL: coreBaseUrl + "/ffmpeg-core.wasm",
        }),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error("Engine timeout")), 90000);
        }),
      ]);
      setIsEngineLoaded(true);
      return ffmpeg;
    } catch {
      ffmpeg.terminate();
      ffmpegRef.current = null;
      throw new Error("Could not load the FFmpeg engine. Check access to jsDelivr and retry.");
    } finally {
      clearTimeout(timer);
    }
  }

  async function convert(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if ((!source && !url.trim()) || isConverting) return;
    setIsConverting(true);
    setProgress(0);
    setError("");
    clearOutput();

    try {
      let video = source;
      if (!video) {
        const controller = new AbortController();
        downloadRef.current = controller;
        setDownloading(true);
        setStatus("Connecting to the video host…");
        let lastUpdate = 0;
        try {
          video = await fetchVideo(url, controller.signal, size => {
            if (size - lastUpdate >= 256 * 1024 || !lastUpdate) {
              lastUpdate = size;
              setStatus("Downloading video · " + formatBytes(size));
            }
          });
          if (controller.signal.aborted) return;
        } finally {
          setDownloading(false);
          downloadRef.current = null;
        }
      }
      const [{ fetchFile }, { default: JSZip }] = await Promise.all([
        import("@ffmpeg/util"),
        import("jszip"),
      ]);
      const ffmpeg = await getEngine();
      const extension = video.name.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase() || "mp4";
      const inputName = `input.${extension}`;
      const existingFiles = await ffmpeg.listDir(".");
      await Promise.all(existingFiles
        .filter((file) => !file.isDir && (file.name === "playlist.m3u8" || /^segment-\d+\.ts$/.test(file.name) || /^input\.[a-z0-9]+$/.test(file.name)))
        .map((file) => ffmpeg.deleteFile(file.name)));
      await ffmpeg.writeFile(inputName, await fetchFile(video));
      setStatus("Converting video to HLS segments…");
      const onProgress = ({ progress }: { progress: number }) => {
        if (Number.isFinite(progress)) setProgress(Math.max(1, Math.min(98, Math.round(progress * 100))));
      };
      ffmpeg.on("progress", onProgress);
      const exitCode = await ffmpeg.exec(hlsArgs(inputName, segmentDuration, quality)).finally(() => ffmpeg.off("progress", onProgress));
      if (exitCode !== 0) throw new Error("FFmpeg could not convert this video. Try a smaller or standard video file.");

      const playlistData = await ffmpeg.readFile("playlist.m3u8", "utf8");
      const playlist = typeof playlistData === "string" ? playlistData : new TextDecoder().decode(playlistData);
      const segmentFiles = (await ffmpeg.listDir("."))
        .filter((file) => !file.isDir && /^segment-\d+\.ts$/.test(file.name))
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
      if (!segmentFiles.length) throw new Error("No HLS segments were created. Try another video file.");

      setStatus("Checking the playlist and packing the ZIP…");
      setProgress(99);
      const timing = inspectVod(playlist, segmentFiles.map(file => file.name));
      const zip = new JSZip();
      zip.file("playlist.m3u8", playlist);
      for (const segment of segmentFiles) zip.file(segment.name, await ffmpeg.readFile(segment.name));
      const zipBlob = await zip.generateAsync({ type: "blob", compression: "STORE" });
      const baseName = safeBaseName(video.name);
      const playlistName = `${baseName}.m3u8`;
      const zipName = `${baseName}-hls.zip`;
      const zipUrl = URL.createObjectURL(zipBlob);
      const playlistUrl = URL.createObjectURL(new Blob([playlist], { type: "application/vnd.apple.mpegurl" }));
      outputUrlsRef.current = [zipUrl, playlistUrl];
      setOutput({ zipUrl, playlistUrl, zipName, playlistName, segments: segmentFiles.length, size: zipBlob.size, playlist, timing });
      setProgress(100);
      setStatus("Done · your HLS package is ready.");
    } catch (conversionError) {
      setProgress(0);
      setError(conversionError instanceof Error ? conversionError.message : "The video could not be converted.");
      setStatus("Conversion stopped.");
    } finally {
      // Release the input, output and high-water WASM heap together.
      ffmpegRef.current?.terminate();
      ffmpegRef.current = null;
      setIsEngineLoaded(false);
      setIsConverting(false);
    }
  }

  function clearWorkspace() {
    setUrl("");
    setSource(null);
    clearOutput();
    setError("");
    setProgress(0);
    setStatus("Choose a file or enter a direct URL.");
    if (inputRef.current) inputRef.current.value = "";
  }

  const action = url.trim() ? "Convert URL to M3U8" : "Convert to M3U8";
  const busyLabel = downloading ? "Downloading…" : progress ? `Converting ${progress}%` : "Preparing…";

  return (
    <section className="video-converter-workbench" aria-label="Video to M3U8 workspace">
      <header className="utility-workbench__hero">
        <div>
          <h1>MP4 to M3U8 Converter</h1>
          <p>Convert a local video or a direct HTTPS video URL into an M3U8 playlist and HLS segments. Download the complete package without uploading your video. Need a simple file list? <a href="#m3u-playlist">Create an M3U playlist</a>. Already have HLS? <Link href="/tools/m3u8-to-mp4/">Convert M3U8 to MP4</Link>.</p>
        </div>
        <span className="video-converter__engine">{isEngineLoaded ? "ENGINE READY" : "LOCAL WASM"}</span>
      </header>

      <form onSubmit={convert}>
        <div className="video-converter__layout">
          <div className="video-source">
            <label
              className={`video-converter__dropzone${isDragging ? " is-dragging" : ""}`}
              htmlFor="video-to-m3u8-file"
              onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }}
              onDragOver={(event) => event.preventDefault()}
              onDragLeave={(event) => { if (event.currentTarget === event.target) setIsDragging(false); }}
              onDrop={handleDrop}
            >
              <input ref={inputRef} id="video-to-m3u8-file" type="file" disabled={isConverting} accept="video/*,.mkv,.avi" onChange={handleFileChange} />
              <span className="video-converter__drop-icon" aria-hidden="true">↓</span>
              <b>{source ? source.name : "Drop a video here"}</b>
              <small>{source ? `${formatBytes(source.size)} · ready to convert` : "or click to choose MP4, WebM, MOV, MKV or AVI"}</small>
            </label>
            <div className="video-url" id="url-to-m3u8">
              <label htmlFor="direct-video-url">URL to M3U8 · direct video link</label>
              <input id="direct-video-url" type="url" autoComplete="off" spellCheck={false} value={url}
                disabled={isConverting} onChange={event => editUrl(event.target.value)}
                placeholder="https://example.com/video.mp4" aria-describedby="url-source-help" />
              <div className="video-url__links">
                <button type="button" className="ghost-button" disabled={isConverting} onClick={() => editUrl("https://xxf.app/samples/hls/xxf-test.mp4")}>Use sample MP4 URL</button>
                <Link className="video-demo-link" href="/tools/m3u8-player/">Play an existing M3U8</Link>
              </div>
              <p id="url-source-help">Use a public MP4, WebM or MOV link with CORS enabled. Your browser contacts the video host when you convert. Choosing a file replaces the URL and vice versa.</p>
            </div>
          </div>
          <aside className="video-converter__settings">
            <span className="video-converter__settings-label">M3U8 encoder settings</span>
            <label htmlFor="hls-segment-duration">Segment duration</label>
            <select id="hls-segment-duration" value={segmentDuration} onChange={(event) => {
              clearOutput();
              setError("");
              setSegmentDuration(event.target.value);
              setStatus(source || url.trim() ? "Ready to convert with the new duration." : "Choose a file or enter a direct URL.");
            }} disabled={isConverting}>
              <option value="4">4 seconds · shorter segments</option>
              <option value="6">6 seconds · balanced</option>
              <option value="10">10 seconds · fewer files</option>
            </select>
            <label htmlFor="hls-crf">H.264 video quality</label>
            <select id="hls-crf" value={quality} onChange={event => {
              clearOutput();
              setError("");
              setQuality(event.target.value);
              setStatus(source || url.trim() ? "Ready to convert with the new quality." : "Choose a file or enter a direct URL.");
            }} disabled={isConverting}>
              <option value="18">Higher detail · CRF 18</option>
              <option value="23">Balanced · CRF 23</option>
              <option value="28">Smaller files · CRF 28</option>
            </select>
            <p>One H.264 rendition with AAC when audio is present. The final TS segment can be shorter than the target.</p>
          </aside>
        </div>
        <div className="video-converter__actions">
          <button type="submit" className="primary-button" disabled={(!source && !url.trim()) || isConverting}>{isConverting ? busyLabel : action}</button>
          {downloading && <button type="button" className="ghost-button" onClick={() => downloadRef.current?.abort()}>Cancel download</button>}
          <button type="button" className="ghost-button" onClick={clearWorkspace} disabled={isConverting}>Clear</button>
          <span>Runs locally · nothing is uploaded · under 500 MiB</span>
          <Link className="video-demo-link" href="/tools/mov-to-mp4/">Need a single MP4 from a MOV?</Link>
          <a href="/samples/hls/xxf-test.mp4" className="video-demo-link" download>Download 13s sample MP4</a>
        </div>
      </form>

      <div className="video-converter__status" role="status" aria-live="polite">
        <span className={error ? "is-error" : ""}>{error || status}</span>
        <span>{progress > 0 && isConverting ? `${progress}%` : "M3U8 + .ts output"}</span>
      </div>

      {output && (
        <section className="video-converter__result" aria-label="M3U8 conversion result">
          <div className="video-converter__result-head">
            <div><span className="utility-workbench__eyebrow">Conversion complete</span><h2>{output.segments} HLS segments ready</h2></div>
            <span>{formatBytes(output.size)}</span>
          </div>
          <p className="hls-timing">H.264 CRF {quality} · Playlist duration {output.timing.duration.toFixed(2)} s · Segments {output.timing.shortest.toFixed(2)}–{output.timing.longest.toFixed(2)} s · All TS references matched</p>
          <div className="video-converter__result-actions">
            <a className="primary-button" href={output.zipUrl} download={output.zipName}>Download HLS package</a>
            <a className="ghost-button" href={output.playlistUrl} download={output.playlistName}>Download M3U8</a>
          </div>
          <textarea className="video-converter__playlist" readOnly value={output.playlist} aria-label="Generated M3U8 playlist" />
        </section>
      )}

      <details className="encoder-command" id="ffmpeg-command">
        <summary>Show FFmpeg command for these M3U8 encoder settings</summary>
        <p>For macOS or Linux, use a new folder containing input.mp4 and an FFmpeg build with libx264. The command writes playlist.m3u8 and TS files. It uses the selected segment length and CRF.</p>
        <pre><code>{hlsCommand(segmentDuration, quality)}</code></pre>
      </details>
      <p className="video-converter__note">The first conversion downloads the FFmpeg engine from jsDelivr. The ZIP contains the playlist and every referenced segment. Upload the extracted files to the same folder on your server or CDN before using the M3U8 URL.</p>
      <M3uPlaylistBuilder />
    </section>
  );
}
