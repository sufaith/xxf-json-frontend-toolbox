import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "XXF Tools Updates and Maintenance Log",
  description: "A dated record of meaningful XXF Tools changes, verification work, documentation improvements and privacy-sensitive feature updates.",
  alternates: { canonical: "/updates/" },
};

const updates = [
  {
    date: "2026-12-23",
    title: "Advanced PDF tools and dedicated workflow hubs",
    summary: "Four more local PDF utilities plus five topic collection hubs connecting tools and guides.",
    changes: [
      "Rotate PDF pages permanently, delete unwanted pages, stamp vector page numbers and export lossless high-DPI PNGs",
      "Published dedicated /collections/ hubs for PDF Tools, Image Tools, Video Tools, Audio Tools and JSON & Developer Tools",
      "Connected tool breadcrumbs, homepage navigation, XML/HTML sitemaps and llms.txt to every hub",
    ],
  },
  {
    date: "2026-12-23",
    title: "PDF toolkit and HEIC / SVG / AVIF / Cropper tools",
    summary: "Eight browser-local tools covering PDF merging, splitting, rendering, compression and modern image formats.",
    changes: [
      "Merge PDFs, extract custom page ranges, render PDF pages at 72–216 DPI and compress scanned PDFs locally",
      "Convert iPhone HEIC, vector SVG (files or pasted code) and AVIF images to universal JPG or PNG",
      "Crop, rotate 90° and flip PNG, JPG and WebP images with social aspect ratio presets",
    ],
  },
  {
    date: "2026-12-23",
    title: "JPG to PDF, image resizing and PNG / WebP converters",
    summary: "Five browser-local image and PDF tools with matte background controls and batch ZIP export.",
    changes: [
      "Combine up to 30 JPG, PNG or WebP images into a single A4, US Letter or fit-to-image PDF",
      "Resize images by exact pixels, presets or percentage with aspect-ratio lock and no-upscale protection",
      "Convert PNG to JPG, WebP to JPG and transparent WebP to lossless PNG locally",
    ],
  },
  {
    date: "2026-12-23",
    title: "Audio and video transcripts, MP3 conversion and compression",
    summary: "Five local tools for voice notes, music libraries and spoken video.",
    changes: [
      "Transcribe sections of audio and video with optional timestamps and replay",
      "Convert M4A and FLAC recordings into MP3 listening copies",
      "Compare estimated and actual MP3 sizes before sharing",
    ],
  },
  {
    date: "2026-12-23",
    title: "Audio converters, video muting and timed captions",
    summary: "Convert MP3 and WAV, arrange recordings and prepare a video for silent playback.",
    changes: [
      "Set WAV sample rates, choose MP3 bitrates or add gaps between clips",
      "Remove all audio tracks from the exported MP4",
      "Review local speech recognition or type captions and download SRT, WebVTT or TXT",
    ],
  },
  {
    date: "2026-12-23",
    title: "Cut clips, join videos and export GIF or WebM as MP4",
    summary: "Five new tools include sample files, local editing and playback checks.",
    changes: [
      "Preview a video or MP3 selection before exporting it",
      "Arrange up to six clips in a landscape, square or portrait frame",
      "Choose how many times a GIF plays or convert WebM sound to AAC",
    ],
  },
  {
    date: "2026-12-23",
    title: "Extract audio, make GIFs and convert local videos",
    summary: "Use a five-second test clip or a local video in four new browser tools.",
    changes: [
      "Trim the first audio track to MP3 or turn a short scene into a looping GIF",
      "Compress an MP4 against a size estimate and compare the result",
      "Convert QuickTime MOV files with fast copy or H.264 encoding",
    ],
  },
  {
    date: "2026-12-23",
    title: "Save recorded HLS as MP4",
    summary: "Choose a rendition from an HLS master playlist or combine local MPEG-TS segments.",
    changes: [
      "Inspect segment count and duration before copying tracks into an MP4",
      "Preview the result in your browser before download",
      "Sort M3U entries by number or remove repeated entries on request",
    ],
  },
  {
    date: "2026-12-22",
    title: "Image Base64 conversion and UUID inspection",
    summary: "Preview encoded images and inspect batches of existing identifiers in your browser.",
    changes: [
      "Switch between raw Base64 and image data URLs, then download the decoded file",
      "Check UUID versions, duplicate rows and version 7 timestamps",
      "Compare URL component and form encoding or check an expected JSON root type",
    ],
  },
  {
    date: "2026-12-22",
    title: "UTF-8 decoding and Java properties conversion",
    summary: "Two new local tools handle byte lists and configuration files.",
    changes: [
      "Decode hex, decimal and percent-escaped UTF-8 or swap directions to encode text",
      "Convert properties to nested or flat YAML and find key conflicts",
      "Compare JWT audience text and reproduce M3U8 encoder settings with FFmpeg",
    ],
  },
  {
    date: "2026-12-21",
    title: "Redirect changes, JSON formatting and QR locations",
    summary: "Inspect what changed in a redirect chain or what a file contains before copying the result.",
    changes: [
      "Compare each HTTP hop for dropped, added or changed query parameters",
      "Choose Whitespace only in JSON Formatter to keep large IDs, repeated keys and number spelling",
      "Inspect a QR link’s host and path or copy latitude and longitude from a geo URI",
    ],
  },
  {
    date: "2026-12-20",
    title: "Direct video URLs and HLS playback controls",
    summary: "Convert an HTTPS video link to a downloadable HLS package or inspect an existing playlist.",
    changes: [
      "Download supported public videos in the browser with a size limit and cancel control",
      "Change playback speed, check the continuous buffer and see the segment being played in Hls.js",
      "Return to the live position on supported streams or retry a failed playlist",
    ],
  },
  {
    date: "2026-12-20",
    title: "Video playlists, encoder quality and JWT expiry",
    summary: "Choose an output for your video player or inspect a synthetic Bearer header locally.",
    changes: [
      "Build an M3U playlist from filenames or direct HTTPS links",
      "Compare H.264 quality at CRF 18, 23 and 28 in the MP4 to M3U8 converter",
      "See how long ago a JWT expired or how much time remains at the last check",
    ],
  },
  {
    date: "2026-12-17",
    title: "Codex Reset Tracker",
    summary: "Track personal Codex limits alongside public reset history and community forecasts.",
    changes: [
      "Import limit lines from /status or enter local reset times manually",
      "Compare remaining quota with time left and export calendar reminders",
      "Switch the tracker between English and Simplified Chinese",
    ],
  },
  {
    date: "2026-12-16",
    title: "Adaptive HLS samples and playback quality controls",
    summary: "Compare fixed and adaptive M3U8 streams using the same 13-second test pattern.",
    changes: [
      "Copy HTTPS sample URLs and open each one in the player",
      "Choose a quality level for compatible multivariant streams in Hls.js",
      "Try a cross-origin read of the master playlist, a variant and its first segment",
    ],
  },
  {
    date: "2026-12-16",
    title: "MP4 to HLS conversion and playback checks",
    summary: "Try the same 13-second test pattern in the converter and player.",
    changes: [
      "Fixed FFmpeg loading in the static build and aligned keyframes with segment targets",
      "Check TS references and report playlist duration before downloading the ZIP",
      "Show video resolution, Hls.js playlist details and the type of failed request",
      "Added working MP4 and HLS samples and replay instructions to both video guides",
    ],
  },
  {
    date: "2026-12-16",
    title: "Redirect chain checks for site migrations",
    summary: "Compare a live redirect with the destination you intended.",
    changes: [
      "Show the first redirect, hop count and final HTTP status separately",
      "Compare the expected URL locally and flag host, path or query differences",
      "Replay a measured www redirect and copy the observed chain",
    ],
  },
  {
    date: "2026-12-14",
    title: "JavaScript regex tests and Unicode text counts",
    summary: "Added two local text-analysis tools with task guides and homepage links.",
    changes: [
      "Test regex matches and capture groups in a cancellable worker with a two-second deadline",
      "Inspect UTF-16 match ranges and export bounded JSON match reports",
      "Count words, graphemes, Unicode code points, UTF-16 units and UTF-8 bytes separately",
      "Published two worked guides and expanded English keywords and Chinese search aliases",
    ],
  },
  {
    date: "2026-12-14",
    title: "QR generation and text-list cleanup",
    summary: "Added two practical browser tools with matching guides and homepage task links.",
    changes: [
      "Generate static QR codes from URLs or text and download PNG or SVG with a four-module quiet zone",
      "Remove duplicate and blank lines, choose case rules, retain original order or sort naturally",
      "Published QR verification and text cleanup guides with reproducible examples",
      "Expanded homepage task links, English keywords and Chinese tool-search aliases",
    ],
  },
  {
    date: "2026-12-14",
    title: "JSON comparison, string escaping and searchable tools",
    summary: "Added two local JSON utilities and search across all 33 tools by name, task and English or Chinese keywords.",
    changes: [
      "Compare JSON values with added, removed and changed paths, optional unordered arrays and downloadable reports",
      "Escape plain text into a JSON string or decode quoted strings with visible syntax feedback",
      "Find tools by keywords and category, including Chinese task names",
      "Published a worked JSON comparison guide and linked the new workflow from the homepage",
    ],
  },
  {
    date: "2026-12-14",
    title: "JSON minification and practical image export controls",
    summary: "Expanded three tool guides and made image controls match the documented workflows.",
    changes: [
      "Added JSON minification examples, source-fidelity limits and visible syntax errors",
      "Enabled 100% image quality so PNG output can skip intentional RGB quantization and show size increases honestly",
      "Keep both Columns and Rows presets available for two-photo collages",
      "Documented batch compression, dimensions, cropping, watermark choices and export formats",
    ],
  },
  {
    date: "2026-12-14",
    title: "XML roots, recursive key sorting and CSV export examples",
    summary: "Improved three tool guides and corrected XML output that could contain multiple document roots.",
    changes: [
      "Add a root wrapper where needed, map top-level array entries to item elements and check generated XML structure",
      "Document recursive key sorting, preserved array positions and canonicalization limits",
      "Add CSV examples for later-row fields, multiline cells, nested values and spreadsheet import types",
      "Refresh titles, descriptions, task links and visible error guidance",
    ],
  },
  {
    date: "2026-12-13",
    title: "YAML exports, Markdown headers and JSON Schema drafts",
    summary: "Expanded three conversion guides and fixed Markdown table headers and line-break handling.",
    changes: [
      "Added JSON-to-YAML examples and clarified dotted keys versus Java property files",
      "Escape pipes in Markdown headers and normalize LF, CRLF and CR cell line breaks",
      "Explained Draft 2020-12 generation, required keys, extra fields and array inference limits",
      "Added visible conversion errors and refreshed titles, descriptions and task links",
    ],
  },
  {
    date: "2026-12-13",
    title: "Unicode Base64, TypeScript drafts and YAML conversion checks",
    summary: "Expanded task examples and made conversion errors visible for three more tools.",
    changes: [
      "Added Unicode Base64 round trips and direction-aware sample input",
      "Documented nested TypeScript interfaces, nulls, empty arrays and runtime validation limits",
      "Added YAML scalar, alias and block-string examples and reject non-finite numbers instead of silently converting them to null",
      "Updated titles, descriptions, common-task links and source references",
    ],
  },
  {
    date: "2026-12-13",
    title: "URL inspection, exact text hashing and fresh UUID batches",
    summary: "Expanded three task guides and fixed empty-text hashing and UUID batch controls.",
    changes: [
      "Added URL examples for repeated keys, plus signs, fragments and nested query values",
      "Enabled SHA-256 calculation for empty strings and whitespace-only input",
      "Added Regenerate UUIDs and explicit validation of whole-number counts from 1 to 100",
      "Refreshed titles, descriptions, common-task links and worked examples",
    ],
  },
  {
    date: "2026-12-13",
    title: "HTML entities, JSON syntax and CSV export workflows",
    summary: "Added worked examples for three more tools and visible error guidance for JSON and CSV input.",
    changes: [
      "Explained named and numeric HTML entities, escaping and double-encoded text",
      "Added invalid JSON and array examples and clarified syntax versus schema checks",
      "Documented CSV exports, quoted multiline fields and string preservation, including a Harvest CSV workflow",
      "Updated titles and descriptions and linked common tasks to their examples",
    ],
  },
  {
    date: "2026-12-13",
    title: "Redirect, QR image and URL encoding task examples",
    summary: "Expanded three tool guides around specific tasks and made URL decoding errors visible in the workspace.",
    changes: [
      "Added examples for 301 checks, redirect chains and desktop/mobile comparisons",
      "Explained screenshot and Wi-Fi QR decoding with a synthetic configuration payload",
      "Added reproducible UTF-8 and percent-decoding examples, including plus signs and malformed input",
      "Linked common tasks directly to their explanations and refreshed page titles and descriptions",
    ],
  },
  {
    date: "2026-12-13",
    title: "Readable JWT time claims",
    summary: "Added a local time-claim review to JWT Decoder while keeping signature verification explicitly separate.",
    changes: [
      "Show exp, nbf and iat as UTC dates with a comparison against the device clock at decode time",
      "Explain missing, nonnumeric and out-of-range dates and allow the comparison to be refreshed",
      "Reject encrypted five-part JWE input with a specific explanation",
      "Updated the JWT guide with a reproducible fixed-clock example",
    ],
  },
  {
    date: "2026-12-12",
    title: "Task guides and targeted troubleshooting",
    summary: "Connected practical guides to the tools and added symptom-based checks for common workflow failures.",
    changes: [
      "Published guides for MP4-to-HLS hosting, side-by-side photos and QR screenshots",
      "Linked all 16 guides from the homepage and added three task starting points",
      "Added 18 troubleshooting cases across JSON, CSV, TypeScript, images, HLS and QR screenshots",
      "Added guide-library shortcuts to the relevant troubleshooting sections",
    ],
  },
  {
    date: "2026-11-27",
    title: "Decode QR codes from images without uploading them",
    summary: "Added a browser-local QR Code Decoder for saved images and screenshots.",
    changes: [
      "Choose an image, drag it into the page or paste a screenshot from the clipboard",
      "Inspect decoded text, copy it or download a text file without opening embedded links",
      "Added a reproducible sample and regression checks for Unicode, rotated and inverted codes",
    ],
  },
  {
    date: "2026-11-03",
    title: "Prevent missing columns in JSON to CSV exports",
    summary: "The CSV exporter now includes keys from every input record, including fields that appear only in later rows.",
    changes: [
      "Preserved the first-seen column order and left missing values empty",
      "Added a reproducible mixed-record example and regression checks for quoting and nested values",
      "Clarified that nested objects are kept as JSON within a cell rather than flattened",
    ],
  },
  {
    date: "2026-10-06",
    title: "A more focused and readable public site",
    summary: "Reduced review risk by tightening the indexable topic surface and making evidence easier to read on every public tool page.",
    changes: [
      "Promoted four core utilities into a distinct first-row layout on the homepage",
      "Removed the unrelated museum promotion from the homepage and sitemaps while keeping its direct URL available",
      "Marked the museum noindex so the searchable site remains focused on browser utilities and technical guidance",
      "Added visible breadcrumbs and first-party specification links to each tool page",
      "Increased small navigation, card, source and verification text for more comfortable reading",
      "Excluded AdSense from upload-heavy media tools and the stream player in addition to private communication pages",
    ],
  },
  {
    date: "2026-10-05",
    title: "Clear authorship, navigation and verification evidence",
    summary: "Made the site's purpose and maintenance evidence easier to evaluate without changing the fast tool workflow.",
    changes: [
      "Added a visible homepage value statement and measured content summary",
      "Published a maintainer profile tied to the public source identity",
      "Added a distinct verification record for every one of the 30 tools",
      "Introduced familiar top-level navigation for tools, guides, updates and project information",
      "Rechecked indexable pages, structured data, canonical URLs and shared-space noindex boundaries",
    ],
  },
  {
    date: "2026-10-04",
    title: "Reproducible guides and expected outputs",
    summary: "Expanded the technical guides from general explanations into workflows readers can reproduce with synthetic data.",
    changes: [
      "Added tested input and expected-output fixtures for deterministic converters",
      "Added counterexamples that document known converter limitations",
      "Expanded 13 guides with concrete workflows, commands and browser checks",
      "Connected tool pages to relevant guides and first-party specifications",
      "Added automated checks that published examples still match current behavior",
    ],
  },
  {
    date: "2026-09-27",
    title: "Shared chat reliability and media controls",
    summary: "Improved the optional link-accessible chat feature while keeping advertising away from private communication screens.",
    changes: [
      "Added room-owner clearing with bearer-link access and explicit permanent-delete behavior",
      "Moved uploaded media to the configured R2 delivery domain with range-request support",
      "Added immediate local image previews and background upload progress",
      "Reduced default image display size and added click-to-view presentation",
      "Kept chat rooms and named note spaces outside the sitemap with noindex metadata",
    ],
  },
  {
    date: "2026-08-26",
    title: "Search, privacy and trust surface",
    summary: "Turned a collection of interfaces into a documented site with clear data boundaries and crawlable structure.",
    changes: [
      "Published About, Privacy, Terms, Contact and HTML sitemap pages",
      "Added unique metadata, canonical URLs and structured data to public tools",
      "Added XML sitemap, robots directives, ads.txt and security headers",
      "Separated browser-local tools from URL checks, stream requests and stored shared spaces",
      "Restricted AdSense loading to public content pages rather than private communication screens",
    ],
  },
];

