# XXF Tools

XXF Tools is a privacy-first JSON, frontend, image and video toolbox deployed at [xxf.app](https://xxf.app/).

## Product

- 38 browser-based developer and creative tools
- [Codex Reset Tracker](https://xxf.app/tools/codex-reset-tracker/) with local quota timers and public forecasts from [codex-reset.com](https://codex-reset.com/)
- JSON formatting, validation, minification and key sorting
- TypeScript, Zod and JSON Schema generation
- JSON conversion for YAML, CSV, XML, HTML and Markdown
- URL, Base64, HTML entity, JWT, timestamp, color, UUID, hash and CSS utilities
- A browser-local QR code decoder with image upload, drag-and-drop, clipboard paste and text export
- A browser-local photo collage maker with 1–16 image layouts, annotations, watermarks and JPG/PNG export
- [Video URL to M3U8](https://xxf.app/guides/url-to-m3u8/) conversion from a direct HTTPS video link or a local file, with downloadable HLS playlists and MPEG-TS segments
- Dedicated SEO landing pages and practical technical guides
- Local-only conversion: editor contents are never uploaded

## HLS playback samples

The [M3U8 player](https://xxf.app/tools/m3u8-player/) shows the continuous buffer, current segment in Hls.js and playback speed. Go live seeks near the live edge of a supported open playlist.

Use the [HLS test streams](https://xxf.app/guides/hls-test-streams/) to check a browser player with an original, silent 13-second test pattern. The [adaptive master](https://xxf.app/samples/hls/master.m3u8) references two aligned H.264/AAC variants. The [180p](https://xxf.app/samples/hls/playlist.m3u8) and [360p](https://xxf.app/samples/hls/360p/playlist.m3u8) media playlists work independently. Each has 6, 6 and 1 second segments. All sample URLs support anonymous cross-origin reads.

## Development

Requires Node.js 22.13 or newer.

```bash
npm install
npm run dev
npm test
npm run build
```

`npm test` creates the static production export and verifies every tool page, guide, canonical URL, structured-data surface and crawler file.

## Deployment

Pushes to `main` run lint, tests and a static build before publishing an atomic release to the production server. Nginx serves the active release behind Cloudflare Full (strict) TLS.
