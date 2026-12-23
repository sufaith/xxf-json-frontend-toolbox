import type { Guide } from "./guides";

const common = {topic:"Video", published:"2026-12-23", updated:"2026-12-23", readTime:"2 min read"} as const;
const time = {title:"Time duration syntax", publisher:"FFmpeg", url:"https://ffmpeg.org/ffmpeg-utils.html#Time-duration"};
const select = {title:"Stream selection", publisher:"FFmpeg", url:"https://ffmpeg.org/ffmpeg.html#Stream-selection"};
const scale = {title:"Scaling video frames", publisher:"FFmpeg", url:"https://ffmpeg.org/ffmpeg-filters.html#scale-1"};

export const clipGuides: Guide[] = [
  {
    ...common, slug:"convert-gif-to-looping-mp4",
    title:"How to convert a GIF to MP4 and repeat it three times",
    description:"Set a GIF play count for a presentation, check the duration of the exported MP4 and spot pauses or color changes at the loop boundary.",
    summary:"A slide may play a video just once. To show a two-second demonstration three times on that slide, put all three plays into a single six-second MP4. The viewer can watch each pass without touching the controls.",
    references:[{title:"GIF demuxer and loop settings",publisher:"FFmpeg",url:"https://ffmpeg.org/ffmpeg-formats.html#gif"},scale],
    relatedTools:["gif-to-mp4","video-cutter","video-to-gif"],relatedGuides:["make-a-gif-from-video","trim-video-by-time"],
    sections:[
      {heading:"Find the length of one play", paragraphs:["Open the sample or choose an animated GIF. Select Once, convert and check the time in the exported player. Use this first result to measure one pass even if the original animation repeats forever.",
        "For an animation with a built-in hold, include the pause in the timing. A half-second hold occurs three times when you export three plays."],
        toolLinks:[{slug:"gif-to-mp4",label:"Convert an animated GIF to MP4"}]},
      {heading:"Choose the total play count", paragraphs:["Change Play animation to 3 times and convert again. This includes the first pass. Save the result with the number of plays in the filename so you can tell the versions apart."],
        codeBlocks:[{label:"Two-second sample",code:"Once      2 s\n3 times   2 × 3 = 6 s\n5 times   2 × 5 = 10 s"}]},
      {heading:"Inspect the joins and background", paragraphs:["Watch just before and after seconds two and four. A long pause usually means the last frame already holds for a while. A small change in timing can come from fitting variable frame delays into a 25 fps video.",
        "Inspect transparent edges against the actual slide. The MP4 is opaque. If the source relied on transparency, prepare a copy on a solid background that matches the slide before converting."]},
      {heading:"Fit a fixed slot in a presentation", paragraphs:["For a five-second slot, export three plays of the sample and trim the MP4 to five seconds. If the last action needs to finish, keep two whole plays instead and let the slide hold the final frame."],
        toolLinks:[{slug:"video-cutter",label:"Trim the repeated MP4 by time"}]},
    ],
  },
  {
    ...common, slug:"trim-video-by-time",
    title:"How to trim video by time or cut out a middle section",
    description:"Mark start and end points on a video, check the selection and join two saved clips to remove a pause in the middle of an MP4.",
    summary:"Use timestamps from the original recording. For a useful scene that runs from 1:08 to 1:26, enter 68 as the start and 86 as the end. The selected clip will last about 18 seconds.",
    references:[time,select],relatedTools:["video-cutter","merge-videos","video-compressor"],relatedGuides:["merge-videos-different-sizes","reduce-video-file-size"],
    sections:[
      {heading:"Choose the first and last moments to keep",paragraphs:["Open the video and pause just before the action. Choose Set start here. Seek to the last moment you want and choose Set end here. Use the numeric fields for changes smaller than the slider allows.",
        "Play the selection. If the first word sounds clipped, subtract 0.2 seconds from the start and try again. Check the final export for precise timing because playback controls can stop a little late."],
        toolLinks:[{slug:"video-cutter",label:"Cut an MP4, MOV or WebM by time"}]},
      {heading:"Remove a pause between two useful scenes",paragraphs:["Imagine a 45-second recording with a wait from second 12 to second 27. Export the first range and download it before moving the markers. Changing the settings clears the previous download link. Save the second range under a different name."],
        codeBlocks:[{label:"Two cuts from the same source",code:"01-intro.mp4   0 to 12 s    12 seconds\n02-result.mp4 27 to 45 s    18 seconds\nJoined output               30 seconds"}],
        toolLinks:[{slug:"merge-videos",label:"Join the two saved clips in order"}]},
      {heading:"Check motion at the cut",paragraphs:["Start a few seconds before the join. If the pointer jumps or the speaker repeats a word, return to the original and adjust just one boundary. Listen on headphones for a word that begins before the picture changes."]},
      {heading:"Rotate or mute only when needed",paragraphs:["If a phone recording appears sideways in the exported player, test a quarter turn. For a silent screen demonstration, select Remove audio and check that any necessary instructions remain visible. Review the first and last frames for private details before sharing."]},
    ],
  },
  {
    ...common, topic:"Audio", slug:"cut-mp3-with-fades",
    title:"How to cut an MP3 and fade the start and end",
    description:"Trim a voice recording or ringtone by time. Choose short fades that fit inside the clip and compare the original selection with the exported audio.",
    summary:"To make a 20-second excerpt starting at 12.5 seconds, set the end to 32.5 seconds. The fades take place inside that interval, so leave a little room around words or beats you want to preserve.",
    references:[{title:"Audio fade filters",publisher:"FFmpeg",url:"https://ffmpeg.org/ffmpeg-filters.html#afade"},time],
    relatedTools:["mp3-cutter","mp4-to-mp3"],relatedGuides:["extract-audio-from-mp4","trim-video-by-time"],
    sections:[
      {heading:"Choose a range by ear",paragraphs:["Play your MP3, pause a fraction before the phrase begins and set the start. Move to the end, pause after the last syllable and set the end. Choose Play selection and listen for missing consonants or an extra breath.",
        "For a ringtone, choose a clear first beat. Check that your device accepts MP3 files before you spend time refining the cut."],
        toolLinks:[{slug:"mp3-cutter",label:"Choose the part of an MP3 to keep"}]},
      {heading:"Try a fade on the sample tone",paragraphs:["Open the sample, enter 1 for Start and 4 for End. Choose 0.25 s each and cut the MP3. Compare the original selection with the second player, where the tone should enter gradually and soften again near the end."],
        codeBlocks:[{label:"Timeline in the new file",code:"0.00–0.25 s   Fade in\n0.25–2.75 s   Steady tone\n2.75–3.00 s   Fade out"}]},
      {heading:"Protect the first and last words",paragraphs:["If a fade swallows the beginning of a word, use 0.1 seconds or leave a larger margin before the word. A one-second clip can fit two half-second fades, but there will be no steady portion. Shorten both fades if the whole clip sounds too quiet."]},
      {heading:"Save a version you can identify",paragraphs:["Use a filename that records the source and the chosen times. Keep the original for later changes. Repeated MP3 encoding can introduce audible artifacts, particularly in music. If your source is a video and you only need a timed excerpt, extract that range in one pass."],
        toolLinks:[{slug:"mp4-to-mp3",label:"Extract an audio excerpt directly from MP4"}]},
    ],
  },
  {
    ...common, slug:"convert-webm-recording-to-mp4",
    title:"How to convert a WebM screen recording to MP4 with audio",
    description:"Export WebM to H.264 and AAC, check for missing microphone audio and test seeking when the source has no visible duration.",
    summary:"Start with the finished recording from your browser. Let the recorder close the file and save a copy before converting. A playable WebM may still need a different video codec for a slide deck or another device.",
    references:[{title:"WebM formats and codecs",publisher:"WebM Project",url:"https://www.webmproject.org/about/faq/"},select],
    relatedTools:["webm-to-mp4","video-cutter","video-compressor"],relatedGuides:["trim-video-by-time","reduce-video-file-size"],
    sections:[
      {heading:"Check the source before changing formats",paragraphs:["Play a point where you know someone spoke. If you hear system sound but no voice, check the original recording for a separate microphone track. The converter takes the first audio stream. It cannot recreate sound the recorder never captured."],
        toolLinks:[{slug:"webm-to-mp4",label:"Open the WebM to MP4 converter"}]},
      {heading:"Test the format change with a known file",paragraphs:["Try the short WebM sample and leave Remove audio unchecked. Convert it and play the MP4. The colored shapes should move for about three seconds and you should hear a soft tone with sound enabled."],
        codeBlocks:[{label:"What changes in the sample",code:"Source   WebM   VP8 video     Opus audio\nExport   MP4    H.264 video   AAC audio"}]},
      {heading:"Keep text legible",paragraphs:["For a recording of a terminal or spreadsheet, use a 1920 px limit and compare the smallest labels at the intended playback size. The converter limits the longer edge and cannot restore text that was blurry in the capture.",
        "If you only need a short interaction and the WebM has a readable timeline, choose the original in Video Cutter to trim and convert in one step."],
        toolLinks:[{slug:"video-cutter",label:"Trim a WebM while creating an MP4"}]},
      {heading:"When the recording has no duration",paragraphs:["Some browser captures play but show an unknown end time. Try a complete conversion. Seek near the end of the resulting MP4 and verify the last action and the last spoken words. For a truncated file, return to the recorder and export a finished copy if possible."]},
    ],
  },
  {
    ...common, slug:"merge-videos-different-sizes",
    title:"How to merge videos of different sizes into one MP4",
    description:"Combine portrait and landscape clips, reorder the sequence and check audio timing when one video has no sound. Includes a seven-second test.",
    summary:"Choose the output shape for the screen where the final video will play. A wide frame suits a presentation. A vertical frame gives phone footage more space. Clips of another shape get black padding so the full picture stays visible.",
    references:[{title:"Concatenating audio and video",publisher:"FFmpeg",url:"https://ffmpeg.org/ffmpeg-filters.html#concat"},scale],
    relatedTools:["merge-videos","video-cutter","webm-to-mp4"],relatedGuides:["trim-video-by-time","convert-webm-recording-to-mp4"],
    sections:[
      {heading:"Set the order before encoding",paragraphs:["Select two to six short videos. Click each filename to inspect its first scene. Use the arrows to move a clip or remove an extra take. Previewing a filename keeps its position in the queue.",
        "Trim camera setup or dead time before adding clips. The merger plays each selection straight through and uses a direct cut at each join."],
        toolLinks:[{slug:"merge-videos",label:"Combine clips in one MP4"},{slug:"video-cutter",label:"Trim unwanted footage first"}]},
      {heading:"Choose one frame shape",paragraphs:["For a mix of phone footage and wide desktop captures, try a square 640 × 640 output. If the desktop text is too small, compare it with 1280 × 720. Pick the version that gives the important detail enough space. The output uses 30 frames per second."]},
      {heading:"Test a silent clip before one with sound",paragraphs:["Choose the two sample clips and move the black-and-white portrait to the top. Leave Remove audio unchecked. Merge the queue, then start playback just before second two. The picture should change to color as the tone begins."],
        codeBlocks:[{label:"Expected sequence after reordering",code:"0–2 s   Portrait pattern    Silence\n2–7 s   Landscape pattern   Tone\nTotal   7 s"}]},
      {heading:"Check every join on your own footage",paragraphs:["Add the lengths of the clips before a join to find its timestamp. Listen for speech starting early or trailing behind the picture. If a WebM has no readable duration, convert that file to MP4 first, check its end and add the finished file to the queue."],
        toolLinks:[{slug:"webm-to-mp4",label:"Prepare a WebM recording for merging"}]},
    ],
  },
];
