import type { ToolEditorial } from "./tool-editorial";
import type { ToolExample } from "./tool-examples";
import type { ToolVerification } from "./tool-verification";

const check = {reviewed:"2026-12-23", level:"Manual"} as const;
const local = "Keep the source until you have checked the download. The browser needs working memory beyond the file size. Input is limited to 128 MiB total.";

export const clipEditorial: Record<string,ToolEditorial> = {
  "gif-to-mp4": {
    overview:["The play count determines how many copies of the animation go into the video. This is useful when a slide or video player stops after a single play."],
    steps:["Select the animated GIF or open the two-second sample.", "Choose a play count and the maximum length of the longer edge.", "Convert to MP4. Watch through the final frame and check the duration before downloading."],
    sections:[
      {id:"repeat",heading:"Turn one GIF loop into a longer video",paragraphs:["A two-second GIF played three times gives about six seconds of video. A pause baked into the GIF appears at every join. Watch each repeat before adding it to a presentation."],toolSlugs:[]},
      {id:"timing",heading:"Adjust the start or finish",paragraphs:["Save a longer version first, then cut the MP4 at the desired end time. For a GIF made from an original video, trimming that original can preserve more detail."],toolSlugs:["video-cutter","video-to-gif"]},
    ],
    useCases:["Repeat an interface demonstration in a slideshow.", "Prepare a silent clip for a video-only form."],
    notes:["Output is opaque and silent. Very short frame delays can change when sampled at 25 fps.",local],
    guideSlugs:["convert-gif-to-looping-mp4","make-a-gif-from-video"],
  },
  "video-cutter": {
    overview:["Use the player to find a scene and the two markers to refine its boundaries. The export keeps the time between the markers and encodes a new H.264 MP4."],
    steps:["Choose an MP4, M4V, MOV or WebM and pause at the first frame to keep.", "Set the start and end positions in seconds, then play the selection to check timing.", "Choose rotation and sound settings. Cut the video and review the exported MP4."],
    sections:[
      {id:"silent",heading:"Share the final clip with captions",paragraphs:["Generate timed captions after trimming so they match the new timeline. If you need to remove the recording’s sound, keep the caption file and make a separate silent MP4."],toolSlugs:["video-to-subtitles","remove-audio-from-video"]},
      {id:"middle",heading:"Remove a section in the middle",paragraphs:["To remove seconds 8 to 12 from a 20-second video, save 0 to 8 first. Keep the source open and change the markers to 12 and 20. Save that second clip separately and join both in order."],toolSlugs:["merge-videos"]},
      {id:"size",heading:"Trim an MP4 before sharing",paragraphs:["Keep the moments that explain the issue. Remove waiting time at the beginning and end, then check the download size. Use a compression target if the upload form still rejects the clip."],toolSlugs:["video-compressor"]},
    ],
    useCases:["Share one step of a screen recording.", "Rotate a sideways phone clip and remove its sound."],
    notes:["The source player previews timing. Rotation, resizing and muting appear on export. A cut can shift slightly at a frame boundary.",local],
    guideSlugs:["trim-video-by-time","merge-videos-different-sizes"],
  },
  "mp3-cutter": {
    overview:["Listen to the original and choose two timestamps. Short fades can soften abrupt changes when a clip begins or ends in the middle of a sustained sound."],
    steps:["Open a local MP3 and pause where the excerpt should start.", "Set both markers and play the selection. For a clean ending, leave a little silence after the last word.", "Choose a fade duration and bitrate. Cut MP3, listen to the saved version and download it."],
    sections:[
      {id:"assemble",heading:"Join several saved excerpts",paragraphs:["Download each range under a distinct name and arrange the files in Audio Joiner. If you have a WAV original, use WAV to MP3 for a listening copy."],toolSlugs:["audio-joiner","wav-to-mp3"]},
      {id:"ringtone",heading:"Cut a short ringtone from an MP3",paragraphs:["Find the first beat and add the desired length to its timestamp. A clip starting at 12.5 seconds needs an end of 32.5 for a 20-second result. Check the format your phone accepts."],toolSlugs:[]},
      {id:"voice",heading:"Clip speech from a video",paragraphs:["Use MP4 to MP3 to take the audio from a video. If you only need a timed extract, set the range there to avoid a second audio encode. Use this cutter to add fades to an existing MP3."],toolSlugs:["mp4-to-mp3"]},
    ],
    useCases:["Trim a voice memo to one answer.", "Prepare a ringtone from your own recording."],
    notes:["Each fade fits inside the selection. Both fades combined must fit within its length. MP3 re-encoding can add small timing differences.",local],
    guideSlugs:["cut-mp3-with-fades","extract-audio-from-mp4"],
  },
  "webm-to-mp4": {
    overview:["A .webm recording made in a browser can fail in a presentation tool that expects H.264. This converter creates a new MP4 from the first video stream and optional sound."],
    steps:["Choose your WebM screen capture or the VP8 sample.", "Pick the longest side. Leave Remove audio off to include the first audio track.", "Convert and check text clarity, playback near the end and sound before sharing."],
    sections:[
      {id:"recording",heading:"Convert a browser screen recording",paragraphs:["For small code or interface text, try a 1920 px cap. Open the final MP4 at its intended display size. Use the 854 px cap for a compact preview if fine detail matters less."],toolSlugs:["video-compressor"]},
      {id:"excerpt",heading:"Save just one section of a WebM",paragraphs:["If the source has a readable timeline, you can open it directly in Video Cutter. This lets you cut the useful part and create an MP4 in one pass."],toolSlugs:["video-cutter"]},
    ],
    useCases:["Prepare a browser recording for a presentation.", "Remove background audio before sharing a recording."],
    notes:["Incomplete or damaged recordings may fail. The output uses H.264 and optional AAC, with no transparent channel.",local],
    guideSlugs:["convert-webm-recording-to-mp4","trim-video-by-time"],
  },
  "merge-videos": {
    overview:["Join clips in a single timeline even if some are vertical or silent. The output frame stays the same size throughout. Each clip is scaled to fit inside it."],
    steps:["Choose two to six files together or add them one at a time.", "Select a filename to preview it. Move clips with the arrows and remove unwanted takes.", "Choose the output frame, merge the clips and play across every join before downloading."],
    sections:[
      {id:"orientation",heading:"Combine vertical and horizontal videos",paragraphs:["Choose 480x854 for a vertical phone preview or 1280x720 for a wide display. Try a square frame if the project uses both shapes equally. Padding keeps the edges of each clip visible."],toolSlugs:[]},
      {id:"sequence",heading:"Join two MP4 files without a pause",paragraphs:["The merger places clips back to back. Trim dead time at the end of the first file and the beginning of the next before adding them. For consecutive MPEG-TS segments from one recording, use the TS merger."],toolSlugs:["video-cutter","ts-to-mp4"]},
    ],
    useCases:["Join a narrated introduction to a silent demonstration.", "Assemble several takes from different cameras."],
    notes:["Use finished clips with readable durations. Video is re-encoded at 30 fps. Each clip uses its first audio track when available.",local],
    guideSlugs:["merge-videos-different-sizes","trim-video-by-time"],
  },
};

