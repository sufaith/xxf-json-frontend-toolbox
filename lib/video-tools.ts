import type { ToolDefinition } from "./tools";

const common = {
  category: "Video", published: "2026-12-23", contentUpdated: "2026-12-23",
  kind: "video-file", usesInput: false, inputLabel: "Video file",
  sample: "xxf-pattern.mp4 · 480 × 270 · 5 seconds · H.264 + AAC",
} as const;

export const videoTools: ToolDefinition[] = [
  {
    ...common, slug: "mp4-to-mp3", name: "MP4 to MP3 Converter", eyebrow: "Extract audio",
    seoTitle: "MP4 to MP3 Converter Online – Trim and Extract Audio",
    description: "Extract audio from an MP4, MOV or M4V file. Save the whole track or pick a clip, then listen before downloading.",
    seoDescription: "Convert MP4 to MP3 online for free. Trim the audio, choose 96–320 kbps, check the estimated size and listen before downloading. Your video stays on your device.",
    keywords: ["mp4 to mp3", "mp4 to mp3 converter online free", "video to mp3", "extract audio from video", "mp4 audio extractor", "trim mp3 from video", "mov to mp3"],
    action: "Convert to MP3", fileExtension: "mp3", outputLabel: "MP3 audio",
    faq: [
      {question: "How do I save just one part of a video as MP3?", answer: "Pause at the first word and choose Start at playhead. Enter the number of seconds to keep in Length. Leave it blank to continue to the end."},
      {question: "Will 320 kbps improve a low quality recording?", answer: "A higher bitrate gives the MP3 encoder more room. It cannot recover sound lost in an earlier recording. Compare a short passage at 128 and 192 kbps before exporting the whole track."},
      {question: "Why is my MP3 silent?", answer: "Play the source with sound enabled. The converter reads the first audio track. A muted microphone can produce a valid track filled with silence. Files without an audio track cannot produce an MP3."},
      {question: "Can I paste a video URL?", answer: "Choose a local recording you have permission to convert. The tool reads MP4, MOV and M4V files directly in the browser."},
    ],
  },
  {
    ...common, slug: "video-to-gif", name: "Video to GIF Converter", eyebrow: "Make a loop",
    seoTitle: "Video to GIF Converter – Trim MP4 to GIF Online Free",
    description: "Make a looping GIF from MP4, MOV or M4V. Pick up to ten seconds, set the frame rate and preview the animation.",
    seoDescription: "Turn a video into an animated GIF online. Trim MP4 or MOV clips, adjust frame rate and size, and preview the loop. Free, with no watermark or video upload.",
    keywords: ["video to gif", "mp4 to gif", "gif maker from video", "convert mov to gif", "animated gif maker", "make a gif from a video", "video to gif no watermark"],
    action: "Create GIF", fileExtension: "gif", outputLabel: "Animated GIF",
    faq: [
      {question: "How do I make a GIF from a video without a watermark?", answer: "Choose a local video, pause near the action, set the start and length, then click Create GIF. XXF adds no watermark."},
      {question: "Why is my GIF larger than my MP4?", answer: "GIF can spend many bytes describing moving backgrounds. Start with a two-second clip at 320 px and 8 fps. Remove idle time before reducing the size of small text."},
      {question: "How can I keep sound?", answer: "GIF has no audio track. Use the video compressor for a smaller MP4 with sound."},
      {question: "Can I make a vertical GIF?", answer: "Yes. The longest side caps height for a portrait recording. The other side scales proportionally, with rounding to even pixel dimensions."},
    ],
  },
  {
    ...common, slug: "video-compressor", name: "Video Compressor", eyebrow: "Reduce file size",
    seoTitle: "Video Compressor Online – Reduce MP4 File Size Free",
    description: "Compress MP4, MOV or M4V video locally. Set a target size in MB or choose a quality preset, then compare the file sizes.",
    seoDescription: "Compress video online for free. Reduce MP4 file size with a resolution limit, optional audio removal or an estimated MB target. Preview and compare before saving.",
    keywords: ["video compressor", "compress video online", "reduce video file size", "compress mp4", "mp4 compressor", "video size reducer", "compress video to 10 mb", "compress mov"],
    action: "Compress video", fileExtension: "mp4", outputLabel: "Compressed MP4",
    faq: [
      {question: "Can I compress a video to exactly 10 MB?", answer: "Enter 9 MB for a 10 MB limit and check the final byte size. The encoder estimates a bitrate for one pass. Motion and audio can push the result above or below the target."},
      {question: "Why did my MP4 get larger?", answer: "The source may already use a low bitrate or a more efficient codec. Compare the result with the original. Try Strong and a smaller long edge, or keep the source."},
      {question: "How can I compress video without losing too much quality?", answer: "Start with Light and retain enough pixels to read the smallest text. Inspect fast movement and dark gradients. Every new H.264 encode can lose detail."},
      {question: "Can I remove sound from a screen recording?", answer: "Select Remove audio before compression. Check the output for any visible private information before sharing."},
    ],
  },
  {
    ...common, slug: "mov-to-mp4", name: "MOV to MP4 Converter", eyebrow: "Convert QuickTime",
    sample: "xxf-pattern.mov · 480 × 270 · 5 seconds · H.264 + AAC",
    seoTitle: "MOV to MP4 Converter Online – Free H.264 or Fast Copy",
    description: "Convert a QuickTime MOV file to MP4 for sharing. Choose H.264 for playback compatibility or copy supported tracks without re-encoding.",
    seoDescription: "Convert MOV to MP4 online for free. Try H.264 and AAC for iPhone videos or copy compatible tracks at original quality. Preview the MP4 with no file upload.",
    keywords: ["mov to mp4", "convert mov to mp4 online free", "quicktime to mp4", "iphone mov to mp4", "mov to mp4 windows", "mov to mp4 without losing quality"],
    action: "Convert to MP4", fileExtension: "mp4", outputLabel: "MP4 video",
    faq: [
      {question: "Can I convert MOV to MP4 without losing quality?", answer: "Fast mode copies the encoded video and first audio track when compatible. It preserves their quality. Compatible mode re-encodes the picture and can lose detail."},
      {question: "Why does my iPhone video still fail on Windows?", answer: "Fast mode can keep the original HEVC codec. Try Compatible for H.264 video and AAC sound. Some phone recordings require a desktop editor, especially HDR or large high-resolution files."},
      {question: "Will renaming .mov to .mp4 work?", answer: "Renaming changes only the file name. This converter writes an MP4 container and can also change the codecs inside it."},
      {question: "Does it preserve subtitles and extra audio tracks?", answer: "The export takes the first video and optional first audio stream. Keep your original for other languages, subtitles, metadata and later editing."},
    ],
  },
];
