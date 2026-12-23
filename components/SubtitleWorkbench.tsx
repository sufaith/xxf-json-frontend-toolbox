"use client";

import { useEffect, useRef, useState } from "react";
import { captionError, serializeCues, type Cue, type CaptionFormat } from "@/lib/subtitles";
import { transcribe } from "@/lib/transcribe";

function Downloads({cues,base}:{cues:Cue[]; base:string}) {
  return <div className="caption-downloads">{(["srt","vtt","txt"] as CaptionFormat[]).map(format=>
    <a key={format} className={format==="srt"?"primary-button":"ghost-button"} download={base+"."+format}
      href={"data:"+(format==="vtt"?"text/vtt":"text/plain")+";charset=utf-8,"+encodeURIComponent(serializeCues(cues,format))}>
      Download {format.toUpperCase()}
    </a>)}</div>;
}

export function SubtitleWorkbench({name,description}:{name:string;description:string}) {
  const [source,setSource] = useState<{file:File;url:string}>();
  const [language,setLanguage] = useState("");
  const [duration,setDuration] = useState<number>();
  const [cues,setCues] = useState<Cue[]>([]);
  const [status,setStatus] = useState("");
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const player = useRef<HTMLVideoElement>(null);
  const draftTrack = useRef<{media:HTMLVideoElement;track:TextTrack}|null>(null);
  const job = useRef<AbortController|null>(null);
  const stop = useRef<number | undefined>(undefined);
  useEffect(()=>()=>{ if(source) URL.revokeObjectURL(source.url); },[source]);
  useEffect(()=>()=>job.current?.abort(),[]);
  const problem = captionError(cues,duration);
  useEffect(()=>{
    const media = player.current;
    if (!media || !cues.length || problem || typeof VTTCue === "undefined") return;
    if (draftTrack.current?.media !== media) {
      draftTrack.current = {media,track:media.addTextTrack("captions","Draft captions")};
    }
    const {track} = draftTrack.current;
    const items = cues.map(c=>new VTTCue(Number(c.start),Number(c.end),
      c.text.trim().replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")));
    for (const item of items) track.addCue(item);
    track.mode="showing";
    return ()=>{for (const item of items) track.removeCue(item);};
  },[source,cues,problem]);
  const base = source?.file.name.replace(/\.[^.]+$/,"") || "captions";

  function load(file?:File) {
    if (file && (!/\.(mp4|mov|m4v|webm)$/i.test(file.name) || !file.size || file.size>128*1024*1024)) {
      setError("Choose an MP4, MOV, M4V or WebM video up to 128 MiB.");
      return;
    }
    draftTrack.current = null;
    stop.current = undefined;
    setSource(file ? {file,url:URL.createObjectURL(file)} : undefined);
    setDuration(undefined);
    setError("");
    setStatus("");
    setCues([]);
  }

  async function run(sample:boolean) {
    if (job.current) return;
    if (!sample && cues.length && !window.confirm("Replace your current captions with a new transcript?")) return;
    player.current?.pause();
    const controller = new AbortController();
    const {signal} = controller;
    job.current = controller;
    setBusy(true);
    setError("");
    try {
      if (sample) {
        setStatus("Loading sample…");
        const response = await fetch("/samples/xxf-speech.mp4",{signal});
        if (!response.ok) throw new Error("Could not load the sample.");
        const data = await response.blob();
        signal.throwIfAborted();
        load(new File([data],"xxf-speech.mp4",{type:"video/mp4"}));
        setLanguage("english");
      } else if (source) {
        if (duration && duration>300.1) throw new Error("Trim the video to five minutes or less for automatic captions.");
        const result = await transcribe(source.file,language,signal,setStatus);
        signal.throwIfAborted();
        if (duration && +result[result.length-1].end > duration) result[result.length-1].end=String(+duration.toFixed(3));
        setCues(result);
        setStatus("Draft ready. Review the words and timing before saving.");
      }
    } catch(e) {
      setStatus(signal.aborted?"Cancelled.":"");
      if (!signal.aborted) setError(e instanceof Error ? e.message : "Could not transcribe this video.");
    } finally {
      job.current = null;
      setBusy(false);
    }
  }

  function edit(index:number,patch:Partial<Cue>) {
    setCues(cues.map((c,i)=>i===index?{...c,...patch}:c));
  }
  function add() {
    const start = Math.max(+(cues.at(-1)?.end || 0),Number((player.current?.currentTime || 0).toFixed(3)));
    const end = Math.min(duration??Infinity,start+3);
    if (start>=end) { setError("Shorten the last caption or split it to make space."); return; }
    setError("");
    setCues([...cues,{start:String(start),end:String(+end.toFixed(3)),text:""}]);
  }
  function split(index:number) {
    const cue = cues[index];
    const mid = (+cue.start + +cue.end)/2;
    const current = player.current?.currentTime ?? 0;
    const point = current>+cue.start+0.05 && current<+cue.end-0.05 ? current : mid;
    const words = cue.text.trim().split(/\s+/);
    const tokens = words.length>1 ? words : Array.from(cue.text.trim());
    const at = Math.max(1,Math.min(tokens.length-1,Math.round(tokens.length*(point-Number(cue.start))/(Number(cue.end)-Number(cue.start)))));
    const sep = words.length>1?" ":"";
    const time = String(+point.toFixed(3));
    setCues([...cues.slice(0,index),{...cue,end:time,text:tokens.slice(0,at).join(sep)},
      {...cue,start:time,text:tokens.slice(at).join(sep)},...cues.slice(index+1)]);
    setError("");
  }
  function play(c:Cue) {
    const el = player.current;
    if (!el) return;
    el.scrollIntoView({block:"nearest"});
    el.currentTime = Number(c.start);
    stop.current = Number(c.end);
    void el.play().catch(()=>setError("Playback unavailable. Check the source video."));
  }

  return <section className="video-converter-workbench hls-export file-video subtitle-tool" aria-label="Video subtitle workspace">
    <header className="utility-workbench__hero">
      <div><h1>{name}</h1><p>{description}</p></div>
      <span className="video-converter__engine">SRT · VTT · TXT</span>
    </header>
    <div className="video-converter__layout">
      <div className="video-source">
        {source ? <>
          <video ref={player} key={source.url} controls playsInline src={source.url} aria-label="Source video"
            onLoadedMetadata={e=>{if (Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration);}}
            onTimeUpdate={e=>{if (stop.current!=null && e.currentTarget.currentTime>=stop.current) {
              e.currentTarget.pause(); stop.current=undefined;
            }}} onPause={()=>{stop.current=undefined;}}/>
          <div className="file-video__info"><b>{source.file.name}</b><span>{duration && Number(duration.toFixed(2))+" s · "}{(source.file.size/1e6).toFixed(2)} MB</span></div>
        </> : <>
          <label className="video-converter__dropzone" onDragOver={e=>e.preventDefault()} onDrop={e=>{
            e.preventDefault();if(!busy && e.dataTransfer.files[0]) load(e.dataTransfer.files[0]);
          }}>
            <input type="file" disabled={busy} accept=".mp4,.mov,.m4v,.webm" onChange={e=>{if(e.target.files?.[0]) load(e.target.files[0]);e.target.value="";}}/>
            <span className="video-converter__drop-icon" aria-hidden="true">+</span>
            <b>Choose or drop a video</b><small>MP4, MOV, M4V or WebM · 128 MiB · up to 5 minutes</small>
          </label>
          <button className="ghost-button" disabled={busy} onClick={()=>run(true)}>Try speech sample</button>
        </>}
        <p className="video-converter__note">Files stay in your browser. Automatic captions load FFmpeg and the speech engine from jsDelivr, plus Whisper Tiny from Hugging Face. Expect a large first download and slower processing on phones. Manual entry skips these downloads.</p>
        <p className="video-converter__note">English sample audio from <a className="video-demo-link" href="https://github.com/ggml-org/whisper.cpp/tree/master/samples">whisper.cpp · JFK speech</a>.</p>
      </div>
      <div className="video-converter__settings">
        <h2>Generate captions</h2>
        <fieldset disabled={busy}>
          <label>Spoken language<select value={language} onChange={e=>setLanguage(e.target.value)}>
            <option value="">Auto detect</option>
            {["English","Chinese","Spanish","French","German","Japanese","Korean","Italian","Portuguese","Hindi","Arabic","Russian"].map(l=>
              <option key={l} value={l.toLowerCase()}>{l}</option>)}
          </select></label>
        </fieldset>
        <p>Speech recognition can miss names, numbers and pauses. Download a separate subtitle file or a plain transcript.</p>
        <p role="status">{status}</p>
        {error && <p role="alert">{error}</p>}
        {busy ? <button className="primary-button" onClick={()=>job.current?.abort()}>Cancel</button> : <>
          <button className="primary-button" disabled={!source} onClick={()=>run(false)}>Generate subtitles</button>
          {source && <>
            <button className="clip-preview" onClick={add}>Add caption manually</button>
            <button className="hls-reset" onClick={()=>{if(!cues.length||window.confirm("Clear this video and all current captions?")) load();}}>Clear</button>
          </>}
        </>}
      </div>
    </div>
    {!!cues.length && <section aria-label="Caption editor" className="caption-edit">
      <h2>Review captions · {cues.length}</h2>
      <p>Times are in seconds. Pause inside a caption to split at the playhead, or split in half. Check both lines after splitting.</p>
      <fieldset disabled={busy}>
        {cues.map((c,i)=><div className="caption-row" key={i}>
          <b>#{i+1}</b>
          {(["start","end"] as const).map(k=><label key={k}>{k==="start"?"Start":"End"} (s)
            <input type="number" min="0" step="0.001" value={c[k]} onChange={e=>edit(i,{[k]:e.target.value})}/>
          </label>)}
          <label>Caption {i+1}<textarea rows={2} value={c.text} onChange={e=>edit(i,{text:e.target.value})}/></label>
          <div>
            <button disabled={!!problem} onClick={()=>play(c)}>Play</button>
            <button disabled={!!problem|| +c.end - +c.start < 0.1 || c.text.trim().length<2} onClick={()=>split(i)}>Split</button>
            <button onClick={()=>setCues(cues.filter((_,j)=>j!==i))}>Delete</button>
          </div>
        </div>)}
        <button className="ghost-button" disabled={!!problem} onClick={add}>Add next caption</button>
      </fieldset>
      {problem ? <p role="alert">{problem}</p> : <Downloads cues={cues} base={base}/>}
    </section>}
  </section>;
}
