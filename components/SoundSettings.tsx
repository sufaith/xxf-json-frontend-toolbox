import { compressionRates, soundDefaults, soundFormat, type SoundMode } from "@/lib/audio-jobs";

type Settings = typeof soundDefaults & {bitrate:number};
type Props = {mode:SoundMode; options:Settings; change:(patch:Partial<Settings>)=>void; filename?:string; seconds?:number; sourceBytes:number; count:number};

export function SoundSettings({mode,options,change,filename,seconds,sourceBytes,count}:Props) {
  if(mode==="remove-audio-from-video") {
    const webm=/\.webm$/i.test(filename??"");
    return <>
      <label>Video encoding<select disabled={webm} value={options.copyVideo && !webm ? "copy" : "encode"} onChange={e=>change({copyVideo:e.target.value==="copy"})}>
        <option value="copy">Fast · Copy video</option><option value="encode">Compatible · H.264</option>
      </select></label>
      <p>{webm?"WebM uses H.264 conversion. ":options.copyVideo?"Fast keeps the original video codec. Switch to H.264 if playback fails. ":"H.264 limits the long edge to 1920 px. "}The exported MP4 contains one video stream. All audio and separate subtitle tracks are removed.</p>
    </>;
  }
  const join=mode==="audio-joiner";
  const wav=soundFormat(mode,options)==="WAV";
  const bytes=(seconds??0)*(wav?options.rate*options.channels*2:options.bitrate*125);
  return <>
    {join && <>
      <label>Output format<select value={wav?"WAV":"MP3"} onChange={e=>change({wav:e.target.value==="WAV"})}>
        <option>MP3</option><option>WAV</option>
      </select></label>
      <label>Gap between clips<select value={options.gap} onChange={e=>change({gap:Number(e.target.value)})}>
        {[0,0.5,1,2].map(n=><option key={n} value={n}>{n?n+" s":"No added gap"}</option>)}
      </select></label>
    </>}
    {wav ? <label>WAV sample rate<select value={options.rate} onChange={e=>change({rate:Number(e.target.value)})}>
      {[16000,44100,48000].map(n=><option key={n} value={n}>{n} Hz</option>)}
    </select></label> : <label>MP3 bitrate<select value={options.bitrate} onChange={e=>change({bitrate:Number(e.target.value)})}>
      {(mode==="mp3-compressor"?compressionRates:[96,128,192,256,320]).map(n=><option key={n} value={n}>{n} kbps</option>)}
    </select></label>}
    <label>Channels<select value={options.channels} onChange={e=>change({channels:Number(e.target.value)})}>
      <option value="2">Stereo</option><option value="1">Mono</option>
    </select></label>
    {mode==="mp3-compressor" && <p>{seconds ? "Original average ≈ "+Math.round(sourceBytes/seconds/125)+" kbps. " : ""}{bytes && bytes>=sourceBytes ? "This may increase the file size. Select a lower bitrate." : "Try 64 kbps for speech or 128 kbps for music. Compare the result with the original."}</p>}
    <p>{wav?"16-bit PCM WAV":"44.1 kHz MP3"} · {join?count+" of 6 clips. Select at least two.":bytes ? "Estimated size "+(bytes/1e6).toFixed(2)+" MB." : "Select a recording for a size estimate."} Audio output must fit below 128 MiB.</p>
  </>;
}
