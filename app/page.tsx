import type { Metadata } from "next";
import Link from "next/link";
import { AdSenseScript } from "@/components/AdSenseScript";
import { ToolExplorer } from "@/components/ToolExplorer";
import { collectionHubs } from "@/lib/collections";
import { guides } from "@/lib/guides";
import { toolResults } from "@/lib/tool-results";
import { tools } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Free Online JSON, Image & Video Tools",
  description:
    `Use ${tools.length} free online tools to format and compare JSON, convert MP3 and WAV, create subtitles, compress video and play HLS. No account required.`,
  twitter: { card: "summary_large_image", title: "Free Online JSON, Image & Video Tools — XXF Tools", description: `Explore ${tools.length} free tools for JSON, images, encoding and HLS video.`, images: ["/og.jpg"] },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://xxf.app/",
    siteName: "XXF Tools",
    title: "Free JSON, Frontend, Image & Video Tools — XXF Tools",
    description: `Use ${tools.length} free online tools for JSON, data conversion, encoding, images and HLS video. No account required.`,
    images: [{ url: "/og.jpg", width: 1536, height: 1024, alt: "XXF JSON, frontend, image and video tools" }],
  },
};

const homeFaqs = [
  {
    question: "Does XXF upload the data I paste into a tool?",
    answer: "Text and file transformations run in the current browser tab. XXF does not receive or store converter input. The redirect checker is the exception: it sends the starting URL and user-agent profile to the server, and URL-based video tools request media directly from its host.",
  },
  {
    question: "Are generated types and schemas ready for production?",
    answer: "They are starting points inferred from the sample you provide. Review optional fields, nullability, formats, ranges and business rules, then validate untrusted data at runtime.",
  },
  {
    question: "Why does every tool include its own guide?",
    answer: "Format conversion has edge cases that a button cannot explain. Each page documents the expected input, a reliable workflow, practical uses and limitations specific to that tool.",
  },
  {
    question: "Can I use XXF without creating an account?",
    answer: "Yes. The public tools are free to use without registration. Copy or download the result when you are finished because local editor contents are not stored as an account history.",
  },
];

