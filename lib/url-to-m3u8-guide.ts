import type { Guide } from "./guides";

export const urlToM3u8Guide: Guide = {
  slug: "url-to-m3u8",
  title: "How to Convert a Video URL to M3U8 Online",
  description: "Try a direct MP4 link, convert it to an HLS ZIP and test the hosted M3U8 URL. Learn why watch pages, expired links and CORS restrictions can stop a download.",
  summary: "Paste a direct HTTPS video link into the converter and choose Convert URL to M3U8. Your browser downloads the video and creates a ZIP. To get a shareable stream URL, extract and host the playlist and every TS file together.",
  topic: "Video",
  published: "2026-12-20",
  updated: "2026-12-20",
  readTime: "3 min read",
  relatedTools: ["video-to-m3u8", "m3u8-player"],
  relatedGuides: ["convert-mp4-to-m3u8-and-host-hls", "hls-test-streams", "understand-m3u8-hls-playback"],
  references: [
    { title: "Using Fetch", publisher: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch" },
    { title: "Cross-origin resource sharing", publisher: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS" },
    { title: "HTTP Live Streaming", publisher: "RFC Editor · RFC 8216", url: "https://www.rfc-editor.org/rfc/rfc8216.html" },
  ],
  sections: [
    {
      heading: "Identify the link before converting",
      paragraphs: [
        "A direct video URL returns media bytes. A watch page returns HTML and may display the same video inside a player. Pasting a YouTube watch page, an embed page or a cloud drive preview will not extract the underlying recording. Use a download link you control or select an authorized local copy.",
        "An existing M3U8 link is already a playlist. Open it in the player to test playback. If you only want a queue of existing recordings, use the plain M3U list maker below the converter.",
      ],
      codeBlocks: [{ label: "Two working links for different tasks", code: "Convert this MP4\nhttps://xxf.app/samples/hls/xxf-test.mp4\n\nPlay this HLS stream\nhttps://xxf.app/samples/hls/playlist.m3u8" }],
      toolLinks: [{ slug: "m3u8-player", label: "Open the online M3U8 player" }],
    },
    {
      heading: "Try the sample MP4 URL",
      paragraphs: [
        "Choose Use sample MP4 URL, keep the six-second target and Balanced quality, then select Convert URL to M3U8. The 13-second sample produces three segments. In Chrome, the URL and local file produced the same 13.00-second duration and a 108.2 KiB ZIP at these settings. Check the duration and file references before downloading the HLS package.",
        "Replace the sample with a direct HTTPS MP4, MOV or WebM link. Use a file under 500 MiB. Large or high-resolution recordings can still exceed browser memory. Each conversion downloads the entire source again.",
      ],
      codeBlocks: [{ label: "Expected files in the sample ZIP", code: "playlist.m3u8\nsegment-000.ts    6 s\nsegment-001.ts    6 s\nsegment-002.ts    1 s" }],
      toolLinks: [{ slug: "video-to-m3u8", label: "Convert a video URL to M3U8 online" }],
    },
    {
      heading: "When the link opens in a tab but the download fails",
      paragraphs: [
        "A browser can display a video while preventing a different website from reading its bytes. The video host must allow the converter origin through CORS. The converter requests the file directly without browser credentials. A private session in another tab will not be used.",
        "If you manage the source, inspect the final response after any redirects. For a public test file, the headers below allow this site to read it. If you cannot change the host, use an authorized local file. Keep private links out of shared screenshots.",
      ],
      codeBlocks: [{ label: "Example response headers for a public MP4", code: "Content-Type: video/mp4\nAccess-Control-Allow-Origin: https://xxf.app" }],
      bullets: [
        "HTTP 403 or 404, when visible to the browser, points to an access or path issue.",
        "An HTML response often means the link opened a sign-in screen or preview page.",
        "A network error alone cannot distinguish a connection problem from a blocked CORS response.",
      ],
    },
    {
      heading: "Turn the ZIP into a playable link",
      paragraphs: [
        "Extract the complete package into a new directory on your HTTPS host. If you publish the contents under /media/demo/, the address you share ends in /media/demo/playlist.m3u8. Changing the original .mp4 extension will not publish those files.",
        "Load the hosted playlist in the HLS player and seek near the end. Check the decoded picture and current segment. If playback stops at the last second of the sample, verify segment-002.ts in the same directory and check its CORS response.",
      ],
      toolLinks: [{ slug: "m3u8-player", label: "Test the hosted HLS stream" }],
    },
  ],
};
