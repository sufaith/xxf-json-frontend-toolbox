import type { ToolDefinition } from "./tools";

const common = {
  category: "Video", kind: "video-file", usesInput: false,
  published: "2026-12-23", contentUpdated: "2026-12-23",
} as const;

export const clipTools: ToolDefinition[] = [
  {
    ...common, slug: "gif-to-mp4", name: "GIF to MP4 Converter", eyebrow: "Convert GIF to MP4",
    seoTitle: "GIF to MP4 Converter Online – Set Loop Count for Free",
    description: "Turn an animated GIF into a silent MP4. Choose one, two, three or five plays and preview the complete video.",
    seoDescription: "Convert GIF to MP4 online for free. Choose how many times the animation plays, limit the frame size and download a silent H.264 video without uploading your GIF.",
    keywords: ["gif to mp4","convert gif to video","animated gif to mp4 online free","gif to mp4 converter","loop gif to mp4"],
    inputLabel: "Animated GIF", outputLabel: "MP4 video",
    action: "Convert to MP4", fileExtension: "mp4", sample: "xxf-loop.gif · 2 seconds per play",
    faq: [
      { question: "Will the MP4 loop forever?", answer: "The file contains a fixed number of plays. A player may have a separate repeat switch. Turn it off when checking the file duration." },
      { question: "Does a transparent GIF stay transparent?", answer: "The H.264 MP4 is opaque. Check the background and edges on the preview. For a specific background color, flatten your GIF before export." },
      { question: "Why might the speed look different?", answer: "Each GIF frame can have its own delay. Export samples the animation at 25 frames per second, so individual changes can shift slightly." },
      { question: "Can I add audio?", answer: "This tool creates a silent clip. You can join it with other recordings in Video Merger." },
    ],
  },
  {
    ...common, slug: "video-cutter", name: "Video Cutter", eyebrow: "Trim a video",
    seoTitle: "Video Cutter Online – Trim MP4, MOV or WebM for Free",
    description: "Cut a video by start and end time. Preview the selected scene, rotate it or remove sound, then save a new MP4.",
    seoDescription: "Trim video online without a watermark. Mark the start and end on an MP4, MOV or WebM, preview the selection and save a rotated or muted clip locally.",
    keywords: ["video cutter","online video trimmer","trim video online free","mp4 cutter","cut video by time","trim mp4 no watermark","rotate video"],
    inputLabel: "Video file", outputLabel: "MP4 video",
    action: "Cut video", fileExtension: "mp4", sample: "xxf-pattern.mp4 · 5 seconds",
    faq: [
      { question: "How do I cut a video without a watermark?", answer: "Choose a local file, enter two times in seconds and select Cut video. The exported MP4 has no added branding." },
      { question: "Can I remove a section from the middle?", answer: "Each export keeps one continuous range. Save the part before the gap, change the markers and save the part after it. Join the two downloads in Video Merger." },
      { question: "Is the end field a duration?", answer: "Use the timestamp on the original video. For a clip starting at 10 seconds and ending at 18 seconds, the selected length is 8 seconds." },
      { question: "Can I rotate the video without trimming?", answer: "Keep Start at zero and End empty for a file with a readable duration. Pick the orientation and check the exported preview." },
    ],
  },
  {
    ...common, category: "Audio", slug: "mp3-cutter", name: "MP3 Cutter", eyebrow: "Cut an MP3",
    seoTitle: "MP3 Cutter Online – Trim Audio with Fade In and Out",
    description: "Trim an MP3 by ear or by time. Preview your selection, soften both ends with a fade and download a new audio clip.",
    seoDescription: "Cut MP3 online for free. Mark the start and end, preview a ringtone or voice clip, add short fades and choose an MP3 bitrate. Audio stays on your device.",
    keywords: ["mp3 cutter","audio cutter online","mp3 trimmer","cut mp3 online free","ringtone maker","trim audio","mp3 fade in fade out"],
    inputLabel: "MP3 file", outputLabel: "Trimmed MP3",
    action: "Cut MP3", fileExtension: "mp3", sample: "xxf-tone.mp3 · 5 seconds",
    faq: [
      { question: "How can I make a 30-second ringtone?", answer: "For a recording at least 40 seconds long, enter 10 for Start and 40 for End. Download the cut MP3. Check the file type your phone accepts for ringtones." },
      { question: "How do I avoid a click at the cut?", answer: "Try a 0.1-second fade at each edge. For a spoken excerpt, leave space around the first and last syllables." },
      { question: "Does the preview include fades?", answer: "Play selection plays the source for timing. Cut MP3 applies the fades and bitrate settings. Listen to the second player to check those changes." },
      { question: "Can I use a video file instead?", answer: "First extract its audio with MP4 to MP3. This cutter accepts local MP3 files." },
    ],
  },
  {
    ...common, slug: "webm-to-mp4", name: "WebM to MP4 Converter", eyebrow: "Convert WebM to MP4",
    seoTitle: "WebM to MP4 Converter Online – Free H.264 Export",
    description: "Convert a WebM screen recording to MP4. Keep its sound as AAC or remove audio and choose the maximum video size.",
    seoDescription: "Convert WebM to MP4 online for free. Save browser recordings as H.264 video, convert the first audio track to AAC or mute it. Preview before downloading.",
    keywords: ["webm to mp4","convert webm to mp4 online","webm converter","webm to mp4 with audio","vp9 to h264","webm screen recording"],
    inputLabel: "WebM video", outputLabel: "MP4 video",
    action: "Convert to MP4", fileExtension: "mp4", sample: "xxf-recording.webm · 3 seconds · VP8 + Opus",
    faq: [
      { question: "Will a WebM recording keep its audio?", answer: "The first audio stream is encoded as AAC unless you choose Remove audio. A silent source cannot supply missing microphone sound." },
      { question: "What if my WebM has no duration?", answer: "A browser recording can lack a final duration. Try exporting the complete file directly here. If successful, check that you can seek near the end of the MP4." },
      { question: "Does renaming a .webm file work?", answer: "The file extension alone cannot change the media inside. This converter decodes the recording and writes H.264 video to a new MP4." },
      { question: "Can I preserve transparent WebM video?", answer: "The output is opaque. Use an editor that supports alpha channels if your project needs transparency." },
    ],
  },
  {
    ...common, slug: "merge-videos", name: "Video Merger", eyebrow: "Merge videos",
    seoTitle: "Merge Videos Online Free – Join MP4, MOV and WebM",
    description: "Combine two to six videos into one MP4. Reorder clips, mix vertical and horizontal recordings and choose a frame that fits.",
    seoDescription: "Merge videos online without a watermark. Join MP4, MOV or WebM clips, reorder them, preserve sound across silent clips and preview one combined MP4.",
    keywords: ["merge videos","video merger","combine videos online free","join mp4 files","video joiner","merge videos without watermark","combine two videos"],
    inputLabel: "Video files", outputLabel: "MP4 video",
    action: "Merge videos", fileExtension: "mp4", sample: "xxf-pattern.mp4 · 5 seconds\nxxf-portrait.mp4 · 2 seconds",
    faq: [
      { question: "Can I combine videos of different sizes?", answer: "Yes. Clips scale to fit one landscape, portrait or square frame. Black padding fills any extra space so the full image stays visible." },
      { question: "Will sound start in the right place after a silent clip?", answer: "When any clip has audio, silent clips receive a matching interval of silence. The next clip starts at its place in the sequence." },
      { question: "Can I join more than two files?", answer: "Select up to six clips totaling 128 MiB. Use the arrows to set their order. Tap a filename to inspect that source." },
      { question: "Can I put videos side by side?", answer: "This merger plays clips one after another. Split-screen compositions require a multitrack editor." },
    ],
  },
];