const taskRoutes = [
  {
    title: "Rotate PDF pages",
    text: "Fix sideways or upside-down PDF pages permanently by 90°, 180° or 270° locally.",
    guide: "rotate-pdf-pages-permanently",
    tool: "rotate-pdf",
    guideLabel: "Rotate PDF pages permanently without uploading",
    label: "Open Rotate PDF",
  },
  {
    title: "Delete PDF pages",
    text: "Remove blank or unwanted sheets from a PDF losslessly in your browser.",
    guide: "remove-pages-from-pdf-without-uploading",
    tool: "delete-pdf-pages",
    guideLabel: "Delete unwanted pages from a PDF privately",
    label: "Open Delete PDF Pages",
  },
  {
    title: "Add page numbers to PDF",
    text: "Stamp vector Page 1 of N numbering with cover-page skipping locally.",
    guide: "add-page-numbers-to-pdf-documents",
    tool: "add-page-numbers-to-pdf",
    guideLabel: "Add page numbers and skip the cover page",
    label: "Open Add Page Numbers to PDF",
  },
  {
    title: "Convert PDF to PNG",
    text: "Export lossless high-DPI PNG images from PDF tables, slides and diagrams.",
    guide: "convert-pdf-to-lossless-png-images",
    tool: "pdf-to-png",
    guideLabel: "When lossless PNG beats JPG for PDF pages",
    label: "Open PDF to PNG Converter",
  },
  {
    title: "Merge PDF files",
    text: "Combine multiple PDFs in order while keeping selectable vector text intact.",
    guide: "merge-pdf-files-without-uploading",
    tool: "merge-pdf",
    guideLabel: "Merge PDFs privately without uploading",
    label: "Open Merge PDF",
  },
  {
    title: "Split a PDF",
    text: "Extract custom page ranges like 1-3, 5 or split every page into a ZIP.",
    guide: "split-pdf-pages-and-extract-ranges",
    tool: "split-pdf",
    guideLabel: "Extract PDF page ranges losslessly",
    label: "Open Split PDF",
  },
  {
    title: "Convert PDF to JPG",
    text: "Render PDF pages at 72–216 DPI to JPG or lossless PNG and download as ZIP.",
    guide: "convert-pdf-pages-to-jpg-resolution",
    tool: "pdf-to-jpg",
    guideLabel: "Pick the right DPI when saving PDF pages as JPG",
    label: "Open PDF to JPG Converter",
  },
  {
    title: "Compress a PDF",
    text: "Shrink heavy scanned PDFs locally or run lossless structure cleanup.",
    guide: "compress-pdf-without-losing-readability",
    tool: "compress-pdf",
    guideLabel: "Compress PDFs without losing readability",
    label: "Open Compress PDF",
  },
  {
    title: "Convert iPhone HEIC to JPG",
    text: "Decode Apple HEIC/HEIF photos locally in Chrome, Firefox or Safari.",
    guide: "convert-iphone-heic-to-jpg-privately",
    tool: "heic-to-jpg",
    guideLabel: "Convert iPhone HEIC photos to JPG privately",
    label: "Open HEIC to JPG Converter",
  },
  {
    title: "Convert SVG to Retina PNG",
    text: "Rasterize SVG files or pasted markup at 1x–4x with transparent backgrounds.",
    guide: "convert-svg-to-png-retina-resolution",
    tool: "svg-to-png",
    guideLabel: "Export sharp 2x–4x PNGs from SVG",
    label: "Open SVG to PNG Converter",
  },
  {
    title: "Convert AVIF to JPG",
    text: "Turn downloaded AVIF files into universal JPG or lossless PNG locally.",
    guide: "convert-avif-to-jpg-for-compatibility",
    tool: "avif-to-jpg",
    guideLabel: "Convert AVIF images for compatibility",
    label: "Open AVIF to JPG Converter",
  },
  {
    title: "Crop and rotate an image",
    text: "Frame photos to 1:1, 16:9, 4:5 or 9:16 ratios, rotate 90° and flip locally.",
    guide: "crop-images-for-social-and-web-ratios",
    tool: "image-cropper",
    guideLabel: "Crop images for social and web aspect ratios",
    label: "Open Image Cropper",
  },
  {
    title: "Combine JPG and PNG into PDF",
    text: "Reorder photos, pick A4, US Letter or fit-to-image pages and build one PDF locally.",
    guide: "convert-jpg-and-png-to-pdf",
    tool: "jpg-to-pdf",
    guideLabel: "Choose PDF page size and margins for photos",
    label: "Open JPG to PDF Converter",
  },
  {
    title: "Resize an image cleanly",
    text: "Scale JPG, PNG or WebP by pixels or percent while keeping aspect ratio locked.",
    guide: "resize-images-without-distortion",
    tool: "image-resizer",
    guideLabel: "Resize images without stretching or upscaling",
    label: "Open Image Resizer",
  },
  {
    title: "Convert PNG to JPG",
    text: "Fill transparent backgrounds with white or a custom color and compare byte savings.",
    guide: "convert-png-to-jpg-transparent-background",
    tool: "png-to-jpg",
    guideLabel: "Avoid black backgrounds when converting PNG to JPG",
    label: "Open PNG to JPG Converter",
  },
  {
    title: "Convert WebP to JPG",
    text: "Turn downloaded WebP images into standard JPGs for uploaders and office apps.",
    guide: "convert-webp-to-jpg-for-compatibility",
    tool: "webp-to-jpg",
    guideLabel: "Convert WebP images for universal compatibility",
    label: "Open WebP to JPG Converter",
  },
  {
    title: "Convert WebP to PNG",
    text: "Export lossless PNG files while preserving transparent edges and alpha channels.",
    guide: "convert-webp-to-png-keep-transparency",
    tool: "webp-to-png",
    guideLabel: "Keep transparency when converting WebP to PNG",
    label: "Open WebP to PNG Converter",
  },
  {
    title: "Transcribe a video",
    text: "Replay a spoken passage and export notes with optional timestamps.",
    guide: "transcribe-video-to-text-with-timestamps",
    tool: "video-to-text",
    guideLabel: "Turn MP4 speech into timestamped notes",
    label: "Open Video to Text",
  },
  {
    title: "Turn audio into text",
    text: "Review a voice memo or interview and copy the corrected transcript.",
    guide: "transcribe-audio-to-text",
    tool: "audio-to-text",
    guideLabel: "Transcribe a voice recording",
    label: "Open Audio to Text",
  },
  {
    title: "Convert M4A to MP3",
    text: "Create an MP3 copy of a voice memo for another player.",
    guide: "convert-iphone-voice-memos-to-mp3",
    tool: "m4a-to-mp3",
    guideLabel: "Convert an iPhone voice memo",
    label: "Open M4A to MP3 Converter",
  },
  {
    title: "Convert FLAC to MP3",
    text: "Compare 192 and 320 kbps while keeping your lossless master.",
    guide: "convert-flac-to-mp3-320kbps",
    tool: "flac-to-mp3",
    guideLabel: "Choose an MP3 bitrate for music",
    label: "Open FLAC to MP3 Converter",
  },
  {
    title: "Compress an MP3",
    text: "Estimate the file size and check how many bytes you saved.",
    guide: "compress-mp3-to-fit-size-limit",
    tool: "mp3-compressor",
    guideLabel: "Fit a recording under a size limit",
    label: "Open MP3 Compressor",
  },
  {
    title: "Convert MP3 to WAV",
    text: "Pick a PCM sample rate and channel count for your editor.",
    guide: "convert-mp3-to-wav-for-editing",
    tool: "mp3-to-wav",
    guideLabel: "Choose the right WAV settings",
    label: "Open MP3 to WAV Converter",
  },
  {
    title: "Convert WAV to MP3",
    text: "Compare MP3 bitrates and estimate the download size.",
    guide: "convert-wav-to-mp3-bitrate",
    tool: "wav-to-mp3",
    guideLabel: "Compare voice and music bitrates",
    label: "Open WAV to MP3 Converter",
  },
  {
    title: "Merge audio files",
    text: "Order recordings and add optional silence between them.",
    guide: "join-audio-files-in-order",
    tool: "audio-joiner",
    guideLabel: "How to join MP3 and WAV clips",
    label: "Open Audio Joiner",
  },
  {
    title: "Mute a video",
    text: "Remove sound while keeping a compatible video stream intact.",
    guide: "mute-video-without-reencoding",
    tool: "remove-audio-from-video",
    guideLabel: "How to verify a silent MP4",
    label: "Open Remove Audio from Video",
  },
  {
    title: "Generate subtitles",
    text: "Create timed captions, review the words and save SRT or WebVTT.",
    guide: "generate-srt-subtitles-from-video",
    tool: "video-to-subtitles",
    guideLabel: "How to create and check an SRT file",
    label: "Open Video to Subtitles",
  },
  {
    title: "Convert GIF to MP4",
    text: "Set a fixed play count and turn a short animation into a silent MP4.",
    guide: "convert-gif-to-looping-mp4",
    tool: "gif-to-mp4",
    guideLabel: "How to repeat a GIF in an MP4",
    label: "Open GIF to MP4 Converter",
  },
  {
    title: "Trim a video",
    text: "Set start and end times, preview the cut and rotate the saved MP4.",
    guide: "trim-video-by-time",
    tool: "video-cutter",
    guideLabel: "How to trim a video by time",
    label: "Open Video Cutter",
  },
  {
    title: "Cut an MP3",
    text: "Listen to a selection and soften the edges with short fades.",
    guide: "cut-mp3-with-fades",
    tool: "mp3-cutter",
    guideLabel: "How to trim MP3 without abrupt cuts",
    label: "Open MP3 Cutter",
  },
  {
    title: "Convert WebM to MP4",
    text: "Make a browser recording easier to play and share with H.264 video.",
    guide: "convert-webm-recording-to-mp4",
    tool: "webm-to-mp4",
    guideLabel: "How to convert a WebM screen recording",
    label: "Open WebM to MP4 Converter",
  },
  {
    title: "Merge videos",
    text: "Arrange clips, choose a frame shape and keep mixed orientations in view.",
    guide: "merge-videos-different-sizes",
    tool: "merge-videos",
    guideLabel: "How to join landscape and portrait clips",
    label: "Open Video Merger",
  },
  {
    title: "Extract audio from MP4",
    text: "Choose a start point, trim an excerpt and compare MP3 bitrates.",
    guide: "extract-audio-from-mp4",
    tool: "mp4-to-mp3",
    guideLabel: "How to trim audio and choose a bitrate",
    label: "Convert MP4 to MP3",
  },
  {
    title: "Make a GIF from a video",
    text: "Trim a short MP4 or MOV and check the loop before sharing it.",
    guide: "make-a-gif-from-video",
    tool: "video-to-gif",
    guideLabel: "How to make a smaller looping GIF",
    label: "Convert video to GIF",
  },
  {
    title: "Compress video for sharing",
    text: "Compare the original file against a smaller MP4 or an estimated MB target.",
    guide: "reduce-video-file-size",
    tool: "video-compressor",
    guideLabel: "How to fit a video under an upload limit",
    label: "Open Video Compressor",
  },
  {
    title: "Convert MOV to MP4",
    text: "Choose a fast copy or make an H.264 MP4 for wider playback.",
    guide: "convert-iphone-mov-to-mp4",
    tool: "mov-to-mp4",
    guideLabel: "How to share iPhone MOV files on Windows",
    label: "Open MOV to MP4 Converter",
  },
  {
    title: "Convert TS to MP4",
    text: "Join consecutive TS segments, spot numbering gaps and preview the result.",
    guide: "merge-ts-files-to-mp4",
    tool: "ts-to-mp4",
    guideLabel: "How to merge TS files in order",
    label: "Open TS to MP4 Converter"
  },
  {
    title: "Convert M3U8 to MP4",
    text: "Choose one HLS quality or merge local TS files, then preview the finished MP4.",
    guide: "convert-m3u8-to-mp4",
    tool: "m3u8-to-mp4",
    guideLabel: "How to save HLS recordings as MP4",
    label: "Open M3U8 to MP4 Converter"
  },
  {
    title: "Convert MP4 to M3U8",
    text: "Set M3U8 encoder quality, copy an FFmpeg command or download the HLS package.",
    guide: "convert-mp4-to-m3u8-and-host-hls",
    tool: "video-to-m3u8",
    guideLabel: "MP4 to M3U8 conversion and hosting guide",
    label: "Open MP4 to M3U8 Converter"
  },
  {
    title: "Convert a URL to M3U8",
    text: "Start with a direct MP4 link and download the playlist and video segments.",
    guide: "url-to-m3u8",
    tool: "video-to-m3u8",
    anchor: "#url-to-m3u8",
    guideLabel: "Which video links work with HLS conversion?",
    label: "Open URL to M3U8 Converter"
  },
  {
    title: "Test an HLS stream",
    text: "Play an M3U8 URL, switch quality and check the buffer at different playback speeds.",
    guide: "hls-test-streams",
    tool: "m3u8-player",
    guideLabel: "Copy HLS test streams and M3U8 sample URLs",
    label: "Open M3U8 Player Online"
  },
  {
    title: "Check JWT expiry",
    text: "Decode a test JWT, compare the intended audience and check the time left before expiry.",
    guide: "debug-jwt-tokens-safely",
    tool: "jwt-decoder",
    guideLabel: "How to read JWT time claims",
    label: "Open JWT Decoder"
  },
  {
    title: "Decode UTF-8 bytes",
    text: "Turn hex or decimal byte lists into text and check the bytes behind an emoji.",
    guide: "decode-utf-8-hex-to-text",
    tool: "utf-8-decoder",
    guideLabel: "How to read a UTF-8 byte sequence",
    label: "Open UTF-8 Decoder"
  },
  {
    title: "Convert Java properties to YAML",
    text: "Preview application.properties with nested or flat keys and preserve leading zeros.",
    guide: "convert-application-properties-to-yaml",
    tool: "properties-to-yaml",
    guideLabel: "How to move Spring Boot settings to YAML",
    label: "Open Properties to YAML"
  },
  {
    title: "Trace a redirect chain",
    text: "Check 301 and 302 responses and find where a campaign tag disappeared.",
    guide: "diagnose-http-redirect-chains",
    tool: "redirect-checker",
    guideLabel: "How to spot extra hops and lost parameters",
    label: "Open Redirect Chain Checker"
  },
  {
    title: "Convert an image to Base64",
    text: "Copy a data URL or decode a Base64 image and check its dimensions.",
    guide: "convert-images-to-base64-data-urls",
    tool: "image-to-base64",
    guideLabel: "When to use a data URL or raw Base64",
    label: "Open Image to Base64"
  },
  {
    title: "Check UUIDs in bulk",
    text: "Find duplicate GUIDs, inspect their versions and read v7 timestamps.",
    guide: "check-uuid-version-and-timestamp",
    tool: "uuid-validator",
    guideLabel: "How to check UUID versions and dates",
    label: "Open UUID Validator"
  },
  {
    title: "Encode URL-safe Base64",
    text: "Compare standard Base64 with unpadded Base64URL and decode both to UTF-8 text.",
    guide: "frontend-encoding-cheat-sheet",
    tool: "base64-encoder-decoder",
    guideLabel: "How to preserve plus signs in a query",
    label: "Open Base64 Encoder & Decoder"
  },
  {
    title: "Encode a URL or form value",
    text: "Check how spaces, plus signs and %2B behave in a query value.",
    guide: "frontend-encoding-cheat-sheet",
    tool: "url-encoder-decoder",
    guideLabel: "URL encoding and Base64 guide",
    label: "Open URL Encoder & Decoder"
  },
  {
    title: "Make JSON pretty",
    check: true,
    text: "Indent a compact API response while preserving long IDs and duplicate keys.",
    guide: "how-to-format-and-validate-json",
    tool: "json-formatter",
    guideLabel: "How to format JSON with large numbers",
    label: "Open JSON Formatter"
  },
  {
    title: "Test a JavaScript regex",
    text: "Inspect matched text, UTF-16 offsets and numbered or named capture groups.",
    guide: "test-javascript-regex-and-read-capture-groups",
    tool: "regex-tester",
    guideLabel: "Regex matching and capture-group guide",
    label: "Open Regex Tester"
  },
  {
    title: "Count text in the correct unit",
    text: "Compare words, visible clusters, Unicode points and encoded bytes.",
    guide: "count-words-unicode-characters-and-utf8-bytes",
    tool: "word-counter",
    guideLabel: "Word, Unicode and UTF-8 counting guide",
    label: "Open Word & Character Counter"
  },
  {
    title: "Create and verify a QR code",
    text: "Generate a PNG or SVG and check the exact decoded destination.",
    guide: "create-qr-code-and-test-scan",
    tool: "qr-code-generator",
    guideLabel: "QR generation and scan-testing guide",
    label: "Open QR Code Generator"
  },
  {
    title: "Clean a keyword or URL list",
    text: "Remove repeated lines, choose case rules and preserve or sort the order.",
    guide: "remove-duplicate-lines-and-sort-text",
    tool: "duplicate-line-remover",
    guideLabel: "Duplicate-line cleanup and sorting guide",
    label: "Open Duplicate Line Remover"
  },
  {
    title: "Compare JSON revisions",
    text: "Inspect value changes and decode escaped strings at the correct layer.",
    guide: "compare-json-and-handle-escaped-strings",
    tool: "json-diff",
    guideLabel: "JSON comparison and escaped-string guide",
    label: "Open JSON Diff"
  },
  {
    "title": "Combine photos into one image",
    "text": "Choose a layout, check crops and export a JPG or PNG.",
    "guide": "combine-photos-side-by-side",
    "tool": "photo-collage-maker",
    "guideLabel": "Side-by-side photo and grid guide",
    "label": "Open Photo Collage Maker"
  },
  {
    "title": "Read a QR code on this device",
    "text": "Extract a link or copy coordinates from a QR screenshot without a camera.",
    "guide": "read-qr-code-from-screenshot",
    "tool": "qr-code-decoder",
    "guideLabel": "Read a QR code from a screenshot",
    "label": "Open QR Code Decoder"
  }
];

