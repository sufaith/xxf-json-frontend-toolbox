export const videoModes = ["mp4-to-mp3", "video-to-gif", "video-compressor", "mov-to-mp4"] as const;
export type VideoMode = typeof videoModes[number];

export const settings = {
  "mp4-to-mp3": { ext: "mp3", mime: "audio/mpeg", features: ["Audio trimming", "MP3 bitrate selection", "Audio preview"] },
  "video-to-gif": { ext: "gif", mime: "image/gif", features: ["Clip selection", "Frame rate and image size", "Loop preview"] },
  "video-compressor": { ext: "mp4", mime: "video/mp4", features: ["MP4 compression", "Resolution and target size", "File size comparison"] },
  "mov-to-mp4": { ext: "mp4", mime: "video/mp4", features: ["H.264 conversion", "Fast stream copy", "MP4 playback check"] },
};

export const defaults = {
  start: "0", duration: "", bitrate: 192, pixels: 480, fps: 10,
  quality: 28, edge: 1280, target: "", mute: false, copy: false,
};
export type Options = typeof defaults;
export function initial(mode: VideoMode) {
  return { ...defaults, duration: mode === "video-to-gif" ? "3" : "" };
}

export function checkVideo(file: Pick<File, "name" | "size">, mode: VideoMode) {
  if (!(mode === "mov-to-mp4" ? /\.mov$/i : /\.(mov|mp4|m4v)$/i).test(file.name))
    throw new Error(mode === "mov-to-mp4" ? "Choose a .mov video." : "Choose an MP4, M4V or MOV video.");
  if (!file.size || file.size > 128 * 1024 * 1024) throw new Error("Choose a nonempty recording up to 128 MiB.");
}

// Cap the longer edge in either orientation and keep both dimensions even.
export function scale(edge: number) {
  return "scale=w='min(iw," + edge + ")':h='min(ih," + edge + ")':force_original_aspect_ratio=decrease:force_divisible_by=2";
}

export function jobArgs(mode: VideoMode, o: Options, seconds?: number) {
  const args = ["-hide_banner", "-xerror"];
  const gif = mode === "video-to-gif";
  const audio = mode === "mp4-to-mp3";
  const start = Number(o.start), length = Number(o.duration);
  if (gif || audio) {
    if (!Number.isFinite(start) || start < 0 || (seconds && start >= seconds)) throw new Error("Choose a start time inside the recording.");
    if ((gif || o.duration) && (!Number.isFinite(length) || length < 0.1 || (gif && length > 10)))
      throw new Error(gif ? "Choose a GIF duration from 0.1 to 10 seconds." : "Enter a positive length or clear it for the rest of the recording.");
    args.push("-ss", String(start));
    if (length) args.push("-t", String(length));
  }
  args.push("-f", "mov", "-i", "source", "-map_metadata", "-1", "-map_chapters", "-1");
  if (audio) return [...args, "-map", "0:a:0", "-vn", "-c:a", "libmp3lame", "-ac", "2", "-ar", "44100", "-b:a", o.bitrate + "k", "result.mp3"];
  args.push("-map", "0:V:0");
  if (gif) {
    const palette = "fps=" + o.fps + "," + scale(o.pixels) + ",split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer";
    return [...args, "-an", "-vf", palette, "-loop", "0", "result.gif"];
  }
  const compress = mode === "video-compressor";
  const mute = compress && o.mute;
  if (mute) args.push("-an");
  else args.push("-map", "0:a:0?");
  if (!compress && o.copy) args.push("-c", "copy");
  else {
    const edge = compress ? o.edge : 1920;
    args.push("-vf", scale(edge), "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-threads", "1");
    if (compress && o.target) {
      if (!seconds || !Number.isFinite(seconds)) throw new Error("Target size needs a readable duration. Clear the MB field to use quality settings.");
      const mb = Number(o.target);
      const rate = Math.floor(mb * 8000 * 0.94 / seconds) - (mute ? 0 : 96);
      if (!Number.isFinite(mb) || mb <= 0 || mb > 128 || rate < 80) throw new Error("Try a larger target up to 128 MB or clear it to use quality settings.");
      args.push("-b:v", Math.min(12000, rate) + "k");
    } else args.push("-crf", String(compress ? o.quality : 21));
    if (!mute) args.push("-c:a", "aac", "-ac", "2", "-b:a", compress ? "96k" : "160k");
  }
  return [...args, "-movflags", "+faststart", "result.mp4"];
}
