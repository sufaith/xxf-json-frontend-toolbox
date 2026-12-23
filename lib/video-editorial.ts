import type { ToolEditorial } from "./tool-editorial";
import type { ToolVerification } from "./tool-verification";
import type { ToolExample } from "./tool-examples";

const reviewed = "2026-12-23";
const privacy = "Select one file up to 128 MiB. Processing stays in this tab. The FFmpeg engine loads from jsDelivr, and large clips may exceed available browser memory.";

export const videoEditorial: Record<string, ToolEditorial> = {
  "mp4-to-mp3": {
    overview: ["Use this video to MP3 converter to save a recording for listening. The size estimate updates when you change the bitrate or shorten the excerpt."],
    steps: ["Choose a video with sound or try the five-second sample.", "Play to the first word, pause and set the start at the playhead. Set a length in seconds or leave it blank.", "Pick the bitrate, convert to MP3 and listen to both ends before downloading."],
    sections: [
      {id:"pcm",heading:"Prepare the audio for an editor",paragraphs:["For an editor that only accepts PCM, choose the matching sample rate when converting a saved MP3 to WAV. To capture the spoken words as text, make subtitles directly from the video."],toolSlugs:["mp3-to-wav","video-to-subtitles"]},
      {id:"fade",heading:"Add a fade to a saved MP3",paragraphs:["Download the audio and open it in MP3 Cutter. Leave a short margin before the first word and after the last one so the fades have room."],toolSlugs:["mp3-cutter"]},
      {id:"clip", heading:"Extract audio from the middle of a video", paragraphs:["For a 12-second quote starting at 1 minute 15 seconds, enter 75 for Start and 12 for Length. If you hear a clipped consonant, move the start back a fraction of a second and extend the length by the same amount."], toolSlugs:[]},
      {id:"soundtrack", heading:"Keep a picture with the sound", paragraphs:["When the visuals explain a speaker’s point, send a smaller MP4. Leave Remove audio unchecked so the viewer can follow the demonstration."], toolSlugs:["video-compressor"]},
    ],
    useCases:["Save a lecture excerpt for revision.", "Listen to a recorded interview without replaying the picture."],
    notes:["The output uses the first audio stream and is encoded as stereo MP3. Keep the original recording for editing.", privacy],
    guideSlugs:["extract-audio-from-mp4","reduce-video-file-size"],
  },
  "video-to-gif": {
    overview:["A clear loop shows one change, such as a menu opening. A short silent GIF works well in a bug report or a help article when the reader can see the action at its displayed size."],
    steps:["Pick a video or try the moving test pattern.", "Pause before the action and choose Start at playhead. Enter up to ten seconds.", "Set the longest side and frame rate. Create the GIF, watch the join twice and download it."],
    sections:[
      {id:"reverse",heading:"Turn the animation back into video",paragraphs:["If a slide accepts video files, convert the GIF into a silent MP4 and choose a fixed number of plays. To preserve sound, use your original recording instead."],toolSlugs:["gif-to-mp4","video-cutter"]},
      {id:"size",heading:"Make a smaller GIF from MP4", paragraphs:["Begin with 320 px and 8 fps for a simple gesture. Increase the longest side if a button label is blurry. Increase the frame rate if the pointer skips over an important step."],toolSlugs:[]},
      {id:"motion",heading:"Share longer motion with sound",paragraphs:["For a walkthrough with narration or a full-screen video, a compressed MP4 often takes less space and keeps the sound. GIF is best for a few seconds of motion."],toolSlugs:["video-compressor"]},
    ],
    useCases:["Show a reproducible interface bug.", "Illustrate one step of a product tutorial."],
    notes:["A limited palette can produce visible patterns in gradients. Check the animation at the size your readers will see.",privacy],
    guideSlugs:["make-a-gif-from-video","reduce-video-file-size"],
  },
  "video-compressor": {
    overview:["Choose a preset for general sharing. When a form rejects a file by size, use the MB field to set an approximate budget for the whole clip. The result shows the measured size and how much you saved."],
    steps:["Choose an MP4, M4V or MOV. Check the original size and duration.", "Select a maximum long edge and a preset, or enter a target in decimal MB. Turn off audio only if it is unnecessary.", "Compress and review the smallest text, the busiest scene and the size comparison before saving."],
    sections:[
      {id:"trim",heading:"Remove unused footage first",paragraphs:["Cut long pauses before compressing. For a WebM source, create an MP4 first if you need to keep the entire recording."],toolSlugs:["video-cutter","webm-to-mp4"]},
      {id:"mute",heading:"Keep video quality when only sound has to go",paragraphs:["If you only want to strip audio, use Fast mode in the dedicated muting tool for compatible MP4 files. That keeps the video stream intact."],toolSlugs:["remove-audio-from-video"]},
      {id:"budget",heading:"Compress video for an upload limit",paragraphs:["A 15 MB limit leaves little room for a long recording. Try a 13 MB target with a 1280 px cap. If the result looks blocky, shorten the source or try a smaller resolution. A target needs a duration that the browser can read."],toolSlugs:[]},
      {id:"audio",heading:"Reduce size when only the speech matters",paragraphs:["If a recipient needs only the discussion, an audio file avoids spending the budget on an unchanging picture."],toolSlugs:["mp4-to-mp3"]},
    ],
    useCases:["Send a smaller screen recording for support.", "Prepare a short video for an attachment limit."],
    notes:["This tool uses lossy H.264 compression. Busy scenes can exceed a target and very efficient originals can be smaller than the export.",privacy],
    guideSlugs:["reduce-video-file-size","convert-iphone-mov-to-mp4"],
  },
  "mov-to-mp4": {
    overview:["QuickTime MOV files can hold several kinds of video and audio. Choose the conversion mode based on what the receiving device can play."],
    steps:["Select one MOV or open the sample.", "Choose Compatible for a new H.264 encode. Choose Fast to preserve tracks that already work in your target player.", "Convert, then check orientation, sound and seeking in the downloaded MP4."],
    sections:[
      {id:"join",heading:"Combine several phone recordings",paragraphs:["To join multiple MOV files, put the original clips directly into Video Merger. Choose one output frame and check the order before exporting."],toolSlugs:["merge-videos"]},
      {id:"phone",heading:"Convert an iPhone MOV for Windows",paragraphs:["Use Compatible for an ordinary SDR phone clip when the receiving PC cannot play its original video. Check a vertical clip upright and listen with sound enabled. If the source preview is unavailable, you can still attempt the conversion."],toolSlugs:[]},
      {id:"copy",heading:"Keep the original resolution or reduce size",paragraphs:["Fast copy preserves encoded tracks, so expect roughly the same file size. Compatible caps the longest side at 1920 pixels. If the upload form specifies a size limit, start from the original MOV in the compressor."],toolSlugs:["video-compressor"]},
    ],
    useCases:["Share a short phone recording with a Windows user.", "Repackage supported QuickTime tracks without another video encode."],
    notes:["Use a desktop editor for HDR color management, multiple audio tracks or professional camera formats.",privacy],
    guideSlugs:["convert-iphone-mov-to-mp4","reduce-video-file-size"],
  },
};