const featuredGuideSlugs = ["understand-m3u8-hls-playback", "prepare-images-for-the-web", "convert-json-and-csv-safely", "how-to-format-and-validate-json", "diagnose-http-redirect-chains", "json-to-typescript-workflow"];

export default function Home() {
  const featuredGuides = featuredGuideSlugs.map((slug) => guides.find((guide) => guide.slug === slug)!);
  const moreGuides = guides.filter((guide) => !featuredGuideSlugs.includes(guide.slug));
  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://xxf.app/#organization",
        name: "XXF Tools",
        url: "https://xxf.app/",
        logo: { "@type": "ImageObject", url: "https://xxf.app/icon-512.png", width: 512, height: 512 },
        sameAs: ["https://github.com/sufaith/xxf-json-frontend-toolbox"],
        founder: { "@id": "https://xxf.app/authors/sufaith/#person" },
        publishingPrinciples: "https://xxf.app/editorial-policy/",
      },
      {
        "@type": "Person",
        "@id": "https://xxf.app/authors/sufaith/#person",
        name: "Sufaith",
        url: "https://xxf.app/authors/sufaith/",
        sameAs: ["https://github.com/sufaith"],
      },
      {
        "@type": "WebSite",
        "@id": "https://xxf.app/#website",
        name: "XXF Tools",
        url: "https://xxf.app/",
        description: "Private browser-based JSON, frontend, image and video tools.",
        inLanguage: "en",
        publisher: { "@id": "https://xxf.app/#organization" },
      },
      {
        "@type": "WebPage",
        "@id": "https://xxf.app/#webpage",
        url: "https://xxf.app/",
        name: "Free JSON, Frontend, Image & Video Tools",
        description: `Use ${tools.length} free online tools for JSON, data conversion, encoding, images and HLS video. No account required.`,
        inLanguage: "en",
        isPartOf: { "@id": "https://xxf.app/#website" },
        about: { "@id": "https://xxf.app/#organization" },
        author: { "@id": "https://xxf.app/authors/sufaith/#person" },
        mainEntity: { "@id": "https://xxf.app/#tools" },
        reviewedBy: { "@id": "https://xxf.app/#organization" },
        datePublished: "2026-08-02",
        lastReviewed: "2026-10-06",
        publishingPrinciples: "https://xxf.app/editorial-policy/",
        dateModified: "2026-12-30",
      },
      {
        "@type": "ItemList",
        "@id": "https://xxf.app/#tools",
        name: "XXF browser tools",
        numberOfItems: tools.length,
        itemListElement: tools.map((tool, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: tool.name,
          description: tool.description,
          url: `https://xxf.app/tools/${tool.slug}/`,
        })),
      },
    ],
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: homeFaqs.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
  };

  return (
    <main className="home-tool-directory">
      <AdSenseScript />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <section className="home-tool-directory__inner shell" id="tools" aria-label="XXF tools">
        <header className="home-directory-intro">
          <div>
            <span className="kicker">Free · browser-local · no account</span>
            <h1>Useful browser tools, with the edges explained.</h1>
          </div>
          <p>Convert JSON, data, images, audio and video without uploading working files. Every tool includes a reproducible example, review notes and format-specific limitations.</p>
          <dl aria-label="XXF content summary">
            <div><dt>{tools.length}</dt><dd>working tools</dd></div>
            <div><dt>{guides.length}</dt><dd>original guides</dd></div>
            <div><dt>{Object.keys(toolResults).length}</dt><dd>verified outputs</dd></div>
          </dl>
        </header>
        <ToolExplorer />
      </section>

      <section className="home-value-section shell" aria-labelledby="collection-hubs-title">
        <div className="section-heading"><div><span className="kicker">Browse by workflow suite</span><h2 id="collection-hubs-title">Dedicated tool hubs</h2></div></div>
        <div className="guide-grid">
          {collectionHubs.map((hub, index) => (
            <Link className="guide-card" href={`/collections/${hub.slug}/`} key={hub.slug}>
              <span>{String(index + 1).padStart(2, "0")} · {hub.toolSlugs.length} tools</span>
              <h3>{hub.name}</h3>
              <p>{hub.intro}</p>
              <b>Open hub ↗</b>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-value-section shell" aria-labelledby="task-routes-title">
        <div className="section-heading"><div><span className="kicker">Choose your next step</span><h2 id="task-routes-title">Start with a task</h2></div></div>
        <div className="home-task-routes">{taskRoutes.map((route) => <article key={route.guide}><h3>{route.title}</h3><p>{route.text}</p><Link href={`/guides/${route.guide}/`}>{route.guideLabel} →</Link>{route.check && <Link href="/tools/json-validator/">Validate a JSON object or array →</Link>}<Link href={`/tools/${route.tool}/${route.anchor ?? ""}`}>{route.label} →</Link></article>)}</div>
      </section>

      <section className="home-value-section shell" aria-labelledby="why-xxf-title">
        <div className="section-heading section-heading--split">
          <div><span className="kicker">Built for careful work</span><h2 id="why-xxf-title">A useful result includes the edges</h2></div>
          <p>XXF combines focused browser tools with explanations of what each conversion preserves, what it cannot infer and what deserves review before production use</p>
        </div>
        <div className="trust-grid">
          <article className="trust-card trust-card--dark"><span>01</span><h3>Local by default</h3><p>JSON, text, image and video transformations run on your device, keeping work-in-progress payloads out of an upload queue</p><b><Link href="/privacy/">Review data boundaries →</Link></b></article>
          <article className="trust-card"><span>02</span><h3>Specific guidance</h3><p>Every tool page includes a reproducible example, workflow, useful scenarios, format-specific limitations and a visible review date</p><b><Link href="/editorial-policy/">Review standards →</Link></b></article>
          <article className="trust-card trust-card--accent"><span>03</span><h3>Reviewable output</h3><p>Keep the source visible, inspect errors, compare the result and copy or download only after it matches the destination contract</p><b>Input → review → output</b></article>
        </div>
      </section>

      <section className="home-value-section shell" id="guides" aria-labelledby="guides-title">
        <div className="section-heading section-heading--split">
          <div><span className="kicker">Technical field notes</span><h2 id="guides-title">Understand the format, not only the conversion</h2></div>
          <p>Original guides cover syntax, runtime validation, data-shape mismatches and security boundaries that are easy to miss in a one-click workflow</p>
        </div>
        <div className="guide-grid">
          {featuredGuides.map((guide, index) => <Link className="guide-card" href={`/guides/${guide.slug}/`} key={guide.slug}><span>{String(index + 1).padStart(2, "0")} · {guide.readTime}</span><h3>{guide.title}</h3><p>{guide.description}</p><b>Read guide ↗</b></Link>)}
        </div>
        <nav className="home-more-guides" aria-label="More practical guides">
          <h3>More format and browser guides</h3>
          <ul>{moreGuides.map((guide) => <li key={guide.slug}><span>{guide.topic}</span><Link href={`/guides/${guide.slug}/`}>{guide.title} →</Link></li>)}</ul>
        </nav>
        <div className="guide-hub-link"><Link className="primary-button primary-button--large" href="/guides/">Browse all {guides.length} guides <span>↗</span></Link></div>
      </section>

      <section className="home-faq-section">
        <div className="shell faq-layout">
          <div><span className="kicker">Before you paste</span><h2>Know where the data goes</h2><p>Use the public tools without an account, then copy or download the reviewed result</p></div>
          <div className="faq-list">
            {homeFaqs.map((item) => <details key={item.question}><summary>{item.question}<span>+</span></summary><p>{item.answer}</p></details>)}
          </div>
        </div>
      </section>
    </main>
  );
}