export const clipExamples: Record<string,ToolExample> = {
  "gif-to-mp4":{scenario:"Set the two-second pattern to three plays.",observation:"Look for three passes and a duration near six seconds. The original GIF preview can keep looping independently."},
  "video-cutter":{scenario:"Set the sample start to 1 and end to 4. Rotate the video clockwise.",observation:"The previewed source range lasts three seconds. The exported clip should be taller than it is wide."},
  "mp3-cutter":{scenario:"Select seconds 1 through 4 and add a quarter-second fade at each end.",observation:"The tone should rise gently, stay steady and die away within a three-second selection."},
  "webm-to-mp4":{scenario:"Convert the three-second WebM sample with sound enabled.",observation:"Check for moving shapes, the tone and an MP4 duration close to three seconds."},
  "merge-videos":{scenario:"Open both sample clips and move the portrait clip to the top.",observation:"The two-second silent portrait should play before the five-second color pattern with a tone."},
};

export const clipVerification: Record<string,ToolVerification> = {
  "gif-to-mp4":{...check, method:"Export the two-second sample with three plays and check the total duration and video dimensions.",invariant:"Three passes of the test animation produce approximately six seconds of silent MP4.",boundary:"A video player set to repeat can keep playing beyond the encoded duration."},
  "video-cutter":{...check,method:"Select seconds one through four in the sample and export with a clockwise quarter turn.",invariant:"The exported MP4 lasts about three seconds and has portrait dimensions.",boundary:"Browser preview timing may differ slightly from the final frame boundary."},
  "mp3-cutter":{...check,method:"Cut the middle three seconds of the sample with short fades and inspect the resulting audio duration.",invariant:"Both fades fit inside the three seconds selected from the five-second tone.",boundary:"Some players include codec padding when reporting the playback duration."},
  "webm-to-mp4":{...check,method:"Convert the VP8 and Opus sample with sound enabled and inspect the resulting MP4 playback.",invariant:"The H.264 output keeps approximately three seconds of video and an AAC soundtrack.",boundary:"A recorder that stopped unexpectedly may leave an unreadable WebM file."},
  "merge-videos":{...check,method:"Move the silent portrait sample ahead of the landscape sample and export the ordered clips.",invariant:"The two recordings share one frame size and a timeline near seven seconds.",boundary:"The merger needs a usable duration for each input to align silent sections."},
};
