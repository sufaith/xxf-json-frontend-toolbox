"use client";

import { useEffect, useRef, useState } from "react";
import { transcriptSpecs, transcriptText, passageAt, timeLabel, type TranscriptMode } from "@/lib/transcript";
import { transcribe } from "@/lib/transcribe";
import type { Cue } from "@/lib/subtitles";

type Props = {mode:TranscriptMode; name:string; description:string; action:string};

export function TranscriptWorkbench({mode,name,description,action}:Props) {
  const {accepts,sample,kind}=transcriptSpecs[mode];
  const formats=accepts.replaceAll(".","").toUpperCase().replaceAll(",",", ");
  const [source,setSource]=useState<{file:File;url:string}>();
  const [duration,setDuration]=useState<number>();
  const [start,setStart]=useState("0");
  const [length,setLength]=useState("300");
  const [next,setNext]=useState<number>();
  const [language,setLanguage]=useState("");
  const [lines,setLines]=useState<Cue[]>([]);
  const [timed,setTimed]=useState(false);
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState("");
  const [error,setError]=useState("");
  const [copied,setCopied]=useState("");
  const player=useRef<HTMLMediaElement|null>(null);
  const job=useRef<AbortController|null>(null);
  const stop=useRef<number|undefined>(undefined);
  const frame=useRef(0);
  useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
  useEffect(()=>()=>{if(source) URL.revokeObjectURL(source.url);},[source]);
  useEffect(()=>()=>job.current?.abort(),[]);
  const text=transcriptText(lines,timed);
  const base=source?.file.name.replace(/\.[^.]+$/,"") || "transcript";

  function load(file?:File) {
    if(file && (!accepts.split(",").some(ext=>file.name.toLowerCase().endsWith(ext)) || !file.size || file.size>128*1024*1024)){
      setError("Choose a nonempty "+formats+" file up to 128 MiB.");
      return;
    }
    setSource(file?{file,url:URL.createObjectURL(file)}:undefined);
    setDuration(undefined);
    setLines([]);
    setNext(undefined);
    setStart("0");
    setLength("300");
    setCopied("");
    setError("");
    setStatus("");
    setLanguage("");
    stop.current=undefined;
  }

  async function run(task:"sample"|"replace"|"append") {
    if(job.current) return;
    if(task==="replace" && lines.length && !window.confirm("Replace this transcript after the new pass succeeds?")) return;
    const controller=new AbortController();
    const {signal}=controller;
    job.current=controller;
    player.current?.pause();
    setBusy(true);
    setError("");
    setCopied("");
    try {
      if(task==="sample") {
        setStatus("Loading sample…");
        const response=await fetch("/samples/"+sample,{signal});
        if(!response.ok) throw new Error("Sample unavailable. Try a local file.");
        const data=await response.blob();
        signal.throwIfAborted();
        load(new File([data],sample,{type:data.type}));
        setLanguage("english");
      } else if(source) {
        const append=task==="append";
        const passage=passageAt(append?String(next):start,length,duration);
        const result=await transcribe(source.file,language,signal,setStatus,passage);
        signal.throwIfAborted();
        setLines(append?[...lines,...result]:result);
        const end=+(passage.start+passage.length).toFixed(3);
        setNext(duration && end<duration-0.1 ? end : undefined);
        setStatus("Draft ready below. Check names, numbers and section breaks.");
      }
    } catch(e) {
      setStatus(signal.aborted?"Cancelled.":"");
      if(!signal.aborted) setError(e instanceof Error ? e.message : "Could not transcribe this file.");
    } finally {
      job.current=null;
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("Copied.");
    } catch {
      setCopied("Clipboard unavailable. Download the text instead.");
    }
  }

  function replay(line:Cue) {
    const el=player.current;
    if(!el) return;
    cancelAnimationFrame(frame.current);
    stop.current=+line.end;
    el.currentTime=+line.start;
    const check=()=>{
      if(stop.current===undefined || el.paused) return;
      if(el.currentTime>=stop.current) {
        stop.current=undefined;
        el.pause();
      } else frame.current=requestAnimationFrame(check);
    };
    void el.play().then(check).catch(()=>setError("Playback unavailable in this browser. Check the source in another player."));
  }
  const media={
    controls:true, src:source?.url, preload:"metadata",
    ref:(el:HTMLMediaElement|null)=>{player.current=el;},
    onLoadedMetadata:(e:React.SyntheticEvent<HTMLMediaElement>)=>{
      if(Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration);
    },
    onTimeUpdate:(e:React.SyntheticEvent<HTMLMediaElement>)=>{
      if(stop.current!==undefined && e.currentTarget.currentTime>=stop.current) {
        stop.current=undefined;
        e.currentTarget.pause();
      }
    },
    onPause:()=>{stop.current=undefined;},
    onError:()=>setStatus("Preview unavailable. You can still try transcription."),
  };
  return <section className="video-converter-workbench hls-export file-video clip-editor" aria-label={name+" workspace"}>
    <header className="utility-workbench__hero">
      <div><h1>{name}</h1><p>{description}</p></div>
      <span className="video-converter__engine">LOCAL · TXT</span>
    </header>
    <div className="video-converter__layout">
      <div className="video-source">
        {source ? <>
          {kind==="audio"?<audio aria-label="Source audio" {...media}/>:<video aria-label="Source video" playsInline {...media}/>}
          <div className="file-video__info"><b>{source.file.name}</b><span>{duration && timeLabel(duration)+" · "}{(source.file.size/1e6).toFixed(2)} MB</span></div>
        </>:<>
          <label className="video-converter__dropzone" onDragOver={e=>e.preventDefault()} onDrop={e=>{
            e.preventDefault();
            if(!busy && e.dataTransfer.files[0]) load(e.dataTransfer.files[0]);
          }}>
            <input type="file" disabled={busy} accept={accepts} onChange={e=>{if(e.target.files?.[0]) load(e.target.files[0]);e.target.value="";}}/>
            <span className="video-converter__drop-icon" aria-hidden="true">+</span>
            <b>Choose or drop {kind==="audio"?"an audio file":"a video"}</b>
            <small>{formats} · 128 MiB · 5 minutes per pass</small>
          </label>
          <button className="ghost-button" disabled={busy} onClick={()=>run("sample")}>Try speech sample</button>
        </>}
        <p className="video-converter__note">Files stay in your browser. The first transcription downloads FFmpeg and the speech engine from jsDelivr and Whisper Tiny from Hugging Face. This may take a few minutes.</p>
        <p className="video-converter__note">English sample audio from <a className="video-demo-link" href="https://github.com/ggml-org/whisper.cpp/tree/master/samples">whisper.cpp · JFK speech</a>.</p>
      </div>
      <div className="video-converter__settings">
        <h2>Speech to text</h2>
        <fieldset disabled={busy}>
          <label>Spoken language<select value={language} onChange={e=>setLanguage(e.target.value)}>
            <option value="">Auto detect</option>
            {["English","Chinese","Spanish","French","German","Japanese","Korean","Italian","Portuguese","Hindi","Arabic","Russian"].map(l=>
              <option key={l} value={l.toLowerCase()}>{l}</option>)}
          </select></label>
          <div className="file-video__range">
            <label>Start (s)<input type="number" min="0" step="0.1" value={start} onChange={e=>setStart(e.target.value)}/></label>
            <label>Length (s)<input type="number" min="1" max="300" value={length} onChange={e=>setLength(e.target.value)}/></label>
          </div>
          {source && <button className="clip-preview" onClick={()=>setStart((player.current?.currentTime??0).toFixed(1))}>Set start here</button>}
        </fieldset>
        <p>Process up to 300 seconds or the end of the file. Choose a pause between sentences to avoid cutting words. {kind==="video"?"Only the first audio track is transcribed.":"Check overlapping voices by ear."}</p>
        <p role="status">{status}</p>
        {error && <p role="alert">{error}</p>}
        {busy ? <button className="primary-button" onClick={()=>job.current?.abort()}>Cancel</button> : <>
          {next!==undefined && <button className="primary-button" onClick={()=>run("append")}>Append from {timeLabel(next)}</button>}
          <button className={next===undefined?"primary-button":"clip-preview"} disabled={!source} onClick={()=>run("replace")}>{lines.length?"Replace transcript":action}</button>
          {source && <button className="hls-reset" onClick={()=>{if(!lines.length||window.confirm("Clear this recording and transcript?")) load();}}>Clear</button>}
        </>}
      </div>
    </div>
    {!!lines.length && <section className="caption-edit" aria-label="Transcript editor">
      <h2>Review transcript</h2>
      <p>Replay each passage, especially where sections meet, and correct any missed or repeated words. Blank lines are omitted. Save before closing the tab.</p>
      <fieldset disabled={busy}>
        {lines.map((line,i)=><div className="caption-row transcript-line" key={i}>
          <button onClick={()=>replay(line)}>Play {timeLabel(+line.start)}</button>
          <textarea rows={3} aria-label={"Passage "+(i+1)} value={line.text} onChange={e=>{
            setLines(lines.map((l,j)=>j===i?{...l,text:e.target.value}:l));setCopied("");
          }}/>
        </div>)}
        <label className="file-video__mute"><input type="checkbox" checked={timed} onChange={e=>{setTimed(e.target.checked);setCopied("");}}/>Include timestamps</label>
      </fieldset>
      <div className="caption-downloads">
        <button className="ghost-button" disabled={!text||busy} onClick={copy}>Copy text</button>
        {text && !busy && <a className="primary-button" download={base+"-transcript.txt"} href={"data:text/plain;charset=utf-8,"+encodeURIComponent(text+"\n")}>Download TXT</a>}
      </div>
      <p role="status">{copied}</p>
    </section>}
  </section>;
}
