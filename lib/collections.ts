export type CollectionHub = {
  slug: string;
  name: string;
  eyebrow: string;
  seoTitle: string;
  seoDescription: string;
  headline: string;
  intro: string;
  keywords: string[];
  toolSlugs: string[];
  guideSlugs: string[];
  faq: Array<{ question: string; answer: string }>;
  updated: string;
};

export const collectionHubs: CollectionHub[] = [
  {
    slug: "pdf-tools",
    name: "PDF Tools",
    eyebrow: "Browser-local PDF suite",
    seoTitle: "Free Online PDF Tools – Merge, Split, Compress, Rotate & Convert Locally",
    seoDescription: "Use 9 free browser-local PDF tools: merge, split, compress, rotate, delete pages, add page numbers and convert between PDF, JPG and PNG with zero uploads.",
    headline: "Free online PDF tools that never upload your documents.",
    intro: "Combine packets, extract ranges, fix sideways scans, remove blank sheets, stamp page numbers and convert between PDF and images directly in your browser tab.",
    keywords: ["pdf tools", "free online pdf tools", "merge split compress pdf", "local pdf editor", "pdf converter no upload"],
    toolSlugs: [
      "merge-pdf",
      "split-pdf",
      "compress-pdf",
      "pdf-to-jpg",
      "pdf-to-png",
      "jpg-to-pdf",
      "rotate-pdf",
      "delete-pdf-pages",
      "add-page-numbers-to-pdf",
    ],
    guideSlugs: [
      "merge-pdf-files-without-uploading",
      "split-pdf-pages-and-extract-ranges",
      "compress-pdf-without-losing-readability",
      "convert-pdf-pages-to-jpg-resolution",
      "convert-pdf-to-lossless-png-images",
      "convert-jpg-and-png-to-pdf",
      "rotate-pdf-pages-permanently",
      "remove-pages-from-pdf-without-uploading",
      "add-page-numbers-to-pdf-documents",
    ],
    faq: [
      {
        question: "Do XXF PDF tools upload my contracts or scans to a server?",
        answer: "No. Every PDF tool parses, transforms and exports files locally inside your browser tab using pdf-lib and a same-origin PDF.js worker. Nothing leaves your device.",
      },
      {
        question: "Which PDF operations stay 100% lossless with selectable text?",
        answer: "Merge PDF, Split PDF, Rotate PDF, Delete PDF Pages, Add Page Numbers and Lossless Compress mode copy or update PDF page objects directly so fonts and vector text remain searchable.",
      },
      {
        question: "When should I use PDF to PNG instead of PDF to JPG?",
        answer: "Use PDF to PNG for small text, UI tables, diagrams and engineering drawings where JPEG compression halos would blur lines. Use PDF to JPG for lighter photo-heavy brochures and scans.",
      },
    ],
    updated: "2026-12-23",
  },
  {
    slug: "image-tools",
    name: "Image Tools",
    eyebrow: "Browser-local image suite",
    seoTitle: "Free Online Image Tools – Compress, Resize, Crop & Convert Locally",
    seoDescription: "Use 13 free browser-local image tools: compress, resize, crop, make collages, read/create QR codes and convert HEIC, SVG, AVIF, WebP, PNG and JPG without uploading.",
    headline: "Free online image tools for format conversion, resizing and cleanup.",
    intro: "Convert iPhone HEIC, web AVIF, WebP and SVG files to universal JPG or PNG, resize and crop to exact social ratios, compress web assets and decode QR screenshots locally.",
    keywords: ["image tools", "online image converter", "resize crop compress image", "heic svg avif webp converter"],
    toolSlugs: [
      "image-compressor",
      "image-resizer",
      "image-cropper",
      "heic-to-jpg",
      "svg-to-png",
      "avif-to-jpg",
      "png-to-jpg",
      "webp-to-jpg",
      "webp-to-png",
      "photo-collage-maker",
      "image-to-base64",
      "qr-code-generator",
      "qr-code-decoder",
    ],
    guideSlugs: [
      "prepare-images-for-the-web",
      "resize-images-without-distortion",
      "crop-images-for-social-and-web-ratios",
      "convert-iphone-heic-to-jpg-privately",
      "convert-svg-to-png-retina-resolution",
      "convert-avif-to-jpg-for-compatibility",
      "convert-png-to-jpg-transparent-background",
      "convert-webp-to-jpg-for-compatibility",
      "convert-webp-to-png-keep-transparency",
      "combine-photos-side-by-side",
    ],
    faq: [
      {
        question: "Do image conversions remove camera GPS and EXIF metadata?",
        answer: "Yes. Canvas-based exports create a clean bitmap without camera GPS coordinates or device tags, keeping web uploads lighter and safer to share.",
      },
      {
        question: "How do I avoid black backgrounds when converting PNG, WebP or AVIF to JPG?",
        answer: "Because JPEG has no transparency channel, XXF paints your chosen matte color (white by default) behind transparent pixels before encoding.",
      },
      {
        question: "Can I batch-convert multiple images at once?",
        answer: "Yes. All format converters and Image Resizer support batch queues with before-and-after byte comparisons and one-click ZIP downloads.",
      },
    ],
    updated: "2026-12-23",
  },
  {
    slug: "video-tools",
    name: "Video Tools",
    eyebrow: "Browser-local video & HLS suite",
    seoTitle: "Free Online Video & HLS Tools – Convert, Compress, Trim & Play M3U8",
    seoDescription: "Use 15 free browser-local video tools: play and convert M3U8/HLS, convert MOV/WebM/TS/GIF to MP4, compress, trim, merge, mute, make GIFs and generate subtitles.",
    headline: "Free online video and HLS tools powered by local FFmpeg.",
    intro: "Convert MOV, WebM, TS, M3U8 and GIF files to MP4, compress clips to an MB budget, trim or merge recordings, strip audio, build subtitles and inspect live HLS streams.",
    keywords: ["video tools", "online video converter", "m3u8 player", "mov webm to mp4", "compress trim merge video"],
    toolSlugs: [
      "m3u8-player",
      "video-to-m3u8",
      "m3u8-to-mp4",
      "ts-to-mp4",
      "mov-to-mp4",
      "webm-to-mp4",
      "gif-to-mp4",
      "video-compressor",
      "video-cutter",
      "merge-videos",
      "video-to-gif",
      "mp4-to-mp3",
      "remove-audio-from-video",
      "video-to-subtitles",
      "video-to-text",
    ],
    guideSlugs: [
      "understand-m3u8-hls-playback",
      "hls-test-streams",
      "convert-mp4-to-m3u8-and-host-hls",
      "convert-m3u8-to-mp4",
      "reduce-video-file-size",
      "convert-iphone-mov-to-mp4",
      "convert-webm-recording-to-mp4",
      "trim-video-by-time",
      "merge-videos-different-sizes",
      "generate-srt-subtitles-from-video",
    ],
    faq: [
      {
        question: "Are my local video files uploaded to a transcoding server?",
        answer: "No. Local video tools run FFmpeg WebAssembly inside your browser tab. Only URL-based stream tools fetch the remote HTTPS media URL you enter directly from its host.",
      },
      {
        question: "Which tool should I use for iPhone MOV or browser WebM recordings?",
        answer: "Use MOV to MP4 (fast copy or H.264 compatible mode) for iPhone clips and WebM to MP4 for screen recordings so they play smoothly in Windows, PowerPoint and mobile chat apps.",
      },
    ],
    updated: "2026-12-23",
  },
  {
    slug: "audio-tools",
    name: "Audio Tools",
    eyebrow: "Browser-local audio suite",
    seoTitle: "Free Online Audio Tools – Convert MP3, WAV, M4A, FLAC, Cut & Transcribe",
    seoDescription: "Use 9 free browser-local audio tools: convert M4A, FLAC, WAV and MP4 to MP3, convert MP3 to WAV, compress MP3s, trim with fades, join tracks and transcribe speech.",
    headline: "Free online audio tools for voice memos, podcasts and music clips.",
    intro: "Convert iPhone M4A voice memos and lossless FLAC masters to MP3, export editing-ready WAV files, cut with smooth fades, join tracks with optional silence and transcribe speech locally.",
    keywords: ["audio tools", "mp3 converter", "m4a flac wav to mp3", "mp3 cutter compressor", "audio to text"],
    toolSlugs: [
      "mp4-to-mp3",
      "m4a-to-mp3",
      "flac-to-mp3",
      "wav-to-mp3",
      "mp3-to-wav",
      "mp3-compressor",
      "mp3-cutter",
      "audio-joiner",
      "audio-to-text",
    ],
    guideSlugs: [
      "convert-iphone-voice-memos-to-mp3",
      "convert-flac-to-mp3-320kbps",
      "compress-mp3-to-fit-size-limit",
      "convert-wav-to-mp3-bitrate",
      "convert-mp3-to-wav-for-editing",
      "cut-mp3-with-fades",
      "join-audio-files-in-order",
      "transcribe-audio-to-text",
    ],
    faq: [
      {
        question: "What bitrate should I choose when converting WAV, M4A or FLAC to MP3?",
        answer: "96–128 kbps is clear and compact for spoken voice memos and podcasts; 192–320 kbps preserves stereo detail for music.",
      },
      {
        question: "Does converting MP3 to WAV restore lost audio quality?",
        answer: "No. Converting MP3 to WAV decodes the audio into uncompressed PCM so video editors and DAWs can seek cleanly, but it cannot recover detail already removed by MP3 encoding.",
      },
    ],
    updated: "2026-12-23",
  },
  {
    slug: "json-developer-tools",
    name: "JSON & Developer Tools",
    eyebrow: "Browser-local dev utilities",
    seoTitle: "Free Online JSON & Developer Tools – Format, Diff, Convert, JWT & Regex",
    seoDescription: "Use 29 free browser-local developer tools: format, validate, diff and convert JSON, YAML, CSV, XML, TypeScript, JSON Schema, JWT, UUID, Base64, UTF-8 and JavaScript regex.",
    headline: "Free JSON, data format and frontend developer tools with edge cases explained.",
    intro: "Inspect API payloads without losing 64-bit integer precision, compare JSON revisions, convert between JSON, YAML, CSV, XML and TypeScript, decode JWT time claims and test regex safely off the main thread.",
    keywords: ["json tools", "developer tools online", "json formatter diff validator", "jwt decoder", "regex tester"],
    toolSlugs: [
      "json-formatter",
      "json-validator",
      "json-diff",
      "json-minifier",
      "json-key-sorter",
      "json-escape-unescape",
      "json-to-typescript",
      "json-to-json-schema",
      "json-to-csv",
      "csv-to-json",
      "json-to-yaml",
      "yaml-to-json",
      "json-to-xml",
      "json-to-markdown-table",
      "properties-to-yaml",
      "jwt-decoder",
      "url-parser",
      "redirect-checker",
      "url-encoder-decoder",
      "base64-encoder-decoder",
      "utf-8-decoder",
      "html-entities",
      "sha256-hash",
      "uuid-generator",
      "uuid-validator",
      "regex-tester",
      "word-counter",
      "duplicate-line-remover",
    ],
    guideSlugs: [
      "how-to-format-and-validate-json",
      "compare-json-and-handle-escaped-strings",
      "convert-json-and-csv-safely",
      "json-to-typescript-workflow",
      "json-vs-yaml-for-configuration",
      "debug-jwt-tokens-safely",
      "diagnose-http-redirect-chains",
      "frontend-encoding-cheat-sheet",
      "test-javascript-regex-and-read-capture-groups",
    ],
    faq: [
      {
        question: "How does JSON Formatter preserve large 64-bit IDs?",
        answer: "Switch to Whitespace only mode in JSON Formatter to indent or minify raw JSON tokens without running JavaScript JSON.parse(), keeping large integer IDs and duplicate keys untouched.",
      },
      {
        question: "Does JWT Decoder verify cryptographic signatures?",
        answer: "No. JWT Decoder inspects headers, payload claims and exp/nbf/iat timestamps locally against your device clock. Signature verification always belongs on your server with your signing keys.",
      },
    ],
    updated: "2026-12-23",
  },
];

export function getCollectionHub(slug: string): CollectionHub | undefined {
  return collectionHubs.find((hub) => hub.slug === slug);
}

export function collectionHubForTool(toolSlug: string): CollectionHub | undefined {
  return collectionHubs.find((hub) => hub.toolSlugs.includes(toolSlug));
}
