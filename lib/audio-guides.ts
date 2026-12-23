import type { Guide } from "./guides";

const common = {published:"2026-12-23",updated:"2026-12-23",readTime:"2 min read"} as const;
const formats = {title:"Audio codecs and sample formats",publisher:"MDN",url:"https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs"};
const resample = {title:"Audio resampling",publisher:"FFmpeg",url:"https://ffmpeg.org/ffmpeg-resampler.html"};
const streams = {title:"Selecting streams",publisher:"FFmpeg",url:"https://ffmpeg.org/ffmpeg.html#Stream-selection"};

export const audioGuides:Guide[] = [
  {
    ...common, topic:"Audio",slug:"convert-mp3-to-wav-for-editing",
    title:"How to convert MP3 to WAV at 16, 44.1 or 48 kHz",
    description:"Match a WAV file to a speech system or editing timeline. Choose mono or stereo, estimate PCM file size and check playback after converting an MP3.",
    summary:"Look at the destination first. A speech tool that requires 16 kHz mono, a 44.1 kHz recording session and a 48 kHz video project all need different settings. The converter writes 16-bit PCM for each.",
    references:[formats,resample],relatedTools:["mp3-to-wav","audio-joiner","wav-to-mp3"],relatedGuides:["convert-wav-to-mp3-bitrate","join-audio-files-in-order"],
    sections:[
      {heading:"Read the import requirement",paragraphs:["If the instructions say PCM signed 16-bit, 16000 Hz and one channel, choose 16000 Hz and Mono. If you are adding a sound to an existing video edit, look at the project settings for the rate. A 48 kHz timeline will accept a 48000 Hz export without a rate change at import.",
        "Listen to both sides of a stereo interview before choosing mono. If each person has a separate channel, keeping stereo lets you adjust their levels independently later."],
        toolLinks:[{slug:"mp3-to-wav",label:"Choose the PCM rate and channels"}]},
      {heading:"Estimate how much space a WAV will need",paragraphs:["Each 16-bit sample takes two bytes per channel. Multiply that by the sample rate and length. A WAV header adds a small amount. These examples use decimal MB for a minute of sound."],
        codeBlocks:[{label:"One minute of 16-bit PCM",code:"16000 × 1 × 2 × 60 = 1.92 MB\n44100 × 2 × 2 × 60 = 10.58 MB (approx.)\n48000 × 2 × 2 × 60 = 11.52 MB"}]},
      {heading:"Check a short export",paragraphs:["Try the five-second MP3 sample at 16000 Hz mono. The result should be about 160 KB. Compare the duration and pitch in the two players, then open the WAV in the application that requested it.",
        "If the recording still sounds muffled, look for the original master. A WAV avoids another round of MP3 compression during this export, but it cannot recover missing frequencies."]},
      {heading:"Combine recordings before the final export",paragraphs:["For a single timeline, add the original clips to Audio Joiner and select WAV once. This keeps the output settings consistent and avoids storing several large intermediate files."],
        toolLinks:[{slug:"audio-joiner",label:"Combine audio files into a WAV"}]},
    ],
  },
  {
    ...common,topic:"Audio",slug:"convert-wav-to-mp3-bitrate",
    title:"How to convert WAV to MP3 and choose a bitrate",
    description:"Compare 96, 128, 192 and 320 kbps MP3 settings for voice and music. Estimate file size before conversion and check a demanding passage.",
    summary:"A ten-minute recording at 128 kbps needs about 9.6 MB before file overhead. If your attachment limit is close, check the measured download size. For a first listening test, start at 128 kbps for voice or 192 kbps for a mixed recording.",
    references:[formats,{title:"MP3 encoding with libmp3lame",publisher:"FFmpeg",url:"https://ffmpeg.org/ffmpeg-codecs.html#libmp3lame"}],
    relatedTools:["wav-to-mp3","mp3-cutter","mp3-to-wav"],relatedGuides:["convert-mp3-to-wav-for-editing","cut-mp3-with-fades"],
    sections:[
      {heading:"Pick a passage that exposes artifacts",paragraphs:["A quiet introduction can hide problems. Choose a section with consonants, applause, overlapping speech or ringing cymbals. Keep a note of the timestamp so you can find the same moment after encoding."],
        toolLinks:[{slug:"wav-to-mp3",label:"Convert a WAV recording to MP3"}]},
      {heading:"Calculate the approximate size",paragraphs:["Multiply the bitrate by the number of seconds and divide by 8000 to get decimal megabytes. The whole MP3 shares the chosen bitrate. Stereo at a fixed rate uses roughly the same number of bytes as mono at that rate."],
        codeBlocks:[{label:"Ten minutes at four bitrates",code:" 96 kbps × 600 ÷ 8000 =  7.2 MB\n128 kbps × 600 ÷ 8000 =  9.6 MB\n192 kbps × 600 ÷ 8000 = 14.4 MB\n320 kbps × 600 ÷ 8000 = 24.0 MB"}]},
      {heading:"Listen at the same volume",paragraphs:["Save the first export before changing settings. Encode again from the original WAV at the next higher rate. Compare both versions on the headphones or speaker your audience will use. If the extra detail is hard to hear, the smaller version may be enough.",
        "For speech, a lower rate can be acceptable if the words stay clear. Keep stereo when distinct left and right information is important. Converting mono to stereo duplicates the signal."]},
      {heading:"Keep the master",paragraphs:["Store the original alongside the listening copy. Converting a compressed MP3 back to WAV changes its storage format. It cannot reconstruct the original recording."]},
    ],
  },
  {
    ...common,topic:"Audio",slug:"join-audio-files-in-order",
    title:"How to merge MP3 and WAV files with a gap between clips",
    description:"Put audio recordings in order, add a short pause, calculate the final duration and check every transition before saving one MP3 or WAV.",
    summary:"Arrange the recordings in playback order and check the quiet time at each edge. A one-second pause between three files adds two seconds to the combined recording.",
    references:[{title:"Concatenating streams",publisher:"FFmpeg",url:"https://ffmpeg.org/ffmpeg-filters.html#concat"},resample],
    relatedTools:["audio-joiner","mp3-cutter","wav-to-mp3"],relatedGuides:["cut-mp3-with-fades","convert-wav-to-mp3-bitrate"],
    sections:[
      {heading:"Arrange the recording by ear",paragraphs:["Choose two to six MP3, WAV or M4A files. Select each name and listen to the beginning. A filename like take10 may appear before take2. Use the arrows until the list matches the intended sequence and remove any duplicate takes."],
        toolLinks:[{slug:"audio-joiner",label:"Set the order in Audio Joiner"}]},
      {heading:"Try one pause in the sample",paragraphs:["Open both sample clips and move the two-second WAV to the top. Choose a one-second gap and export WAV. You should hear a break just after second two and the second tone near second three. MP3 padding can cause a small difference in reported length."],
        codeBlocks:[{label:"Expected timeline after moving the WAV up",code:"0–2 s   Short WAV\n2–3 s   Added silence\n3–8 s   MP3 tone\nTotal   2 + 1 + 5 = 8 seconds"}]},
      {heading:"Check the joins before sending",paragraphs:["For a natural conversation, begin with No added gap and play the last few seconds of each answer into the next one. If you hear a long wait, check the recordings themselves. The gap setting leaves existing silence intact.",
        "If one speaker is much louder, adjust the source levels before joining. The tool plays clips in sequence and preserves relative levels."],
        toolLinks:[{slug:"mp3-cutter",label:"Trim a quiet edge from an MP3"}]},
      {heading:"Choose one final format",paragraphs:["For another round of editing, select 16-bit PCM WAV and match the session rate. For a smaller standalone recording, select MP3 and listen to the joined file before downloading it."]},
    ],
  },
  {
    ...common,topic:"Video",slug:"mute-video-without-reencoding",
    title:"How to remove audio from MP4 without re-encoding video",
    description:"Make a silent MP4 from a recording, choose between fast copy and H.264, then confirm there is no audio track left in the exported file.",
    summary:"A muted player can still be playing a file with an intact soundtrack. For a silent copy you can share, export a new MP4 containing just the video track and inspect that download.",
    references:[streams,{title:"Stream copy",publisher:"FFmpeg",url:"https://ffmpeg.org/ffmpeg.html#Streamcopy"},{title:"Stream inspection",publisher:"FFmpeg",url:"https://ffmpeg.org/ffprobe.html"}],
    relatedTools:["remove-audio-from-video","video-to-subtitles","video-cutter"],relatedGuides:["generate-srt-subtitles-from-video","trim-video-by-time"],
    sections:[
      {heading:"Save any captions you need first",paragraphs:["If you need a text description of the speech, generate the subtitles from the original before removing sound. Review names and private details in the transcript. A file with no audio track cannot supply speech for automatic recognition."],
        toolLinks:[{slug:"video-to-subtitles",label:"Prepare a separate SRT or VTT file"}]},
      {heading:"Choose a video mode",paragraphs:["For an MP4 that already plays on the target device, choose Fast. The converter writes the encoded video to a new MP4 and leaves out all audio tracks. The size change can be small if most of the source bytes belong to the picture.",
        "For a player that cannot handle the existing codec, use Compatible to create H.264 video. This also applies to WebM sources. Check orientation and text after conversion."],
        toolLinks:[{slug:"remove-audio-from-video",label:"Create a silent MP4"}]},
      {heading:"Verify the downloaded file",paragraphs:["Play the download with sound enabled. For a stronger check, open its stream list in a media inspector. If you have FFprobe installed, run the command below from the download folder. Substitute your actual filename. A successful check should print only video. If the command reports an error, check the path first."],
        codeBlocks:[{label:"Inspect stream types in the silent copy",code:"ffprobe -v error -show_entries stream=codec_type -of csv=p=0 xxf-pattern-muted.mp4"}]},
      {heading:"Review what is still visible",paragraphs:["A silent screen recording can still show conversations, names, notifications or subtitles drawn into the video frames. Check the first and last seconds and any scene changes before sharing the new copy."]},
    ],
  },
  {
    ...common,topic:"Video",slug:"generate-srt-subtitles-from-video",
    title:"How to generate SRT subtitles from video and fix timing",
    description:"Transcribe a short video in your browser, split long captions, correct overlapping times and export an SRT, WebVTT or plain text transcript.",
    summary:"Start from the exact video you plan to share. Cutting the beginning after transcription shifts every caption. Finish your edits, then generate the timed text and check it while listening to the original.",
    references:[{title:"Whisper Tiny model",publisher:"Hugging Face",url:"https://huggingface.co/Xenova/whisper-tiny"},{title:"WebVTT format",publisher:"MDN",url:"https://developer.mozilla.org/en-US/docs/Web/API/WebVTT_API/Web_Video_Text_Tracks_Format"},{title:"SubRip subtitle format",publisher:"Library of Congress",url:"https://www.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml"}],
    relatedTools:["video-to-subtitles","video-cutter","remove-audio-from-video"],relatedGuides:["trim-video-by-time","mute-video-without-reencoding"],
    sections:[
      {heading:"Generate a draft or type the first line",paragraphs:["Choose a video up to five minutes and 128 MiB. Pick the spoken language if you know it. The first automatic run downloads the speech engine and model. Keep the tab open while recognition runs. The audio stays on your device.",
        "For a silent clip, a weak connection or a line the model misses, pause at the desired moment and add a caption manually. Include meaningful sounds such as a doorbell when they help a viewer follow the action."],
        toolLinks:[{slug:"video-to-subtitles",label:"Generate and review subtitles"}]},
      {heading:"Split a long cue at a natural pause",paragraphs:["Try the English sample. If the result is a long sentence, pause inside that cue near a phrase break and select Split. The editor estimates where to divide the text. Read both new lines and move words to match what you hear.",
        "Play each line and check the first and last word. Correct names, numbers and punctuation. If a new line begins before the previous one ends, adjust one of the times until the overlap warning clears."]},
      {heading:"Choose SRT, WebVTT or TXT",paragraphs:["Use SRT when an editor asks for a numbered subtitle file. Choose VTT for a web player that accepts WebVTT. Download TXT if you need only the words. The same 2.5-second timestamp appears with different punctuation in the timed formats."],
        codeBlocks:[{label:"SRT example",code:"1\n00:00:00,000 --> 00:00:02,500\nOpen the calendar."},{label:"WebVTT example",code:"WEBVTT\n\n00:00:00.000 --> 00:00:02.500\nOpen the calendar."}]},
      {heading:"Test in the destination player",paragraphs:["Open the final video and load the subtitle file alongside it. Check the first cue, a cue near the middle and the last line. If you trimmed a source recording, use the same trimmed clip for playback. The exported file leaves the video itself unchanged."],
        toolLinks:[{slug:"video-cutter",label:"Prepare a shorter source clip"}]},
    ],
  },
];