export const videoExamples: Record<string, ToolExample> = {
  "mp4-to-mp3": {scenario:"Open the five-second sample, start at 1 second and keep 2 seconds at 192 kbps.", observation:"Listen for a steady tone. Two seconds of audio use roughly 48 KB before headers and encoder padding."},
  "video-to-gif": {scenario:"Create a three-second loop from the sample at 10 fps and a 320 px limit.", observation:"The result should show about 30 frames at 320 × 180 pixels. Compare the moving edges at 5 fps."},
  "video-compressor": {scenario:"Try the sample with Balanced compression and no target. Compare the files and repeat with Strong.", observation:"Inspect the moving shapes for artifacts. The lower file size is useful only if the motion stays clear enough for your purpose."},
  "mov-to-mp4": {scenario:"Run the sample in Fast mode, then repeat in Compatible mode.", observation:"Both outputs show the same five-second pattern. Fast mode should keep the frame size and sound with very little change in file size."},
};

export const videoVerification: Record<string, ToolVerification> = {
  "mp4-to-mp3": {reviewed, level:"Manual", method:"Extract the sample tone and compare a two-second selection with the full recording.", invariant:"The selected MP3 plays for about two seconds with no video.", boundary:"A valid first audio track can contain silence even when a second track carries the conversation."},
  "video-to-gif": {reviewed, level:"Manual", method:"Export three seconds of the test pattern at 10 fps with a 320 px cap and inspect the looping preview.", invariant:"The moving GIF repeats in the preview with a frame size of 320 × 180 pixels.", boundary:"The clip stops at the source end even if the requested length is longer."},
  "video-compressor": {reviewed, level:"Manual", method:"Encode the sample with Balanced settings and compare the displayed savings with the sizes of both files.", invariant:"The output is a playable MP4 and the comparison uses actual file bytes.", boundary:"The target is an estimate. Already compressed files can grow."},
  "mov-to-mp4": {reviewed, level:"Manual", method:"Run the bundled MOV through Fast and Compatible modes, then check playback and duration for each MP4.", invariant:"The sample keeps its five-second duration and a playable audio track.", boundary:"Fast copy requires codecs accepted by the MP4 container and the destination player."},
};
