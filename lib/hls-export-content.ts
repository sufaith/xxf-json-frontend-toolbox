import type { ToolDefinition } from "./tools";
import type { ToolVerification } from "./tool-verification";
import type { ToolExample } from "./tool-examples";
import type { ToolEditorial } from "./tool-editorial";
import type { Guide } from "./guides";

const published = "2026-12-23";
const sample = "https://xxf.app/samples/hls/master.m3u8";
const guide = "convert-m3u8-to-mp4";
const references = [
  { title: "HTTP Live Streaming", publisher: "RFC Editor · RFC 8216", url: "https://www.rfc-editor.org/rfc/rfc8216.html" },
  { title: "Streamcopy", publisher: "FFmpeg", url: "https://ffmpeg.org/ffmpeg.html#Streamcopy" },
];

export const tsTool: ToolDefinition = {
  slug: "ts-to-mp4", kind: "ts-to-mp4", category: "Video", published, contentUpdated: published,
  name: "TS to MP4 Converter", eyebrow: "Join a recording",
  seoTitle: "TS to MP4 Converter Online – Merge TS Files for Free",
  description: "Turn one TS video or a sequence of MPEG-TS files into MP4. Reorder clips and spot gaps before export.",
  seoDescription: "Convert TS to MP4 online for free. Merge TS files in numeric order, spot missing numbers and preview the MP4 in your browser. No video upload or re-encoding.",
  keywords: ["ts to mp4", "merge ts files", "ts file converter", "mpeg ts to mp4 online", "join ts files", "combine ts segments"],
  inputLabel: "MPEG-TS files", outputLabel: "Merged MP4", action: "Convert to MP4", fileExtension: "mp4",
  sample: "segment-000.ts\nsegment-001.ts\nsegment-002.ts",
  faq: [
    {question: "How do I convert a single .ts file to MP4?", answer: "Choose the file and click Convert to MP4. Preview the result and save it. A single segment contains only its own part of the recording."},
    {question: "How do I merge multiple TS files?", answer: "Select consecutive segments from one recording together. The tool sorts filenames numerically. Move entries with the arrow buttons and remove unwanted files before export."},
    {question: "Does the numbering warning mean a file is missing?", answer: "It highlights jumps in the final number before .ts when neighboring names have the same prefix. Check your source folder. Some recorders use timestamps, so a jump can be expected."},
    {question: "Can I convert TypeScript files?", answer: "This tool reads 188-byte transport stream packets. Source code with the .ts extension contains no video."},
    {question: "Can I convert large TV recordings?", answer: "This tool accepts at most 128 MiB and 300 files total. For larger recordings, use a desktop tool such as FFmpeg. Broadcast codecs may require transcoding."},
  ],
};

export const tsEditorial: ToolEditorial = {
  overview: ["MPEG transport streams are common in saved HLS folders. If your folder contains an uninterrupted recording, you can copy its video and optional audio into an MP4 without encoding a second time."],
  steps: ["Choose one TS file or select consecutive parts of the same recording together.", "Read the list from top to bottom. Move files with the arrows and investigate unexpected jumps.", "Convert to MP4, seek across a join and download the previewed file."],
  sections: [
    {id: "check-file-order", heading: "Check the order before joining TS files", paragraphs: ["A file manager can place episode10.ts before episode2.ts. This tool compares numbers inside filenames. For a sequence split across different folders, use the original playlist to identify one resolution first."], toolSlugs: ["m3u8-to-mp4"]},
    {id: "check-sync", heading: "Check sound and picture at a join", paragraphs: ["Listen a few seconds before and after the join. A clock reset, a codec change or switching between camera sources can cause a jump. Use an editor to synchronize separate recordings."], toolSlugs: []},
  ],
  notes: ["Use continuous H.264 video with optional AAC audio. Only the first video and first audio tracks are copied.", "Your files stay local. The engine loads from jsDelivr. Large jobs can exceed available browser memory."],
  useCases: ["Package a short camera recording for a review.", "Restore ordered segments after extracting a local HLS archive."],
  references, guideSlugs: ["merge-ts-files-to-mp4", guide],
};

export const tsExample: ToolExample = {
  scenario: "Select the three TS files from the 180p test recording in any order.",
  observation: "The queue starts at 000 and ends at 002. Removing 001 should flag a jump. Select all three again before exporting the full 13 seconds.",
};
export const tsVerification: ToolVerification = {
  reviewed: published, level: "Manual",
  method: "Load the bundled 180p segments out of order, remove the middle entry, check the warning and export the complete set again.",
  invariant: "The sorted list restores the three numbered clips and the preview is about thirteen seconds long.",
  boundary: "Number checks cannot detect missing footage in a single file or timestamps that restart between recordings.",
};