export default function UpdatesPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "XXF Tools updates and maintenance log",
    url: "https://xxf.app/updates/",
    dateModified: updates[0].date,
    author: { "@id": "https://xxf.app/authors/sufaith/#person" },
    hasPart: updates.map((update) => ({ "@type": "Article", headline: update.title, datePublished: update.date, description: update.summary })),
  };

  return (
    <main className="updates-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <header className="updates-page__hero shell">
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Updates</span></nav>
        <span className="kicker">Public maintenance record</span>
        <h1>What changed,<br />and why it matters.</h1>
        <p>This log records meaningful product, documentation and privacy changes. It is intentionally selective: routine dependency bumps and cosmetic edits belong in the source history, while changes that affect visitors are explained here.</p>
      </header>
      <div className="updates-timeline shell">
        {updates.map((update, index) => (
          <article className="update-entry" key={update.date + update.title}>
            <div className="update-entry__date"><span>{String(index + 1).padStart(2, "0")}</span><time dateTime={update.date}>{update.date}</time></div>
            <div className="update-entry__body"><h2>{update.title}</h2><p>{update.summary}</p><ul>{update.changes.map((change) => <li key={change}>{change}</li>)}</ul></div>
          </article>
        ))}
      </div>
      <section className="updates-source"><div className="shell"><h2>Inspect the underlying work</h2><p>The public repository contains the complete commit history, implementation and tests. This page summarizes that evidence; it does not replace it.</p><a className="primary-button" href="https://github.com/sufaith/xxf-json-frontend-toolbox/commits/main/" target="_blank" rel="noreferrer">View commit history <span>↗</span></a></div></section>
    </main>
  );
}
