import { scale } from "./video-jobs.ts";

export const clipSpecs = {
  "gif-to-mp4": {
    accepts: ".gif", sample: ["xxf-loop.gif"], output: "MP4",
    features: ["GIF loop count", "Even dimensions", "H.264 playback"],
  },
  "video-cutter": {
    accepts: ".mp4,.mov,.m4v,.webm", sample: ["xxf-pattern.mp4"], output: "MP4",
    features: ["Start and end markers", "Selection preview", "Rotate or mute the clip"],
  },
  "mp3-cutter": {
    accepts: ".mp3", sample: ["xxf-tone.mp3"], output: "MP3",
    features: ["Audio range preview", "Fade in and out", "MP3 bitrate selection"],
  },
  "webm-to-mp4": {
    accepts: ".webm", sample: ["xxf-recording.webm"], output: "MP4",
    features: ["WebM to H.264", "Audio conversion to AAC", "Resolution limit"],
  },
  "merge-videos": {
    accepts: ".mp4,.mov,.m4v,.webm", sample: ["xxf-pattern.mp4","xxf-portrait.mp4"], output: "MP4",
    features: ["Clip reordering", "Landscape, square and portrait output", "Silent clip support"],
  },
};
export type ClipMode = keyof typeof clipSpecs;
export const clipModes = Object.keys(clipSpecs) as ClipMode[];
export const clipDefaults = {
  start: "0", end: "", fade: 0, bitrate: 192, rotation: "none", mute: false,
  frame: "854x480", repeats: 1, edge: 1280,
};
export type ClipOptions = typeof clipDefaults;
export type MediaInfo = { audio: boolean; seconds: number };

export function validateClips(mode: ClipMode, files: Pick<File,"size"|"name">[]) {
  const many = mode === "merge-videos";
  if (!files.length || files.length > (many ? 6 : 1)) throw new Error(many ? "Choose up to six clips." : "Choose a single file.");
  const extensions = clipSpecs[mode].accepts.split(",");
  if (files.some(f => !extensions.some(ext => f.name.toLowerCase().endsWith(ext))))
    throw new Error("Choose files ending in " + extensions.join(", ") + ".");
  if (files.some(f => !f.size) || files.reduce((n,f) => n + f.size,0) > 128 * 1024 * 1024)
    throw new Error("Select nonempty files totaling up to 128 MiB.");
}

export function range(o: ClipOptions, duration?: number) {
  const start = Number(o.start);
  const end = o.end === "" ? duration : Number(o.end);
  if (!Number.isFinite(start) || start < 0 || (duration && start >= duration))
    throw new Error("Choose a start inside the file.");
  if (end === undefined || !Number.isFinite(end) || end - start < 0.099999 || (duration && end > duration + 0.01))
    throw new Error("Set an end inside the file at least 0.1 seconds after the start.");
  return { start, end, length: Number((end-start).toFixed(4)) };
}

function demux(name: string) {
  return /\.webm$/i.test(name) ? "matroska" : "mov";
}
const videoCodec = ["-c:v","libx264","-preset","veryfast","-crf","22","-pix_fmt","yuv420p","-threads","1"];
const audioCodec = ["-c:a","aac","-b:a","128k","-ac","2"];
const strip = ["-map_metadata","-1","-map_chapters","-1"];
const finish = ["-movflags","+faststart","result.mp4"];