export const tsGuide: Guide = {
  slug: "merge-ts-files-to-mp4", title: "How to merge TS files into one MP4 in the right order",
  description: "Sort numbered transport stream files, find a gap and test audio sync at the join. Includes a local FFmpeg command for a single large recording.",
  summary: "Start with consecutive parts from one recording. A folder with several qualities can contain the same scene twice. Choose a single rendition before selecting files.",
  published, updated: published, topic: "Video", readTime: "2 min read", references,
  relatedTools: ["ts-to-mp4", "m3u8-to-mp4"], relatedGuides: [guide, "hls-test-streams"],
  sections: [
    {heading: "Look for a playlist before sorting", paragraphs: ["If you have a matching media playlist, read the file names after the EXTINF lines. They give the intended order even when names are random. Select that playlist together with its TS files in M3U8 to MP4. If you only have a sequence of numbered .ts files, use the TS converter."],
      toolLinks: [{slug: "m3u8-to-mp4", label: "Use the order in a local playlist"}]},
    {heading: "Check the first jump in the numbers", paragraphs: ["In the example below, sorting puts part10 after part8. The jump still needs investigation. Find part9 in your source folder and select the complete set again. If your camera names files by time, compare the recording times before moving files with the arrows."],
      codeBlocks: [{label: "Example with one missing segment", code: "part7.ts\npart8.ts\npart10.ts"}],
      toolLinks: [{slug: "ts-to-mp4", label: "Check the sequence and merge TS files"}]},
    {heading: "Check the output at a boundary", paragraphs: ["For six-second segments, play from second five to second eight. Repeat near the end. A flash of an earlier scene can indicate duplicate material. If sound drifts after a cut, check whether the second file belongs to another session. Keep a copy of each original." ]},
    {heading: "Convert a single large TS file on desktop", paragraphs: ["For an uninterrupted recording over 128 MiB, run this in a folder with recording.ts and FFmpeg installed. The command maps the first video and optional audio, copies them into MP4 and refuses to overwrite an existing file. If the player lacks the original codec, a separate encoding step may be needed."],
      codeBlocks: [{label: "Single recording · stream copy", code: 'ffmpeg -n -i recording.ts -map 0:v:0 -map "0:a:0?" -c copy -movflags +faststart recording.mp4'}]},
  ],
};

export const exportTool: ToolDefinition = {
  slug: "m3u8-to-mp4", kind: "m3u8-to-mp4", category: "Video",
  name: "M3U8 to MP4 Converter", eyebrow: "Save HLS recordings",
  published, contentUpdated: published,
  seoTitle: "M3U8 to MP4 Converter Online – Merge HLS & TS Files",
  description: "Convert an HLS URL or local TS segments into one MP4. Choose a quality and preview the result.",
  seoDescription: "Convert M3U8 to MP4 online from an HLS URL or local TS files. Pick a resolution, check the duration and download one MP4 without re-encoding or uploading video.",
  keywords: ["m3u8 to mp4", "hls to mp4 converter", "convert m3u8 url to mp4 online", "download m3u8 to mp4", "m3u8 file to mp4"],
  inputLabel: "HLS URL or TS files", outputLabel: "MP4 video", action: "Convert to MP4",
  sample, fileExtension: "mp4", usesInput: false,
  faq: [
    { question: "Can I convert an M3U8 file without the TS files?", answer: "A local playlist only lists the pieces. Select the matching files alongside it. If you have the original HTTPS playlist URL, the browser can request accessible segments directly." },
    { question: "Can I merge TS files without a playlist?", answer: "Yes. Choose consecutive .ts segments from the same recording. Check file order puts part2.ts before part10.ts. If the names do not reflect playback order, include the media playlist." },
    { question: "Will the MP4 lose quality?", answer: "Stream copy preserves the encoded video. The resolution comes from the variant you choose. No frames are upscaled. The output includes the first video track and the first audio track if present." },
    { question: "Why can a stream play but fail to convert?", answer: "Players can handle live updates, separate audio and changing timelines. This exporter needs a finished, continuous MPEG-TS recording. Use unencrypted H.264 video with optional AAC audio." },
    { question: "Where does the video go?", answer: "Local media stays in this tab. URL mode contacts your source directly. The conversion engine downloads from jsDelivr. Download the MP4 before clearing the result." },
  ],
};

