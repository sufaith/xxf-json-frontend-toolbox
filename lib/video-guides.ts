import type { Guide } from "./guides";

const common = { topic: "Video", published: "2026-12-23", updated: "2026-12-23", readTime: "2 min read" } as const;
const mapping = { publisher: "FFmpeg", title: "Stream selection", url: "https://ffmpeg.org/ffmpeg.html#Stream-selection" };
const filters = { publisher: "FFmpeg", title: "Scale and frame rate filters", url: "https://ffmpeg.org/ffmpeg-filters.html#scale-1" };
const h264 = { publisher: "FFmpeg", title: "H.264 encoder options", url: "https://ffmpeg.org/ffmpeg-codecs.html#libx264_002c-libx264rgb" };

export const videoGuides: Guide[] = [
  {
    ...common, slug: "extract-audio-from-mp4",
    title: "How to extract audio from MP4 and trim an MP3",
    description: "Save a whole soundtrack or a short quote. Calculate the clip length, compare MP3 bitrates and check for a missing or silent audio track.",
    summary: "Suppose an interview answer starts at 1:15 and ends at 1:42. You need 27 seconds of speech. Set Start to 75 and Length to 27, then listen to the first and last words before saving.",
    references: [mapping, {publisher:"FFmpeg", title:"MP3 encoding with libmp3lame", url:"https://ffmpeg.org/ffmpeg-codecs.html#libmp3lame"}],
    relatedTools: ["mp4-to-mp3","video-compressor"], relatedGuides: ["reduce-video-file-size","convert-m3u8-to-mp4"],
    sections: [
      {heading:"Find the exact beginning", paragraphs:[
        "Choose your MP4 and play the original. Pause just before the first syllable and click Start at playhead. To keep everything from that point on, leave Length empty. For a whole recording, keep the start at zero.",
        "For a precise excerpt, subtract the start time from the end time. If a word gets cut off, move Start back by 0.2 seconds and add 0.2 to Length. This keeps the same end point."],
        codeBlocks:[{label:"An interview excerpt",code:"Start   1:15  =  75 s\nEnd     1:42  = 102 s\nLength  102 − 75 = 27 s"}],
        toolLinks:[{slug:"mp4-to-mp3",label:"Trim an MP3 from your recording"}]},
      {heading:"Compare size and clarity", paragraphs:[
        "Try 96 or 128 kbps for one speaker and 192 kbps for mixed speech and music. Export the same sentence twice and listen on the device you expect to use. Pay attention to s sounds, cymbals and room noise.",
        "A ten-minute recording at 128 kbps needs roughly 9.6 MB. At 192 kbps the same recording needs about 14.4 MB. Divide the bitrate in kilobits per second by eight and multiply by seconds to estimate decimal kilobytes. Headers and padding add a little more."]},
      {heading:"Distinguish silence from a missing track", paragraphs:[
        "Open the five-second sample. You should hear a quiet tone when you play the MP3 with sound enabled. If the sample works but your file has no audio track, look for a separate sound recording from the original capture.",
        "If an MP3 downloads but is silent, check the same timestamp in the original. A meeting recorder can store several tracks. The converter reads the first one. Use an editor to select another track when needed."]},
      {heading:"Keep the picture when the speaker points at it", paragraphs:["An audio-only explanation can lose meaning when someone refers to a chart. Try a compressed MP4 and verify that the smallest labels remain legible."],
        toolLinks:[{slug:"video-compressor",label:"Reduce video size while keeping sound"}]},
    ],
  },
  {
    ...common, slug:"make-a-gif-from-video",
    title:"How to make a GIF from video and keep the file small",
    description:"Trim an MP4 to one clear action, choose a GIF frame rate and size, and fix a jump at the loop boundary. Try a 30-frame example.",
    summary:"A good loop can show someone exactly where to click. Pick a short action with a clear starting position. Watch the transition back to the first frame as carefully as the action itself.",
    references:[filters,{publisher:"FFmpeg", title:"Generating a GIF palette",url:"https://ffmpeg.org/ffmpeg-filters.html#palettegen-1"}],
    relatedTools:["video-to-gif","video-compressor"],relatedGuides:["reduce-video-file-size","convert-iphone-mov-to-mp4"],
    sections:[
      {heading:"Cut one action out of the recording", paragraphs:[
        "For a menu demonstration, start just before the pointer reaches the button. Include the click, hold the open menu briefly and close it again. Ending near the starting position makes the replay easier to follow.",
        "Pause on the start frame and use Start at playhead. Enter the desired length in seconds. The converter accepts up to ten seconds and stops at the end of the source."],
        toolLinks:[{slug:"video-to-gif",label:"Make a GIF from an MP4 or MOV"}]},
      {heading:"Try the same three seconds twice", paragraphs:[
        "Open the five-second sample, choose 320 px and keep the first three seconds. Export at 10 fps and save the result. Change only the frame rate to 5 fps and export again. Compare the motion and download sizes.",
        "A lower frame count can make a pointer jump across a button. Keep the higher rate if an important state disappears. The number of bytes also depends on how many pixels change between frames."],
        codeBlocks:[{label:"Frame budget at the same dimensions",code:"3 seconds × 10 fps = 30 frames\n3 seconds ×  5 fps = 15 frames"}]},
      {heading:"Decide what to reduce first", paragraphs:[
        "Remove waiting time first. Then try a shorter long edge for broad gestures, or fewer frames for an interface that changes slowly. For a narrow portrait video, the long edge controls the height.",
        "Preview the GIF at the size used in the final article. If small text gets muddy, return to the source, enlarge the interface and record the action again."]},
      {heading:"When a GIF outweighs the video", paragraphs:["A busy moving background can make even a short GIF large. If the destination accepts video, compare a muted MP4. Leave the sound on when speech carries part of the instruction."],
        toolLinks:[{slug:"video-compressor",label:"Try a smaller MP4 with or without sound"}]},
    ],
  },
  {
    ...common, slug:"reduce-video-file-size",
    title:"How to compress a video to fit a 10 MB upload limit",
    description:"Estimate a video bitrate from duration and file size, reduce a large MP4 or MOV and check the actual result before sending it.",
    summary:"Start with the file limit and the length of the clip. For a 10 MB upload limit, try a 9 MB target. Check the measured result before submitting because a one-pass encode can miss its target.",
    references:[h264,filters],relatedTools:["video-compressor","mp4-to-mp3","video-to-gif"],relatedGuides:["make-a-gif-from-video","extract-audio-from-mp4"],
    sections:[
      {heading:"Calculate the budget for a one-minute video",paragraphs:[
        "The target includes both sound and picture. The compressor uses decimal MB, reserves six percent for variation and overhead, then sets aside 96 kbps for sound unless you remove it. The rest goes toward the picture.",
        "Doubling the duration roughly halves the total bitrate available at the same target size. If the form requires a long recording, use a smaller resolution or remove unnecessary footage in an editor first."],
        codeBlocks:[{label:"Example for 60 seconds with sound",code:"9 MB × 8,000 ÷ 60 s = 1,200 kbps total\n1,200 × 0.94 − 96 = 1,032 kbps for video"}],
        toolLinks:[{slug:"video-compressor",label:"Set an estimated MB target"}]},
      {heading:"Choose a resolution that preserves meaning",paragraphs:[
        "Start with a 1280 px long edge for a screen recording. Pause where the smallest menu text appears. For a talking head or quick preview, try 854 px and compare motion around the face.",
        "Use the original file on each attempt. Recompressing the previous export can accumulate visible errors. Keep audio for narration and remove it for a silent demonstration."]},
      {heading:"Read the size comparison",paragraphs:[
        "The result reports the measured file size. Our five-second test pattern went from about 439 KB to 212 KB with Balanced compression, audio enabled and no target. Your recording may behave differently.",
        "If the file exceeds the limit, reduce the target and try again. If it fits but looks blocky, shorten the recording or reduce resolution. If a preset creates a larger file and the original already fits, send the original."]},
      {heading:"Choose another format for a different audience",paragraphs:["For spoken updates, extracting the audio can save much more space. For a tiny interface gesture on a page that accepts only images, compare a short GIF with the compressed video."],
        toolLinks:[{slug:"mp4-to-mp3",label:"Save the speech as MP3"},{slug:"video-to-gif",label:"Make a short GIF"}]},
    ],
  },
  {
    ...common, slug:"convert-iphone-mov-to-mp4",
    title:"How to convert iPhone MOV to MP4 for Windows",
    description:"Choose between fast track copying and H.264 conversion. Check iPhone video orientation, missing sound and playback on the receiving PC.",
    summary:"A Windows player may accept the MP4 file type and still struggle with the video inside it. Export a short test clip and check it in the actual player that will receive the recording.",
    references:[{publisher:"FFmpeg",title:"Stream copy",url:"https://ffmpeg.org/ffmpeg.html#Streamcopy"},h264],
    relatedTools:["mov-to-mp4","video-compressor"],relatedGuides:["reduce-video-file-size","make-a-gif-from-video"],
    sections:[
      {heading:"Choose a mode before you convert",paragraphs:[
        "If the destination asks for an MP4 and already plays the original codecs, try Fast. This copies the encoded video and optional audio into a new container. It avoids a new video encode and usually leaves the size close to the original.",
        "For a clip that shows a black screen or gives a codec warning on the receiving PC, try Compatible. It creates H.264 video and AAC audio when a soundtrack exists. The longest side is capped at 1920 pixels."],
        toolLinks:[{slug:"mov-to-mp4",label:"Convert a local MOV to MP4"}],
        codeBlocks:[{label:"Two paths for a phone recording",code:"H.264 + AAC in MOV → Fast → H.264 + AAC in MP4\nSupported SDR source → Compatible → H.264 MP4 with optional AAC"}]},
      {heading:"Check a vertical recording",paragraphs:[
        "Play the MP4 upright, then seek near the end. Look for sideways video, unexpected cropping or stretched faces. A player can read rotation metadata differently from another device. If Fast looks wrong, compare Compatible.",
        "Listen for a visible event such as a clap or closing door. Check it again near the end of the clip. Transfer the downloaded file and repeat the check on Windows before deleting any working copy."]},
      {heading:"When the preview is blank",paragraphs:[
        "The browser may be unable to decode a source that the conversion engine can still read. Try Compatible on a short file. If the conversion fails, preserve the camera original and export an SDR H.264 copy in a desktop editor.",
        "Use a color-managed editor for HDR footage if brightness or colors change. The browser converter is designed for short SDR recordings and does not offer HDR tone mapping."]},
      {heading:"When the file is still too big",paragraphs:["If a form rejects the file by size, start with the original MOV in the compressor. Enter a target below the stated limit and check the measured result. This avoids encoding a converted MP4 a second time."],
        toolLinks:[{slug:"video-compressor",label:"Compress the original MOV directly"}]},
    ],
  },
];
