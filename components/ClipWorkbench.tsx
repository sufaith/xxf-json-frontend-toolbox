"use client";

import { useEffect, useRef, useState } from "react";
import { clipDefaults, clipSpecs, range, validateClips, type ClipMode, type ClipOptions } from "@/lib/clip-jobs";
import { savings, soundDefaults, isSoundMode, soundSpecs, soundFormat, checkSounds, type SoundMode } from "@/lib/audio-jobs";
import { renderSounds } from "@/lib/render-sounds";
import { SoundSettings } from "./SoundSettings";
import { renderClips } from "@/lib/encode-clips";

type Props = { mode: ClipMode | SoundMode; name: string; description: string; action: string };
type Source = {file: File; url: string};
const size = (n: number) => n < 1e6 ? (n/1000).toFixed(1)+" KB" : (n/1e6).toFixed(2)+" MB";

export function ClipWorkbench({mode,name,description,action}: Props) {
  const spec = isSoundMode(mode) ? soundSpecs[mode] : clipSpecs[mode];
  const audio = mode === "mp3-cutter" || (isSoundMode(mode) && mode !== "remove-audio-from-video");
  const cut = mode === "video-cutter" || mode === "mp3-cutter";
  const join = mode === "merge-videos" || mode === "audio-joiner", gif = mode === "gif-to-mp4";
  const [files,setFiles] = useState<Source[]>([]);
  const [current,setCurrent] = useState(0);
  const [duration,setDuration] = useState<number>();
  const defaults = {...clipDefaults,...soundDefaults,
    bitrate:mode==="mp3-compressor" ? 80 : mode==="flac-to-mp3" ? 320 : mode==="m4a-to-mp3" ? 128 : clipDefaults.bitrate};
  const [options,setOptions] = useState(defaults);
  const output = isSoundMode(mode) ? soundFormat(mode,options) : clipSpecs[mode].output;
  const [status,setStatus] = useState("");
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const [result,setResult] = useState<{url:string; size:number}>();
  const video = useRef<HTMLVideoElement>(null);
  const sound = useRef<HTMLAudioElement>(null);
  const job = useRef<AbortController | null>(null);
  const urls = useRef(new Set<string>());
  const stopAt = useRef<number | null>(null);
  const animationFrame = useRef(0);
  const active = files[current];
  const source = () => sound.current ?? video.current;
  const total = files.reduce((sum,f)=>sum+f.file.size,0);
  useEffect(() => {
    const saved = urls.current;
    return () => {
      job.current?.abort();
      cancelAnimationFrame(animationFrame.current);
      saved.forEach(url => URL.revokeObjectURL(url));
      saved.clear();
    };
  },[]);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); },[result]);

  function pause() {
    stopAt.current = null;
    cancelAnimationFrame(animationFrame.current);
    source()?.pause();
  }

  function change(patch: Partial<ClipOptions & typeof soundDefaults>) {
    pause();
    setOptions(prev=>({...prev,...patch}));
    setResult(undefined);
    setStatus("");
    setError("");
  }

  function update(items: Source[], index: number) {
    for (const item of files) if (!items.includes(item)) {
      URL.revokeObjectURL(item.url);
      urls.current.delete(item.url);
    }
    change(items.length && join ? {} : defaults);
    if (items[index] !== active) setDuration(undefined);
    setFiles(items);
    setCurrent(index);
  }

  function select(picked: File[]) {
    if (!picked.length) return;
    const keep = join ? files : [];
    try {
      const inputs = [...keep.map(f=>f.file),...picked];
      if (isSoundMode(mode)) checkSounds(mode,inputs);
      else validateClips(mode,inputs);
      const added = picked.map(file => {
        const url = URL.createObjectURL(file);
        urls.current.add(url);
        return {file,url};
      });
      update([...keep,...added],keep.length);
    } catch(e) {
      setError((e as Error).message);
    }
  }

  function move(i: number, by: number) {
    const next = [...files];
    next.splice(i+by,0,...next.splice(i,1));
    update(next,i+by);
  }

  async function run(sample: boolean) {
    if (job.current) return;
    pause();
    const controller = new AbortController();
    const {signal} = controller;
    job.current = controller;
    setBusy(true);
    setError("");
    setResult(undefined);
    try {
      if (sample) {
        setStatus("Opening sample…");
        const picked = await Promise.all(spec.sample.map(async n => {
          const response = await fetch("/samples/"+n,{signal});
          if (!response.ok) throw new Error("Sample unavailable. Try a local file.");
          const blob = await response.blob();
          return new File([blob],n,{type:blob.type});
        }));
        signal.throwIfAborted();
        select(picked);
      } else {
        const inputs = files.map(f=>f.file);
        const blob = isSoundMode(mode) ? await renderSounds(mode,inputs,options,signal,setStatus)
          : await renderClips(mode,inputs,options,duration,signal,setStatus);
        signal.throwIfAborted();
        setResult({url:URL.createObjectURL(blob),size:blob.size});
        setStatus(mode==="mp3-compressor" ? size(total)+" → "+size(blob.size)+". "+savings(total,blob.size) : output+" ready. Check the preview before saving.");
      }
    } catch (e) {
      setStatus(signal.aborted ? "Cancelled." : "");
      if (!signal.aborted) setError(e instanceof Error ? e.message : "Could not process this file.");
    } finally {
      job.current = null;
      setBusy(false);
    }
  }

  function loaded(el: HTMLMediaElement) {
    if (Number.isFinite(el.duration) && el.duration > 0) setDuration(el.duration);
  }
  function checkStop(el: HTMLMediaElement) {
    if (stopAt.current !== null && el.currentTime >= stopAt.current) pause();
  }
  async function preview() {
    const el = source();
    if (!el) return;
    try {
      const r = range(options,duration);
      setError("");
      el.currentTime = r.start;
      stopAt.current = r.end;
      await el.play();
      const check = () => {
        checkStop(el);
        if (!el.paused && stopAt.current !== null) animationFrame.current = requestAnimationFrame(check);
      };
      cancelAnimationFrame(animationFrame.current);
      check();
    } catch(e) {
      stopAt.current = null;
      setError(e instanceof Error ? e.message : "Check the selected range.");
    }
  }
  const start = Number(options.start);
  const end = options.end === "" ? duration : Number(options.end);
  const length = end === undefined ? undefined : Number((end-start).toFixed(3));
  const filename = join ? "merged" : (active?.file.name.replace(/\.[^.]+$/,"") ?? "clip") + (cut ? "-trimmed" : mode==="mp3-compressor" ? "-compressed" : mode==="remove-audio-from-video" ? "-muted" : "");
  const media = {
    src:active?.url, controls:true, preload:"metadata",
    onLoadedMetadata:(e: React.SyntheticEvent<HTMLMediaElement>)=>loaded(e.currentTarget),
    onPause:()=>{stopAt.current = null;},
    onTimeUpdate:(e: React.SyntheticEvent<HTMLMediaElement>)=>checkStop(e.currentTarget),
    onError:()=>setStatus("Source preview unavailable. You can still try exporting."),
  };
  return <section className="video-converter-workbench hls-export file-video clip-editor" aria-label={name+" workspace"}>
    <header className="utility-workbench__hero">
      <div><h1>{name}</h1><p>{description}</p></div>
      <span className="video-converter__engine">LOCAL · {output}</span>
    </header>
    <div className="video-converter__layout">
      <div className="video-source">
        {active && <>
          {gif ?
            // eslint-disable-next-line @next/next/no-img-element
            <img src={active.url} alt="Source GIF"/> : audio ?
              <audio key={active.url} ref={sound} aria-label="Source audio" {...media}/> :
              <video key={active.url} ref={video} playsInline aria-label="Source video" {...media}/>}
          <div className="file-video__info">
            <b>{active.file.name}</b>
            <span>{size(active.file.size)}{duration && " · "+Number(duration.toFixed(2))+" s"}</span>
          </div>
          {join && <ol className="clip-queue" aria-label="Merge order">
            {files.map((f,i)=><li key={f.url}>
              <button disabled={busy} aria-pressed={current===i} onClick={()=>{
                if (i!==current) {pause(); setCurrent(i); setDuration(undefined);}
              }}>{i+1}. {f.file.name}</button>
              <button aria-label={"Move clip "+(i+1)+" up"} disabled={busy||i===0} onClick={()=>move(i,-1)}>↑</button>
              <button aria-label={"Move clip "+(i+1)+" down"} disabled={busy||i===files.length-1} onClick={()=>move(i,1)}>↓</button>
              <button aria-label={"Remove clip "+(i+1)} disabled={busy} onClick={()=>update(files.filter(f2=>f2!==f),0)}>×</button>
            </li>)}
          </ol>}
        </>}
        <label className="video-converter__dropzone" onDragOver={e=>e.preventDefault()} onDrop={e=>{
          e.preventDefault();
          if (!busy) select(Array.from(e.dataTransfer.files));
        }}>
          <input type="file" multiple={join} accept={spec.accepts} disabled={busy} onChange={e=>{
            select(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}/>
          {!active && <span className="video-converter__drop-icon" aria-hidden="true">+</span>}
          <b>{join ? active ? "Add more clips" : audio ? "Choose or drop audio files" : "Choose or drop videos" : active ? "Choose a different file" : "Choose or drop a file"}</b>
          <small>{spec.accepts.replaceAll(","," · ")} · 128 MiB total</small>
        </label>
        {!active && <button className="ghost-button" disabled={busy} onClick={()=>run(true)}>{join ? "Try two sample clips" : "Try sample"}</button>}
        <p className="video-converter__note">Files stay in your browser. The FFmpeg engine loads from jsDelivr on export. Use short files. Encoding stops after five minutes.{!gif && " The sample includes a soft tone."}</p>
      </div>
      <div className="video-converter__settings">
        <h2>{isSoundMode(mode) ? (join ? "Join settings" : output+" settings") : cut ? "Select a range" : join ? "Merge settings" : "MP4 settings"}</h2>
        <fieldset disabled={busy}>
          {cut && <>
            <div className="file-video__range">
              {(["start","end"] as const).map(side=><div key={side}>
                <label>
                {side==="start" ? "Start (s)" : "End (s)"}
                <input type="number" step="0.01" min="0" placeholder={side==="end" ? "To end" : "0"} value={options[side]} onChange={e=>change({[side]:e.target.value})}/>
                </label>
                {duration && <input aria-label={side+" marker"} type="range" min="0" max={duration} step="0.01" value={side==="start" ? start : end} onChange={e=>{
                  change({[side]:e.target.value});
                  const el = source();
                  if (el) el.currentTime = Number(e.target.value);
                }}/>}
              </div>)}
            </div>
            {active && <>
              <div className="file-video__range">
                <button className="hls-reset" onClick={()=>change({start:(source()?.currentTime ?? 0).toFixed(2)})}>Set start here</button>
                <button className="hls-reset" onClick={()=>change({end:(source()?.currentTime ?? 0).toFixed(2)})}>Set end here</button>
              </div>
              <button className="clip-preview" onClick={preview}>Play selection{length && length > 0 ? " · "+length+" s" : ""}</button>
            </>}
          </>}
          {isSoundMode(mode) ? <SoundSettings mode={mode} options={options} change={change} filename={active?.file.name} seconds={duration} sourceBytes={total} count={files.length}/> : audio ? <>
            <label>Fade in and out<select value={options.fade} onChange={e=>change({fade:Number(e.target.value)})}>
              <option value="0">Off</option>
              {[0.1,0.25,0.5,1].map(n=><option key={n} value={n}>{n} s each</option>)}
            </select></label>
            <label>MP3 bitrate<select value={options.bitrate} onChange={e=>change({bitrate:Number(e.target.value)})}>
              {[96,128,192,256,320].map(n=><option key={n} value={n}>{n} kbps</option>)}
            </select></label>
            <p>Play selection checks timing. Listen to the fades in the exported MP3.</p>
          </> : <>
            {gif && <label>Play animation<select value={options.repeats} onChange={e=>change({repeats:Number(e.target.value)})}>
              {[1,2,3,5].map(n=><option key={n} value={n}>{n===1 ? "Once" : n+" times"}</option>)}
            </select></label>}
            {cut && <label>Rotate video<select value={options.rotation} onChange={e=>change({rotation:e.target.value})}>
              <option value="none">Keep orientation</option><option value="right">90° clockwise</option>
              <option value="left">90° counterclockwise</option><option value="flip">180°</option>
            </select></label>}
            {join ? <label>Output frame<select value={options.frame} onChange={e=>change({frame:e.target.value})}>
              {["854x480","1280x720","480x854","720x1280","640x640"].map(f=><option key={f}>{f}</option>)}
            </select></label> : <label>Longest side<select value={options.edge} onChange={e=>change({edge:Number(e.target.value)})}>
              {[480,854,1280,1920].map(n=><option key={n} value={n}>{n} px</option>)}
            </select></label>}
            {!gif && <label className="file-video__mute"><input type="checkbox" checked={options.mute} onChange={e=>change({mute:e.target.checked})}/>Remove audio</label>}
            {join ? <p>{files.length} of 6 clips · {size(total)}. Choose at least two. Each clip fits inside the frame with black padding when needed.</p> :
              gif ? <p>Silent H.264 video at 25 fps. Transparency is lost. The source preview shows the original GIF.</p> :
              <p>H.264 video with AAC sound when present. The size limit applies to the longer edge.</p>}
          </>}
        </fieldset>
        <p role="status">{status}</p>
        {error && <p role="alert">{error}</p>}
        {busy ? <button className="primary-button" onClick={()=>job.current?.abort()}>Cancel</button> : result ? <>
          {audio ? <audio controls aria-label={output+" preview"} src={result.url}/> : <video playsInline controls aria-label="MP4 preview" src={result.url}/>}
          <a className="primary-button" download={filename+"."+output.toLowerCase()} href={result.url}>Download {output} · {size(result.size)}</a>
        </> : <button className="primary-button" disabled={!active || (join && files.length<2)} onClick={()=>run(false)}>{action}</button>}
        {active && !busy && <button className="hls-reset" onClick={()=>update([],0)}>Clear</button>}
      </div>
    </div>
  </section>;
}