export const exportEditorial: ToolEditorial = {
  overview: ["An HLS presentation can have several resolutions of the same recording. Choose one and the converter copies its media into a single MP4. Try the short sample to see how the playlist maps to the finished file."],
  steps: [
    "Paste a direct HTTPS M3U8 URL and click Check playlist, or choose your local files together.",
    "Select a resolution if prompted. Compare the segment count and total duration with the recording you expect.",
    "Choose Convert to MP4. Preview the beginning and end, then download the file.",
  ],
  sections: [
    { id: "local-ts", heading: "Convert a local HLS folder to MP4", paragraphs: ["Extract your HLS ZIP. Select playlist.m3u8 and the .ts files in the same folder. A playlist controls the order even if your file picker lists the segments backwards. For an adaptive export, open just one rendition folder."], toolSlugs: ["video-to-m3u8"] },
    { id: "remote-hls", heading: "Check a direct HLS URL", paragraphs: ["Use a trusted media host that permits cross-origin reads from this site. The playlist, selected variant and segments must share an HTTPS origin and respond directly. A link to a watch page returns HTML. A live playlist may never advertise a final segment."], toolSlugs: ["m3u8-player"] },
  ],
  useCases: ["Save a short recording for offline review.", "Check an HLS package before publishing it.", "Join consecutive transport stream segments without another encoding pass."],
  notes: ["Use media you are permitted to save. This tool does not request keys or send login cookies.", "Limit input to 128 MiB and 300 segments. Browser memory use can exceed the file size.", "Keep the original files. This workflow skips subtitles and extra tracks."],
  references, guideSlugs: [guide, "hls-test-streams"],
};

export const exportExample: ToolExample = {
  scenario: "Try the 13-second master playlist and choose 640x360.",
  observation: "Three segments cover 6 + 6 + 1 seconds. The MP4 should still show the moving test pattern when you seek to 12 seconds. Its AAC track is intentionally silent.",
};

export const exportVerification: ToolVerification = {
  reviewed: published, level: "Manual",
  method: "Check the two sample renditions, export the 360p recording and compare the preview duration and frame size with the playlist.",
  invariant: "The last one-second segment appears after the two six-second segments in the selected rendition.",
  boundary: "A valid segment list cannot guarantee compatible codecs or continuous timestamps in third-party files.",
};

export const exportGuide: Guide = {
  slug: guide, published, updated: published, readTime: "2 min read", topic: "Video",
  title: "How to convert M3U8 to MP4 from a URL or local TS files",
  description: "Follow a 13-second example from an HLS master playlist to one MP4. Check segment order, fix missing files and spot a short export before sharing it.",
  summary: "A small M3U8 file describes where to find a recording. To save one playable MP4, first locate a complete sequence of media segments at a single resolution.",
  references, relatedTools: ["m3u8-to-mp4", "m3u8-player", "video-to-m3u8"],
  relatedGuides: ["merge-ts-files-to-mp4", "hls-test-streams", "convert-mp4-to-m3u8-and-host-hls"],
  sections: [
    {
      heading: "Identify the playlist you have",
      paragraphs: ["Open a copy of the playlist in a text editor. A line starting with #EXT-X-STREAM-INF describes a choice of streams. For example, the master below offers a small 180p version and a larger 360p version. Both show the same 13 seconds. Combining them would repeat the clip.",
        "Choose Try 13s sample in the converter and pick 640x360. You should see three segments. If you use a direct media playlist instead, the converter can count the segments immediately."],
      codeBlocks: [{ label: "Adaptive sample URL", code: sample }],
      toolLinks: [{slug: "m3u8-to-mp4", label: "Try the sample in M3U8 to MP4"}],
    },
    {
      heading: "Match the local files in playback order",
      paragraphs: ["If you created a ZIP with the MP4 to M3U8 encoder, extract it first. Select the media playlist and all its TS files in the same file picker. The line below each EXTINF tag gives the next filename. The number after the tag is its duration in seconds.",
        "If the converter reports a missing file, compare the exact name and case. A browser may have renamed a second download to segment-001 (1).ts. Check which recording it belongs to before restoring the name."],
      codeBlocks: [{label: "Last two entries in the sample", code: "#EXTINF:6.000000,\nsegment-001.ts\n#EXTINF:1.000000,\nsegment-002.ts\n#EXT-X-ENDLIST"}],
      toolLinks: [{slug: "video-to-m3u8", label: "Create a test package from an MP4"}],
    },
    {
      heading: "Verify the last second and the audio track",
      paragraphs: ["Click Convert to MP4 and seek past 12 seconds. The pattern should still move. A file ending at 12 seconds may be missing the shortest segment. Minor timing differences can come from audio frames at the boundary.",
        "The sample has a silent audio track. For your own recording, listen across two segment boundaries. If sound exists only in a separate audio playlist, use an editor that can combine separate tracks. Keep the originals until you have checked the download."],
    },
    {
      heading: "When only the first request succeeds",
      paragraphs: ["A successful playlist request tells you little about the media host. Check the first failing segment in the browser network panel. A 404 can indicate a missing file or a path resolved from the wrong directory. A 403 may mean your link has expired.",
        "If you control the server, check CORS on the playlist and each segment. Use a direct URL without redirects. For a live event, use the player until you have a finished recording with an ENDLIST tag."],
      toolLinks: [{slug: "m3u8-player", label: "Inspect HLS playback and buffering"}],
    },
  ],
};
