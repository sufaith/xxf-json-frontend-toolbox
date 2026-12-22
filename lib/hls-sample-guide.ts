import type { Guide } from "./guides";

export const hlsSampleGuide: Guide = {
  slug: "hls-test-streams",
  title: "HLS Test Streams – M3U8 Sample URLs for Video Players",
  description: "Copy playable HTTPS M3U8 sample URLs for 180p, 360p or adaptive HLS. Test quality switching, seeking and cross-origin playback with a 13-second clip.",
  summary: "Choose the adaptive URL to test quality switching. Choose a fixed resolution to check basic playback. All three URLs use a silent 13-second test pattern with H.264 video and AAC audio.",
  topic: "Video",
  published: "2026-12-16",
  updated: "2026-12-16",
  readTime: "2 min read",
  relatedTools: ["m3u8-to-mp4", "m3u8-player", "video-to-m3u8"],
  relatedGuides: ["convert-m3u8-to-mp4", "understand-m3u8-hls-playback", "convert-mp4-to-m3u8-and-host-hls"],
  references: [
    { title: "HTTP Live Streaming, Master Playlist Tags", publisher: "RFC Editor · RFC 8216", url: "https://www.rfc-editor.org/rfc/rfc8216.html#section-4.3.4" },
    { title: "Browser playback and CORS", publisher: "Hls.js", url: "https://github.com/video-dev/hls.js#cors" },
  ],
  sections: [
    {
      heading: "Start with a fixed-resolution playlist",
      paragraphs: [
        "Open the 180p sample in the player and press play. Expect a 320 × 180 image with a moving pattern. The audio track is silent by design. Repeat with the 360p link to check 640 × 360 playback.",
        "Each media playlist contains three MPEG-TS files lasting 6, 6 and 1 seconds. Seek to 12 seconds to test the short final file. The ENDLIST tag marks the end of this recorded clip. For a live player you still need to test playlist refreshes with a live source.",
      ],
      codeBlocks: [{ label: "Playback timeline for either fixed URL", code: "0–6 s     segment-000.ts\n6–12 s    segment-001.ts\n12–13 s   segment-002.ts" }],
      toolLinks: [{ slug: "m3u8-player", label: "Open the M3U8 player" }],
    },
    {
      heading: "Check adaptive quality switching",
      paragraphs: [
        "The master playlist lists two versions of the same pattern with aligned segment boundaries. Select Try in player beside Adaptive, start playback and change Playback quality from Auto to 180p, then 360p. Watch the decoded dimensions below the video. A switch can briefly interrupt playback as the buffer refills.",
        "Auto lets the player choose. With a clip this short, it may stay on the same version for the entire test. Native HLS playback can leave quality selection to the browser. Use the two fixed URLs to check each version separately in that case.",
      ],
      bullets: [
        "master.m3u8 lists both variants.",
        "playlist.m3u8 lists only the 180p segments.",
        "360p/playlist.m3u8 lists only the 360p segments.",
      ],
    },
    {
      heading: "Test CORS in a player on another site",
      paragraphs: [
        "The public samples allow cross-origin reads without credentials. Run the example in the console of your own test page. It checks the master, resolves the 360p playlist relative to it and reads the first TS file. A player needs access to each resource.",
        "Use these short files for development checks. For production delivery, host your own media. The converter creates a single rendition. Keep its playlist and all segment files together when moving the package to your server.",
      ],
      codeBlocks: [{
        label: "Browser console · expected output is video/mp2t and 86480 bytes",
        code: `async function readSample(url) {
  const response = await fetch(url, { credentials: "omit" })
  if (!response.ok) throw new Error("HTTP " + response.status)
  return response
}
const master = await readSample("https://xxf.app/samples/hls/master.m3u8")
const entries = (await master.text()).trim().split(/\\r?\\n/)
const variant = entries.find(line => line.startsWith("360p/"))
if (!variant) throw new Error("Missing 360p playlist")
const media = await readSample(new URL(variant, master.url))
const part = (await media.text()).split(/\\r?\\n/).find(line => line.endsWith(".ts"))
if (!part) throw new Error("Missing segment")
const segment = await readSample(new URL(part, media.url))
console.log(segment.headers.get("content-type"), (await segment.arrayBuffer()).byteLength)`,
      }],
      toolLinks: [{ slug: "video-to-m3u8", label: "Create an HLS package from your own MP4" }],
    },
  ],
};
