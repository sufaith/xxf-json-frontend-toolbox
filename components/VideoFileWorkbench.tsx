"use client";

import { useEffect, useRef, useState } from "react";
import { checkVideo, initial, jobArgs, settings, type Options, type VideoMode } from "@/lib/video-jobs";
import { encodeVideo } from "@/lib/encode-video";

function size(n: number) {
  return n < 1e6 ? (n / 1000).toFixed(1) + " KB" : (n / 1e6).toFixed(2) + " MB";
}

type Props = { mode: VideoMode; name: string; description: string; action: string };

export function VideoFileWorkbench({mode, name, description, action}: Props) {
  const audio = mode === "mp4-to-mp3", gif = mode === "video-to-gif", mov = mode === "mov-to-mp4";
  const format = settings[mode].ext.toUpperCase();
  const [source, setSource] = useState<{file: File; url: string}>();
  const [result, setResult] = useState<{url: string; bytes: number}>();
  const [seconds, setSeconds] = useState<number>();
  const [dimensions, setDimensions] = useState("");
  const [o, setOptions] = useState(() => initial(mode));
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const running = useRef<AbortController | null>(null);
  const player = useRef<HTMLVideoElement>(null);
  useEffect(() => () => { if (source) URL.revokeObjectURL(source.url); }, [source]);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);
  useEffect(() => () => running.current?.abort(), []);

  function change(patch: Partial<Options>) {
    setOptions(prev => ({...prev, ...patch}));
    setResult(undefined);
    setStatus("");
    setError("");
  }

  function select(files: File[]) {
    change(initial(mode));
    setSource(undefined);
    setSeconds(undefined);
    setDimensions("");
    if (!files.length) return;
    try {
      if (files.length !== 1) throw new Error("Select one video at a time.");
      const file = files[0];
      checkVideo(file, mode);
      setSource({file, url: URL.createObjectURL(file)});
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function run(sample: boolean) {
    if (running.current) return;
    const controller = new AbortController();
    const {signal} = controller;
    running.current = controller;
    setBusy(true);
    setError("");
    setResult(undefined);
    player.current?.pause();
    try {
      if (sample) {
        setStatus("Opening sample…");
        const filename = "xxf-pattern." + (mov ? "mov" : "mp4");
        const response = await fetch("/samples/" + filename, {signal});
        if (!response.ok) throw new Error("Could not open the sample. Choose a file instead.");
        const data = await response.blob();
        signal.throwIfAborted();
        select([new File([data], filename, {type: mov ? "video/quicktime" : "video/mp4"})]);
      } else if (source) {
        const args = jobArgs(mode, o, seconds);
        setStatus("Loading FFmpeg from jsDelivr…");
        const blob = await encodeVideo(source.file, mode, args, signal, setStatus);
        signal.throwIfAborted();
        setResult({url: URL.createObjectURL(blob), bytes: blob.size});
        setStatus(format + " ready. Check the preview before saving.");
      }
    } catch (e) {
      setStatus(signal.aborted ? "Cancelled." : "");
      if (!signal.aborted) setError(e instanceof Error ? e.message : "Conversion failed. Try a shorter clip.");
    } finally {
      setBusy(false);
      running.current = null;
    }
  }

  const picker = (id: "bitrate" | "fps" | "pixels" | "quality" | "edge", label: string, choices: [number, string][]) =>
    <label>{label}
      <select value={o[id]} onChange={e => change({[id]: Number(e.target.value)})}>
        {choices.map(([n, text]) => <option key={n} value={n}>{text}</option>)}
      </select>
    </label>;
  const span = seconds ? Math.min(Math.max(0, seconds - Number(o.start)), Number(o.duration) || seconds) : 0;
  return <section className="video-converter-workbench hls-export file-video" aria-label={name + " workspace"}>
    <header className="utility-workbench__hero">
      <div><h1>{name}</h1><p>{description}</p></div>
      <span className="video-converter__engine">LOCAL · {format}</span>
    </header>
    <div className="video-converter__layout">
      <div className="video-source">
        {source && <>
          <video ref={player} key={source.url} aria-label="Original video" controls playsInline preload="metadata" src={source.url}
            onLoadedMetadata={e => {
              const v = e.currentTarget;
              if (Number.isFinite(v.duration) && v.duration > 0) setSeconds(v.duration);
              if (v.videoWidth) setDimensions(v.videoWidth + " × " + v.videoHeight);
            }} onError={() => setDimensions("Preview unavailable. You can still try conversion.")} />
          <div className="file-video__info"><b>{source.file.name}</b>
            <span>{size(source.file.size)} · {seconds ? Number(seconds.toFixed(2)) + " s · " : ""}{dimensions}</span>
          </div>
        </>}
        <label className="video-converter__dropzone" onDragOver={e => e.preventDefault()} onDrop={e => {
          e.preventDefault();
          if (!busy) select(Array.from(e.dataTransfer.files));
        }}>
          <input type="file" disabled={busy} accept={mov ? ".mov" : ".mp4,.mov,.m4v"} onChange={e => {
            if (e.target.files?.length) select(Array.from(e.target.files));
            e.target.value = "";
          }}/>
          {!source && <span className="video-converter__drop-icon" aria-hidden="true">+</span>}
          <b>{source ? "Choose a different video" : mov ? "Choose or drop a MOV file" : "Choose or drop a video"}</b>
          <small>{mov ? "MOV" : "MP4, MOV or M4V"} · up to 128 MiB</small>
        </label>
        {!source && <button type="button" className="ghost-button" disabled={busy} onClick={() => run(true)}>Try 5s sample</button>}
        <p className="video-converter__note">Files stay in your browser. FFmpeg loads from jsDelivr when you convert. For best results use short recordings. The sample contains a soft tone. Jobs stop after five minutes.</p>
      </div>
      <div className="video-converter__settings">
        <h2>{audio ? "Audio settings" : gif ? "GIF settings" : mov ? "MP4 settings" : "Compression settings"}</h2>
        <fieldset disabled={busy}>
          {(audio || gif) && <>
            <div className="file-video__range">
              <label>Start (s)<input type="number" min="0" step="0.01" value={o.start} onChange={e => change({start:e.target.value})}/></label>
              <label>Length (s)<input type="number" min="0.1" max={gif ? 10 : undefined} step="0.1" placeholder={gif ? "Up to 10" : "To end"} value={o.duration} onChange={e => change({duration:e.target.value})}/></label>
            </div>
            {seconds && <button className="hls-reset" onClick={() => change({start:(player.current?.currentTime ?? 0).toFixed(2)})}>Start at playhead</button>}
          </>}
          {audio ? <>
            {picker("bitrate", "MP3 bitrate", [[96,"96 kbps · Voice"],[128,"128 kbps"],[192,"192 kbps · Balanced"],[256,"256 kbps"],[320,"320 kbps"]])}
            <p>{span > 0 ? "Estimated MP3 size · " + size(span * o.bitrate * 125) : "Leave length blank to keep the rest of the first audio track."}</p>
          </> : gif ? <>
            {picker("pixels", "Longest side", [[240,"240 px"],[320,"320 px"],[480,"480 px"],[640,"640 px"]])}
            {picker("fps", "Frame rate", [[5,"5 fps"],[8,"8 fps"],[10,"10 fps"],[15,"15 fps"]])}
            <p>Silent loop · up to 10 seconds{span > 0 && " · about " + Math.round(span * o.fps) + " frames"}</p>
          </> : mov ? <>
            <label>Conversion mode<select value={o.copy ? "copy" : "encode"} onChange={e => change({copy:e.target.value === "copy"})}>
              <option value="encode">Compatible · H.264 + AAC</option>
              <option value="copy">Fast · Copy tracks</option>
            </select></label>
            <p>{o.copy ? "Preserves the original codecs. Best for H.264 and AAC. Switch to Compatible if playback fails." : "Re-encodes video up to 1920 px on the long edge and converts audio when present. Use SDR footage."}</p>
          </> : <>
            {picker("edge", "Longest side", [[640,"640 px"],[854,"854 px"],[1280,"1280 px"],[1920,"1920 px"]])}
            <label>Target size (MB, optional)<input type="number" min="0.1" max="128" step="0.1" placeholder="Auto" value={o.target} onChange={e => change({target:e.target.value})}/></label>
            {o.target ? <p>{source && Number(o.target) * 1e6 >= source.file.size ? "The original already fits this target. Try a lower number to reduce its size." : "One-pass estimate. Check the final size against your limit."}</p> :
              picker("quality", "Compression", [[23,"Light · More detail"],[28,"Balanced"],[33,"Strong · Smaller file"]])}
            <label className="file-video__mute"><input type="checkbox" checked={o.mute} onChange={e => change({mute:e.target.checked})}/>Remove audio</label>
          </>}
        </fieldset>
        <p role="status">{status}</p>
        {error && <p role="alert">{error}</p>}
        {busy ? <button className="primary-button" onClick={() => running.current?.abort()}>Cancel</button> : source && result ? <>
          {audio ? <audio controls aria-label="MP3 preview" src={result.url}/> : gif ?
            // eslint-disable-next-line @next/next/no-img-element
            <img alt="Animated GIF preview" src={result.url}/> :
            <video controls playsInline aria-label="MP4 preview" src={result.url} onError={() => setError("Preview failed. Try H.264 conversion or check the download on your device.")}/>}
          {mode === "video-compressor" && <p>{size(source.file.size)} → {size(result.bytes)} · <strong>{result.bytes < source.file.size ?
            (100 - result.bytes / source.file.size * 100).toFixed(1) + "% smaller" : "No size reduction. Try stronger compression or a shorter edge."}</strong>
            {o.target && (result.bytes > Number(o.target) * 1e6 ? " Above target." : " Within target.")}</p>}
          <a className="primary-button" href={result.url} download={source.file.name.replace(/\.[^.]+$/, "") + (mode === "video-compressor" ? "-compressed" : "") + "." + settings[mode].ext}>Download {format} · {size(result.bytes)}</a>
        </> : <button className="primary-button" disabled={!source} onClick={() => run(false)}>{action}</button>}
        {!busy && source && <button className="hls-reset" onClick={() => select([])}>Clear</button>}
      </div>
    </div>
  </section>;
}
