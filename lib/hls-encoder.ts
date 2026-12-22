export function hlsArgs(inputName: string, segmentDuration: string, quality: string) {
  if (!["4", "6", "10"].includes(segmentDuration) || !["18", "23", "28"].includes(quality))
    throw new Error("Unknown encoder preset.");
  return [
    "-protocol_whitelist",
    "file",
    "-i",
    inputName,
    "-map",
    "0:v:0",
    "-map",
    "0:a:0?",
    "-vf",
    "pad=ceil(iw/2)*2:ceil(ih/2)*2",
    "-force_key_frames",
    "expr:gte(t,n_forced*" + segmentDuration + ")",
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-crf",
    quality,
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    "-f",
    "hls",
    "-hls_time",
    segmentDuration,
    "-hls_playlist_type",
    "vod",
    "-hls_flags",
    "independent_segments",
    "-hls_segment_filename",
    "segment-%03d.ts",
    "playlist.m3u8",
  ];
}

// CLI example uses a fixed local filename, never the visitor's URL or file name.
export function hlsCommand(segmentDuration: string, quality: string) {
  const args = hlsArgs("input.mp4", segmentDuration, quality);
  return "ffmpeg " + args.map((arg) => (/[?()*%]/.test(arg) ? "'" + arg + "'" : arg)).join(" ");
}