export function clipArgs(mode: Exclude<ClipMode,"merge-videos">, o: ClipOptions, name: string, seconds?: number) {
  const a = ["-hide_banner","-xerror"];
  if (mode === "gif-to-mp4") {
    if (![1,2,3,5].includes(o.repeats)) throw new Error("Choose a repeat count.");
    return [...a,"-stream_loop",String(o.repeats-1),"-ignore_loop","1","-f","gif","-i","source0",
      ...strip,"-an","-vf","fps=25," + scale(o.edge), ...videoCodec,...finish];
  }
  if (mode === "video-cutter" || mode === "mp3-cutter") {
    const r = range(o,seconds);
    a.push("-ss",String(r.start),"-t",String(r.length));
    if (mode === "mp3-cutter") {
      if (o.fade * 2 > r.length) throw new Error("Shorten the fades or select a longer clip.");
      a.push("-f","mp3","-i","source0",...strip,"-map","0:a:0","-vn");
      if (o.fade) a.push("-af","asetpts=PTS-STARTPTS,afade=t=in:d="+o.fade+",afade=t=out:st="+(r.length-o.fade).toFixed(4)+":d="+o.fade);
      return [...a,"-c:a","libmp3lame","-ac","2","-ar","44100","-b:a",o.bitrate+"k","result.mp3"];
    }
  }
  const turn = o.rotation === "right" ? "transpose=clock," : o.rotation === "left" ? "transpose=cclock," : o.rotation === "flip" ? "hflip,vflip," : "";
  return [...a,"-f",demux(name),"-i","source0",...strip,"-map","0:V:0","-vf",turn + scale(o.edge),
    ...videoCodec,...(o.mute ? ["-an"] : ["-map","0:a:0?",...audioCodec]),...finish];
}

// @ffmpeg/core 0.12.10 can leave ffprobe's return value at -1 even
// after writing a complete report. Require an actual video and duration.
export function trackInfo(code: number, report: string, index: number): MediaInfo {
  const bad = new Error("Could not read clip " + (index+1) + ". Use a finished recording with a video track and duration.");
  if (code !== 0 && code !== -1) throw bad;
  let parsed: {streams?:{codec_type:string;duration?:string}[]; format?:{duration?:string}};
  try { parsed = JSON.parse(report); } catch { throw bad; }
  if (!Array.isArray(parsed?.streams)) throw bad;
  const video = parsed.streams.find(s => s?.codec_type === "video");
  const seconds = Number(video?.duration) || Number(parsed.format?.duration);
  if (!video || !Number.isFinite(seconds) || seconds <= 0) throw bad;
  return { audio:parsed.streams.some(s=>s?.codec_type === "audio"), seconds };
}

export function mergeArgs(names: string[], info: MediaInfo[], o: ClipOptions) {
  if (names.length < 2 || names.length > 6 || names.length !== info.length) throw new Error("Choose two to six videos to merge.");
  if (!["854x480","480x854","640x640","1280x720","720x1280"].includes(o.frame)) throw new Error("Choose an output frame.");
  const dims = o.frame.replace("x",":");
  const sound = !o.mute && info.some(s => s.audio);
  const args = ["-hide_banner","-xerror","-filter_complex_threads","1"];
  const filters: string[] = [];
  let order = "";
  names.forEach((name,i) => {
    const {audio,seconds} = info[i];
    if (!Number.isFinite(seconds) || seconds <= 0) throw new Error("Clip " + (i+1) + " has no usable duration. Convert it to MP4 first.");
    args.push("-f",demux(name),"-i","source"+i);
    filters.push("["+i+":V:0]setpts=PTS-STARTPTS,fps=30,scale="+dims+":force_original_aspect_ratio=decrease:force_divisible_by=2,pad="+dims+":(ow-iw)/2:(oh-ih)/2,setsar=1,format=yuv420p[v"+i+"]");
    order += "[v"+i+"]";
    if (sound) {
      const input = audio ? "["+i+":a:0]aresample=48000,aformat=channel_layouts=stereo,apad" : "anullsrc=r=48000:cl=stereo";
      filters.push(input + ",atrim=duration="+seconds.toFixed(5)+",asetpts=PTS-STARTPTS[a"+i+"]");
      order += "[a"+i+"]";
    }
  });
  filters.push(order + "concat=n="+names.length+":v=1:a="+(sound ? "1[v][a]" : "0[v]"));
  return [...args,"-filter_complex",filters.join(";"),...strip,"-map","[v]",...videoCodec,
    ...(sound ? ["-map","[a]",...audioCodec] : ["-an"]),...finish];
}
