import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import test from "node:test";

const out = new URL("../out/", import.meta.url);

async function html(path) {
  return readFile(new URL(path, out), "utf8");
}

function exportedHtmlPath(pathname) {
  if (pathname === "/") return "index.html";
  return `${pathname.replace(/^\//, "").replace(/\/$/, "")}/index.html`;
}

test("home page keeps the tool directory and adds useful editorial content below it", async () => {
  const source = await html("index.html");
  assert.match(source, /<h1>Useful browser tools, with the edges explained\.<\/h1>/i);
  assert.match(source, /<dt>80<\/dt><dd>working tools<\/dd>/i);
  assert.match(source, /<dt>65<\/dt><dd>original guides<\/dd>/i);
  assert.match(source, /<dt>28<\/dt><dd>verified outputs<\/dd>/i);
  assert.match(source, /aria-label="Tool categories"/i);
  assert.match(source, /class="category-tabs"/i);
  assert.match(source, /class="tool-card-grid"/i);
  assert.match(source, /id="featured-tools-title">Most-used tools</i);
  assert.equal((source.match(/class="featured-tool-card tool-card--/g) ?? []).length, 4);
  assert.equal((source.match(/href="\/tools\/json-formatter\/"/g) ?? []).length, 2);
  assert.equal((source.match(/href="\/tools\/image-compressor\/"/g) ?? []).length, 1);
  assert.equal((source.match(/href="\/tools\/m3u8-player\/"/g) ?? []).length, 2);
  assert.equal((source.match(/href="\/tools\/video-to-m3u8\/"/g) ?? []).length, 2);
  assert.match(source, /site-footer__minimal/i);
  assert.match(source, /class="site-topbar"/i);
  assert.match(source, /aria-label="Primary navigation"/i);
  assert.doesNotMatch(source, /class="site-header/);
  assert.match(source, /JSON Formatter/);
  assert.match(source, /Image Compressor/);
  assert.match(source, /Photo Collage Maker/);
  assert.match(source, /URL Parser/);
  assert.match(source, /Redirect Checker/);
  assert.match(source, /M3U8 Video Player/);
  assert.match(source, /Video to M3U8/);
  assert.doesNotMatch(source, /Prehistoric Animal Museum/);
  assert.doesNotMatch(source, />Open tool</i);
  assert.match(source, /<link rel="canonical" href="https:\/\/xxf\.app\/"/i);
  assert.match(source, /<script async(?:="")? src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-5078282844971985" crossorigin="anonymous"><\/script>/i);
  assert.match(source, /og:image/);
  assert.equal((source.match(/<script type="application\/ld\+json">/g) ?? []).length, 2);
  assert.match(source, /WebSite/);
  assert.match(source, /WebPage/);
  assert.match(source, /ItemList/);
  assert.match(source, /Organization/);
  assert.match(source, /FAQPage/);
  assert.match(source, /class="trust-grid"/);
  assert.match(source, /class="guide-grid"/);
  assert.match(source, /class="home-faq-section"/);
  assert.match(source, /A useful result includes the edges/);
  assert.match(source, /href="\/guides\/">Browse all/);
  assert.match(source, /href="\/editorial-policy\/">Review standards/);
  assert.match(source, /publishingPrinciples/);
  assert.match(source, /"datePublished":"2026-08-02"/);
  assert.match(source, /lastReviewed/);
  assert.doesNotMatch(source, /workspace-hero|search-box|closing-cta/);
  assert.doesNotMatch(source, /codex-preview|react-loading-skeleton|Starter Project/);
});

test("all 80 tool pages are statically rendered with unique SEO signals", async () => {
  const directory = new URL("tools/", out);
  const slugs = (await readdir(directory, { withFileTypes: true })).filter((item) => item.isDirectory()).map((item) => item.name);
  assert.equal(slugs.length, 80);
  const titles = new Set();
  const descriptions = new Set();
  for (const slug of slugs) {
    const source = await html(`tools/${slug}/index.html`);
    const title = source.match(/<title>(.*?)<\/title>/i)?.[1];
    const description = source.match(/<meta name="description" content="(.*?)"/i)?.[1];
    assert.ok(title, `${slug} has a title`);
    assert.ok(description, `${slug} has a description`);
    titles.add(title);
    descriptions.add(description);
    assert.match(source, new RegExp(`<link rel="canonical" href="https://xxf\\.app/tools/${slug}/"`, "i"));
    assert.match(source, /WebApplication/);
    assert.match(source, /WebPage/);
    assert.match(source, /BreadcrumbList/);
    assert.match(source, /Organization/);
    assert.match(source, /isAccessibleForFree/);
    assert.match(source, /publishingPrinciples/);
    assert.match(source, /lastReviewed/);
    assert.match(source, /<h1(?:\s[^>]*)?>/);
    assert.doesNotMatch(source, /<h1 class="sr-only">/);
    assert.match(source, /site-footer__minimal/);
    assert.match(source, /href="\/site-map\/">Sitemap<\/a>/);
    assert.match(source, /href="\/guides\/">Guides<\/a>/);
    assert.match(source, /href="\/editorial-policy\/">Editorial<\/a>/);
    assert.match(source, /href="\/about\/">About<\/a>/);
    assert.match(source, /href="\/contact\/">Contact<\/a>/);
    assert.match(source, /href="\/terms\/">Terms<\/a>/);
    assert.match(source, /href="\/privacy\/">Privacy Policy<\/a>/);
    assert.match(source, /HowTo/);
    assert.match(source, /FAQPage/);
    assert.match(source, /class="tool-editorial shell"/);
    assert.match(source, /class="step-list"/);
    assert.match(source, /class="worked-example"/);
    assert.match(source, /Worked example/);
    assert.match(source, /What to notice/);
    assert.match(source, ["jwt-decoder", "redirect-checker", "base64-encoder-decoder"].includes(slug) ? /Reviewed December 30, 2026/ : ["rotate-pdf", "delete-pdf-pages", "add-page-numbers-to-pdf", "pdf-to-png", "merge-pdf", "split-pdf", "pdf-to-jpg", "compress-pdf", "heic-to-jpg", "svg-to-png", "avif-to-jpg", "image-cropper", "jpg-to-pdf", "image-resizer", "png-to-jpg", "webp-to-jpg", "webp-to-png", "video-to-text", "audio-to-text", "m4a-to-mp3", "flac-to-mp3", "mp3-compressor", "mp3-to-wav", "wav-to-mp3", "audio-joiner", "remove-audio-from-video", "video-to-subtitles", "gif-to-mp4", "video-cutter", "mp3-cutter", "webm-to-mp4", "merge-videos", "mp4-to-mp3", "video-to-gif", "video-compressor", "mov-to-mp4", "ts-to-mp4", "m3u8-to-mp4"].includes(slug) ? /Reviewed December 23, 2026/ : ["image-to-base64", "uuid-validator", "json-validator", "uuid-generator", "url-encoder-decoder", "utf-8-decoder", "properties-to-yaml", "video-to-m3u8"].includes(slug) ? /Reviewed December 22, 2026/ : slug === "m3u8-player" ? /Reviewed December 20, 2026/ : slug === "codex-reset-tracker" ? /Reviewed December 17, 2026/ : ["json-formatter", "qr-code-decoder"].includes(slug) ? /Reviewed December 21, 2026/ : ["json-to-xml", "json-key-sorter", "json-to-csv", "json-minifier", "image-compressor", "photo-collage-maker", "json-diff", "json-escape-unescape", "qr-code-generator", "duplicate-line-remover", "regex-tester", "word-counter"].includes(slug) ? /Reviewed December 14, 2026/ : ["qr-code-decoder", "url-encoder-decoder", "html-entities", "json-validator", "csv-to-json", "url-parser", "sha256-hash", "uuid-generator", "json-to-typescript", "yaml-to-json", "json-to-yaml", "json-to-markdown-table", "json-to-json-schema"].includes(slug) ? /Reviewed December 13, 2026/ : /Reviewed October 6, 2026/);
    assert.match(source, /How XXF reviews tool guidance/);
    assert.match(source, /When this tool helps/);
    assert.match(source, /Accuracy and safety notes/);
    assert.match(source, /Frequently asked questions/);
    assert.match(source, /class="related-section"/);
    assert.match(source, /class="sidebar-card"/);
    assert.match(source, /class="verification-card"/);
    assert.match(source, /Verification record/);
    assert.match(source, /Known boundary/);
    assert.match(source, ["jwt-decoder", "redirect-checker", "base64-encoder-decoder"].includes(slug) ? /Checked 2026-12-30/ : ["rotate-pdf", "delete-pdf-pages", "add-page-numbers-to-pdf", "pdf-to-png", "merge-pdf", "split-pdf", "pdf-to-jpg", "compress-pdf", "heic-to-jpg", "svg-to-png", "avif-to-jpg", "image-cropper", "jpg-to-pdf", "image-resizer", "png-to-jpg", "webp-to-jpg", "webp-to-png", "video-to-text", "audio-to-text", "m4a-to-mp3", "flac-to-mp3", "mp3-compressor", "mp3-to-wav", "wav-to-mp3", "audio-joiner", "remove-audio-from-video", "video-to-subtitles", "gif-to-mp4", "video-cutter", "mp3-cutter", "webm-to-mp4", "merge-videos", "mp4-to-mp3", "video-to-gif", "video-compressor", "mov-to-mp4", "ts-to-mp4", "m3u8-to-mp4"].includes(slug) ? /Checked 2026-12-23/ : ["image-to-base64", "uuid-validator", "json-validator", "uuid-generator", "url-encoder-decoder", "utf-8-decoder", "properties-to-yaml", "video-to-m3u8"].includes(slug) ? /Checked 2026-12-22/ : slug === "m3u8-player" ? /Checked 2026-12-20/ : slug === "codex-reset-tracker" ? /Checked 2026-12-17/ : ["json-formatter", "qr-code-decoder"].includes(slug) ? /Checked 2026-12-21/ : ["json-to-xml", "json-key-sorter", "json-to-csv", "json-minifier", "image-compressor", "photo-collage-maker", "json-diff", "json-escape-unescape", "qr-code-generator", "duplicate-line-remover", "regex-tester", "word-counter"].includes(slug) ? /Checked 2026-12-14/ : ["qr-code-decoder", "url-encoder-decoder", "html-entities", "json-validator", "csv-to-json", "url-parser", "sha256-hash", "uuid-generator", "json-to-typescript", "yaml-to-json", "json-to-yaml", "json-to-markdown-table", "json-to-json-schema"].includes(slug) ? /Checked 2026-12-13/ : /Checked 2026-10-06/);
    assert.match(source, /href="\/authors\/sufaith\/">Sufaith<\/a>/);
    assert.match(source, /class="editorial-guides"/);
    assert.match(source, /class="tool-breadcrumbs"/);
    assert.match(source, /class="tool-reference-card"/);
    assert.match(source, /Standards and sources/);
    assert.match(source, /citation/);
    assert.doesNotMatch(source, /page-hero|workbench__topline|workbench__controls|convert-rail|workbench__footer/);
    assert.match(source, /dock-tool-switcher/);
    assert.match(source, /site-header__drag-handle/);
    assert.match(source, /移动悬浮导航/);
    assert.doesNotMatch(source, /<small>Guides<\/small>|<small>About<\/small>/);
    if (!["image-to-base64", "qr-code-decoder", "qr-code-generator", "image-compressor", "photo-collage-maker", "m3u8-player", "video-to-m3u8"].includes(slug)) {
      assert.match(source, /Included sample input/);
    }
    if (slug === "image-to-base64") {
      assert.match(source, /Image Base64 workspace/);
      assert.match(source, /Base64 to image/);
      assert.match(source, /Raw Base64/);
      assert.match(source, /Choose image/);
    } else if (slug === "qr-code-decoder") {
      assert.match(source, /QR Code Decoder workspace/);
      assert.match(source, /Drop a QR code image here/);
      assert.match(source, /Choose QR code image/);
      assert.match(source, /Copy result/);
      assert.match(source, /Download text/);
      assert.match(source, /Links never open automatically/);
      assert.doesNotMatch(source, /pagead2\.googlesyndication\.com/);
    } else if (slug === "codex-reset-tracker") {
      assert.match(source, /Codex Reset Tracker/);
      assert.match(source, /Paste \/status/);
      assert.match(source, /Data: codex-reset.com/);
      assert.match(source, /5-hour limit/);
      assert.match(source, /Weekly limit/);
    } else if (slug === "regex-tester") {
      assert.match(source,/Regex Tester workspace/);
      assert.match(source,/Test regex/);
      assert.match(source,/Stop test/);
      assert.match(source,/Download match report/);
      assert.match(source,/Regex flags/);
    } else if (slug === "word-counter") {
      assert.match(source,/Word and Character Counter workspace/);
      assert.match(source,/Text count results/);
      assert.match(source,/Characters \(graphemes\)/);
      assert.match(source,/UTF-8 bytes/);
    } else if (slug === "qr-code-generator") {
      assert.match(source,/QR Code Generator workspace/);
      assert.match(source,/Download PNG/);
      assert.match(source,/Download SVG/);
      assert.match(source,/Error correction/);
      assert.match(source,/Four-module quiet zone/);
      assert.doesNotMatch(source,/pagead2\.googlesyndication\.com/);
    } else if (slug === "duplicate-line-remover") {
      assert.match(source,/Duplicate Line Remover workspace/);
      assert.match(source,/Cleaned lines/);
      assert.match(source,/Natural ascending/);
      assert.match(source,/Download TXT/);
    } else if (slug === "json-diff") {
      assert.match(source, /JSON Diff workspace/);
      assert.match(source, /Original JSON/);
      assert.match(source, /Updated JSON/);
      assert.match(source, /Ignore array order/);
      assert.match(source, /Download report/);
      assert.match(source, /JSON Pointer/);
    } else if (slug === "image-compressor") {
      assert.match(source, /Image Compressor workspace/);
      assert.match(source, /Drop (PDF files|images) here/);
      assert.match(source, /Smart automatically keeps the smallest result/);
      assert.match(source, /Download all/);
      assert.match(source, /Nothing is uploaded/);
      assert.match(source, /image\/png,image\/jpeg,image\/webp/);
      assert.match(source, /<select/);
      assert.doesNotMatch(source, /editor-panel__head-tools|output-viewer|Photo Collage Maker workspace/);
    } else if (slug === "photo-collage-maker") {
      assert.match(source, /Photo Collage Maker workspace/);
      assert.match(source, /Layout presets/);
      assert.match(source, /Download image/);
      assert.match(source, /Interactive collage canvas/);
      assert.match(source, /Custom grid/);
    } else if (slug === "url-parser") {
      assert.match(source, /URL Parser workspace/);
      assert.match(source, /Paste a URL to inspect/);
      assert.match(source, /query parameters/);
      assert.match(source, /url-parser-table/);
      assert.doesNotMatch(source, /editor-panel__head-tools|Redirect Checker workspace/);
    } else if (slug === "redirect-checker") {
      assert.match(source, /Redirect Checker workspace/);
      assert.match(source, /Check redirects/);
      assert.match(source, /Mac Chrome/);
      assert.match(source, /Android/);
      assert.match(source, /redirect-checker__empty/);
      assert.doesNotMatch(source, /editor-panel__head-tools|URL Parser workspace/);
    } else if (["rotate-pdf", "delete-pdf-pages", "add-page-numbers-to-pdf", "pdf-to-png", "merge-pdf", "split-pdf", "pdf-to-jpg", "compress-pdf", "heic-to-jpg", "svg-to-png", "avif-to-jpg", "image-cropper", "jpg-to-pdf", "image-resizer", "png-to-jpg", "webp-to-jpg", "webp-to-png"].includes(slug)) {
      assert.match(source, /Try sample/);
      assert.match(source, /Nothing is uploaded/);
      assert.match(source, /Drop (PDF files|images) here/);
    } else if (["video-to-text", "audio-to-text", "m4a-to-mp3", "flac-to-mp3", "mp3-compressor", "mp3-to-wav", "wav-to-mp3", "audio-joiner", "remove-audio-from-video", "video-to-subtitles"].includes(slug)) {
      assert.match(source, /Try (two |speech )?sample/);
      assert.match(source, /Files stay in your browser/);
    } else if (["gif-to-mp4", "video-cutter", "mp3-cutter", "webm-to-mp4", "merge-videos"].includes(slug)) {
      assert.match(source, /Try (two )?sample/);
      assert.match(source, /Files stay in your browser/);
    } else if (["mp4-to-mp3", "video-to-gif", "video-compressor", "mov-to-mp4"].includes(slug)) {
      assert.match(source, /Try 5s sample/);
      assert.match(source, /Files stay in your browser/);
    } else if (slug === "ts-to-mp4") {
      assert.match(source, /Choose or drop TS files/);
      assert.doesNotMatch(source, /id="hls-source"/);
    } else if (slug === "m3u8-to-mp4") {
      assert.match(source, /Try 13s sample/);
      assert.match(source, /Convert to MP4/);
      assert.match(source, /Choose or drop local files/);
    } else if (slug === "m3u8-player") {
      assert.match(source, /M3U8 Video Player workspace/);
      assert.match(source, /M3U8 stream URL/);
      assert.match(source, /Load stream/);
      assert.match(source, /Native HLS/);
      assert.match(source, /video-player__placeholder/);
      assert.doesNotMatch(source, /editor-panel__head-tools|Redirect Checker workspace/);
    } else if (["utf-8-decoder", "properties-to-yaml"].includes(slug)) {
      assert.match(source, /id="converter-input"/);
      assert.match(source, /id="converter-output"/);
      assert.match(source, /Copy result/);
      assert.match(source, slug === "utf-8-decoder" ? /Swap input and result/ : /Flat keys/);
    } else if (slug === "video-to-m3u8") {
      assert.match(source, /Video to M3U8 workspace/);
      assert.match(source, /Drop a video here/);
      assert.match(source, /Convert to M3U8/);
      assert.match(source, /M3U8 playlist/);
      assert.doesNotMatch(source, /editor-panel__head-tools|M3U8 Video Player workspace/);
    } else {
      assert.doesNotMatch(source, /<select/);
      assert.match(source, /editor-panel__head-tools/);
      assert.match(source, /editor-toolbar/);
      assert.match(source, /data-tooltip="显示行号"/);
      assert.match(source, /data-tooltip="复制"/);
      assert.match(source, /output-viewer/);
    }
    if (slug === "json-formatter") {
      assert.ok(source.includes("\\u003e"));
      assert.match(source, /保留转义（Encode）/);
      assert.match(source, /tool-icon--copy/);
      assert.match(source, /fold-icon--collapse/);
    }
  }
  assert.equal(titles.size, 80);
  assert.equal(descriptions.size, 80);
});

test("HLS sample links work without scripts and copy buttons wait for hydration", async () => {
  const source = await html("guides/hls-test-streams/index.html");
  for (const id of ["adaptive", "180p", "360p"]) {
    assert.ok(source.includes(`href="/tools/m3u8-player/#sample-${id}"`));
    const button = source.match(new RegExp(`<button[^>]*aria-label="Copy ${id} URL"[^>]*>`));
    assert.ok(button && /\sdisabled\b/.test(button[0]));
  }
});

test("all editorial guides include primary references and relevant tools", async () => {
  const directory = new URL("guides/", out);
  const slugs = (await readdir(directory, { withFileTypes: true })).filter((item) => item.isDirectory()).map((item) => item.name);
  assert.equal(slugs.length, 65);
  for (const slug of slugs) {
    const source = await html(`guides/${slug}/index.html`);
    assert.match(source, /TechArticle/);
    assert.match(source, /BreadcrumbList/);
    assert.match(source, /articleSection/);
    assert.match(source, /citation/);
    assert.match(source, /publishingPrinciples/);
    assert.match(source, /class="article-references"/);
    assert.match(source, /Primary references/);
    assert.match(source, /class="article-tool-links"/);
    assert.match(source, /aria-label="Article contents"/);
    assert.match(source, /class="article-code"/);
    const fresh = ['convert-mp4-to-m3u8-and-host-hls', 'combine-photos-side-by-side', 'read-qr-code-from-screenshot'];
    const newConverterGuide = ["check-uuid-version-and-timestamp", "convert-images-to-base64-data-urls", "decode-utf-8-hex-to-text", "convert-application-properties-to-yaml"].includes(slug);
    const updated = ["frontend-encoding-cheat-sheet", "diagnose-http-redirect-chains", "debug-jwt-tokens-safely"].includes(slug) ? "2026-12-30" : ["rotate-pdf-pages-permanently", "remove-pages-from-pdf-without-uploading", "add-page-numbers-to-pdf-documents", "convert-pdf-to-lossless-png-images", "merge-pdf-files-without-uploading", "split-pdf-pages-and-extract-ranges", "convert-pdf-pages-to-jpg-resolution", "compress-pdf-without-losing-readability", "convert-iphone-heic-to-jpg-privately", "convert-svg-to-png-retina-resolution", "convert-avif-to-jpg-for-compatibility", "crop-images-for-social-and-web-ratios", "convert-jpg-and-png-to-pdf", "resize-images-without-distortion", "convert-png-to-jpg-transparent-background", "convert-webp-to-jpg-for-compatibility", "convert-webp-to-png-keep-transparency", "transcribe-video-to-text-with-timestamps", "transcribe-audio-to-text", "convert-iphone-voice-memos-to-mp3", "convert-flac-to-mp3-320kbps", "compress-mp3-to-fit-size-limit", "convert-mp3-to-wav-for-editing", "convert-wav-to-mp3-bitrate", "join-audio-files-in-order", "mute-video-without-reencoding", "generate-srt-subtitles-from-video", "convert-gif-to-looping-mp4", "trim-video-by-time", "cut-mp3-with-fades", "convert-webm-recording-to-mp4", "merge-videos-different-sizes", "extract-audio-from-mp4", "make-a-gif-from-video", "reduce-video-file-size", "convert-iphone-mov-to-mp4", "merge-ts-files-to-mp4", "convert-m3u8-to-mp4"].includes(slug) ? "2026-12-23" : newConverterGuide || ["how-to-format-and-validate-json"].includes(slug) ? "2026-12-22" : ["read-qr-code-from-screenshot"].includes(slug) ? "2026-12-21" : ["url-to-m3u8", "understand-m3u8-hls-playback", "convert-mp4-to-m3u8-and-host-hls"].includes(slug) ? "2026-12-20" : ["hls-test-streams","diagnose-http-redirect-chains"].includes(slug) ? "2026-12-16" : ['compare-json-and-handle-escaped-strings','create-qr-code-and-test-scan','remove-duplicate-lines-and-sort-text','test-javascript-regex-and-read-capture-groups','count-words-unicode-characters-and-utf8-bytes'].includes(slug) ? '2026-12-14' : [...fresh, 'how-to-format-and-validate-json', 'convert-json-and-csv-safely', 'json-to-typescript-workflow', 'understand-m3u8-hls-playback', 'prepare-images-for-the-web', 'frontend-encoding-cheat-sheet'].includes(slug) ? '2026-12-12' : '2026-12-11';
    assert.match(source, new RegExp(`Updated (?:<!-- -->)?${updated}`));
    assert.ok(source.includes(`"datePublished":"${["rotate-pdf-pages-permanently", "remove-pages-from-pdf-without-uploading", "add-page-numbers-to-pdf-documents", "convert-pdf-to-lossless-png-images", "merge-pdf-files-without-uploading", "split-pdf-pages-and-extract-ranges", "convert-pdf-pages-to-jpg-resolution", "compress-pdf-without-losing-readability", "convert-iphone-heic-to-jpg-privately", "convert-svg-to-png-retina-resolution", "convert-avif-to-jpg-for-compatibility", "crop-images-for-social-and-web-ratios", "convert-jpg-and-png-to-pdf", "resize-images-without-distortion", "convert-png-to-jpg-transparent-background", "convert-webp-to-jpg-for-compatibility", "convert-webp-to-png-keep-transparency", "transcribe-video-to-text-with-timestamps", "transcribe-audio-to-text", "convert-iphone-voice-memos-to-mp3", "convert-flac-to-mp3-320kbps", "compress-mp3-to-fit-size-limit", "convert-mp3-to-wav-for-editing", "convert-wav-to-mp3-bitrate", "join-audio-files-in-order", "mute-video-without-reencoding", "generate-srt-subtitles-from-video", "convert-gif-to-looping-mp4", "trim-video-by-time", "cut-mp3-with-fades", "convert-webm-recording-to-mp4", "merge-videos-different-sizes", "extract-audio-from-mp4", "make-a-gif-from-video", "reduce-video-file-size", "convert-iphone-mov-to-mp4", "merge-ts-files-to-mp4", "convert-m3u8-to-mp4"].includes(slug) ? "2026-12-23" : newConverterGuide ? "2026-12-22" : slug === "url-to-m3u8" ? "2026-12-20" : slug === "hls-test-streams" ? "2026-12-16" : ["compare-json-and-handle-escaped-strings","create-qr-code-and-test-scan","remove-duplicate-lines-and-sort-text","test-javascript-regex-and-read-capture-groups","count-words-unicode-characters-and-utf8-bytes"].includes(slug) ? "2026-12-14" : fresh.includes(slug) ? "2026-12-12" : "2026-09-01"}"`));
    assert.match(source, new RegExp(`"dateModified":"${updated}"`));
    assert.match(source, /href="\/tools\//);
    assert.match(source, /href="\/guides\/">Guides<\/a>/);
    assert.match(source, /By Sufaith/);
    assert.match(source, /Implementation-checked by/);
    assert.match(source, /href="\/authors\/sufaith\/">Sufaith<\/a>/);
    assert.match(source, new RegExp(`https://xxf\\.app/guides/${slug}/`));
  }
});

test("guide hub exposes every article by topic", async () => {
  const source = await html("guides/index.html");
  assert.match(source, /CollectionPage/);
  assert.match(source, /Use the tool/);
  assert.match(source, /Understand the edge/);
  assert.match(source, /Primary references included/);
  assert.match(source, /Editorial method/);
  assert.match(source, /Read the full review standards/);
  assert.equal((source.match(/class="guide-index-card"/g) ?? []).length, 65);
  assert.match(source, /https:\/\/xxf\.app\/guides\//);
});

test("crawler and app files expose the complete canonical surface", async () => {
  const [sitemap, robots, manifest, llms, ads] = await Promise.all([
    readFile(new URL("sitemap.xml", out), "utf8"),
    readFile(new URL("robots.txt", out), "utf8"),
    readFile(new URL("manifest.webmanifest", out), "utf8"),
    readFile(new URL("llms.txt", out), "utf8"),
    readFile(new URL("ads.txt", out), "utf8"),
  ]);
  assert.equal((sitemap.match(/<url>/g) ?? []).length, 160);
  assert.doesNotMatch(sitemap, /https:\/\/xxf\.app\/animal\//);
  assert.match(sitemap, /https:\/\/xxf\.app\/site-map\//);
  assert.match(sitemap, /https:\/\/xxf\.app\/contact\//);
  assert.match(sitemap, /https:\/\/xxf\.app\/guides\//);
  assert.match(sitemap, /https:\/\/xxf\.app\/editorial-policy\//);
  assert.match(sitemap, /https:\/\/xxf\.app\/authors\/sufaith\//);
  assert.match(sitemap, /https:\/\/xxf\.app\/updates\//);
  assert.match(robots, /Sitemap: https:\/\/xxf\.app\/sitemap\.xml/);
  assert.match(manifest, /XXF JSON, Frontend & Video Tools/);
  assert.match(llms, /Text, image, audio and video conversions run locally/);
  assert.match(llms, /Contact and public issue tracker/);
  assert.match(llms, /Link-accessible \/n\/ note spaces/);
  assert.match(llms, /Editorial standards and review process/);
  assert.match(llms, /Maintainer profile and public authorship/);
  assert.match(llms, /Product updates and maintenance record/);
  assert.doesNotMatch(llms, /Prehistoric Animal Museum/);
  assert.equal(ads.trim(), "google.com, pub-5078282844971985, DIRECT, f08c47fec0942fa0");
  assert.match(manifest, /Private browser-based JSON, frontend, image and video tools/);
  await Promise.all(["og.jpg", "animal-museum-hero.jpg", "icon-192.png", "icon-512.png", "favicon.ico", "ads.txt"].map((asset) => access(new URL(asset, out))));
});

test("editorial, authorship and privacy pages disclose review and data boundaries", async () => {
  const [editorial, privacy, about, terms, author, updates] = await Promise.all([
    html("editorial-policy/index.html"),
    html("privacy/index.html"),
    html("about/index.html"),
    html("terms/index.html"),
    html("authors/sufaith/index.html"),
    html("updates/index.html"),
  ]);
  assert.match(editorial, /Editorial standards/);
  assert.match(editorial, /How a tool page is reviewed/);
  assert.match(editorial, /Advertising independence/);
  assert.match(editorial, /Verification evidence/);
  assert.match(editorial, /lastReviewed/);
  assert.match(editorial, /reviewedBy/);
  assert.match(privacy, /Shared note spaces/);
  assert.match(privacy, /Google advertising and cookies/);
  assert.match(privacy, /policies\.google\.com\/technologies\/partner-sites/);
  assert.match(privacy, /adssettings\.google\.com/);
  assert.match(privacy, /upload-heavy image and video workbenches/);
  assert.match(about, /Maintained by XXF Tools/);
  assert.match(about, /href="\/editorial-policy\/">editorial standards page<\/a>/);
  assert.match(about, /href="\/authors\/sufaith\/">Sufaith<\/a>/);
  assert.match(terms, /Shared spaces/);
  assert.match(author, /Developer and maintainer of XXF Tools/);
  assert.match(author, /https:\/\/github\.com\/sufaith/);
  assert.match(author, /Evidence you can inspect/);
  assert.match(updates, /Public maintenance record/);
  assert.match(updates, /2026-10-06/);
  assert.match(updates, /View commit history/);
});

test("prehistoric animal museum remains available without diluting the indexed tool topic", async () => {
  const source = await html("animal/index.html");
  assert.match(source, /<title>Prehistoric Animal Museum — Interactive Natural History \| XXF Tools<\/title>/i);
  assert.match(source, /href="https:\/\/xxf\.app\/animal\//i);
  assert.match(source, /Prehistoric Animal Museum/);
  assert.match(source, /18/);
  assert.match(source, /animal-museum-hero\.jpg/);
  assert.doesNotMatch(source, /_next\/image\/\?url=/);
  assert.match(source, /CollectionPage/);
  assert.match(source, /Tyrannosaurus/);
  assert.match(source, /Triceratops/);
  assert.match(source, /中文/);
  assert.match(source, /<meta name="robots" content="noindex, nofollow, noarchive"/i);
  assert.doesNotMatch(source, /site-header/);
});

test("performance hints and image previews are present", async () => {
  const [adsense, compressor, globals] = await Promise.all([
    readFile(new URL("../components/AdSenseScript.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/ImageCompressorWorkbench.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  assert.match(adsense, /rel="preconnect" href="https:\/\/pagead2\.googlesyndication\.com"/);
  assert.match(adsense, /rel="dns-prefetch" href="https:\/\/pagead2\.googlesyndication\.com"/);
  assert.match(compressor, /alt=\{source\.file\.name\} loading="lazy" decoding="async"/);
  assert.doesNotMatch(adsense, /og\.png/);
  assert.doesNotMatch(compressor, /alt=""/);
  assert.match(globals, /font-weight: 450/);
  assert.match(globals, /-webkit-font-smoothing: antialiased/);
  assert.match(globals, /font-variant-ligatures: none/);
  assert.match(globals, /\.primary-button \{[^}]*box-shadow: none;/);
  assert.match(globals, /\.primary-button:focus-visible, \.ghost-button:focus-visible/);
  assert.match(globals, /\.tool-card p \{[^}]*font-size: 13px;/);
  assert.match(globals, /\.guide-card p \{[^}]*font-size: 14px;/);
  assert.match(globals, /\.verification-card dd \{[^}]*font-size: 13px;/);
  assert.match(globals, /\.site-topbar nav a \{[^}]*font:[^;]*12px/);
});

test("HTML sitemap exposes every tool and guide through crawlable links", async () => {
  const source = await html("site-map/index.html");
  assert.match(source, /<h1>Everything on XXF\.<\/h1>/);
  assert.match(source, /href="\/sitemap\.xml">XML Sitemap<\/a>/);
  assert.match(source, /href="\/editorial-policy\/">Editorial Standards<\/a>/);
  assert.match(source, /href="\/authors\/sufaith\/">Maintainer<\/a>/);
  assert.match(source, /href="\/updates\/">Updates<\/a>/);
  for (const slug of (await readdir(new URL("tools/", out), { withFileTypes: true })).filter((item) => item.isDirectory()).map((item) => item.name)) {
    assert.match(source, new RegExp(`href="/tools/${slug}/"`));
  }
  for (const slug of (await readdir(new URL("guides/", out), { withFileTypes: true })).filter((item) => item.isDirectory()).map((item) => item.name)) {
    assert.match(source, new RegExp(`href="/guides/${slug}/"`));
  }
});

test("tool workspaces and the floating dock use the requested viewport insets", async () => {
  const source = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(source, /\.site-header \{[^}]*right: 10px; bottom: 10px;/);
  assert.match(source, /\.tool-page-workbench \{[^}]*width: calc\(100% - 12px\);[^}]*margin-inline: 6px; padding-block: 6px;/);
  assert.match(source, /\.photo-tool-page \{[^}]*width: calc\(100% - 12px\);[^}]*margin: 0 6px; padding-block: 6px;/);
  assert.match(source, /\.photo-collage-workbench \{[^}]*min-height: calc\(100svh - 12px\);/);
  assert.match(source, /\.image-compressor-page \{[^}]*width: calc\(100% - 12px\);[^}]*margin: 0 6px; padding-block: 6px;/);
  assert.match(source, /\.image-compressor-workbench \{[^}]*min-height: calc\(100svh - 12px\);/);
  assert.match(source, /inset: auto 10px 10px auto !important;/);
  assert.doesNotMatch(source, /\.home-tool-directory \+ \.site-footer \{ display: none; \}/);
  assert.match(source, /\.site-footer__minimal \{[^}]*min-height: 32px;/);
});

test("floating dock resets after reload and closes its switcher outside", async () => {
  const source = await readFile(new URL("../components/SiteChrome.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /localStorage|xxf-dock-position/);
  assert.match(source, /document\.addEventListener\("pointerdown", closeOnOutsideClick\)/);
  assert.match(source, /switcher\.contains\(event\.target\)/);
  assert.match(source, /switcher\.open = false/);
  assert.match(source, /event\.key !== "Escape"/);
});

test("public host security policy allows the configured AdSense domains", async () => {
  const source = await readFile(new URL("../deploy/nginx-xxf.conf", import.meta.url), "utf8");
  assert.match(source, /script-src[^;]*https:\/\/\*\.googlesyndication\.com/);
  assert.match(source, /script-src[^;]*https:\/\/static\.cloudflareinsights\.com/);
  assert.match(source, /connect-src[^;]*https:/);
  assert.match(source, /media-src[^;]*blob:/);
  assert.match(source, /worker-src 'self' blob:/);
  assert.match(source, /frame-src[^;]*https:\/\/\*\.doubleclick\.net/);
  assert.match(source, /location = \/api\/check-redirects/);
  assert.match(source, /proxy_pass https:\/\/u\.xxf\.app\/api\/check-redirects/);
  assert.match(source, /location ~ \^\/api\/n\/\[\^\/\]\+\/\?\$ \{/);
  assert.match(source, /location \^~ \/api\/c\/ \{/);
  assert.match(source, /location \^~ \/api\/c\/media\/ \{[\s\S]*return 307 https:\/\/xxf-json-frontend-tools\.xxfapp\.chatgpt\.site\$request_uri;/);
  assert.match(source, /client_max_body_size 52m/);
  assert.match(source, /proxy_request_buffering off/);
  assert.match(source, /img-src[^;]*https:\/\/xxf-json-frontend-tools\.xxfapp\.chatgpt\.site/);
  assert.match(source, /img-src[^;]*https:\/\/r\.xxf\.app/);
  assert.match(source, /proxy_pass https:\/\/xxf-json-frontend-tools\.xxfapp\.chatgpt\.site;/);
  assert.match(source, /server_name xxf\.app;/);
  assert.match(source, /server_name www\.xxf\.app;[\s\S]*return 301 https:\/\/xxf\.app\$request_uri;/);
  assert.match(source, /location ~ \^\/n\/\[\^\/\]\+\/\?\$ \{/);
  assert.match(source, /location ~ \^\/c\/\[\^\/\]\+\/\?\$ \{/);
  assert.match(source, /map \$uri \$xxf_robots_tag \{[\s\S]*~\^\/n\/ "noindex, nofollow, noarchive";/);
  assert.match(source, /add_header X-Robots-Tag \$xxf_robots_tag always;/);
  assert.doesNotMatch(source, /location ~ \^\/n\/\[\^\/\]\+\/\?\$ \{\s*add_header/);
  assert.match(source, /try_files \/n\/welcome\/index\.html =404/);
  assert.match(source, /try_files \/c\/welcome\/index\.html =404/);
});

test("AdSense stays off private, navigational, media-workbench and error-only screens", async () => {
  const [home, tool, note, mediaTool, streamTool, siteMap, notFound] = await Promise.all([
    html("index.html"),
    html("tools/json-formatter/index.html"),
    html("n/welcome/index.html"),
    html("tools/image-compressor/index.html"),
    html("tools/m3u8-player/index.html"),
    html("site-map/index.html"),
    html("404.html"),
  ]);
  const adScript = /pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/i;
  assert.match(home, adScript);
  assert.match(tool, adScript);
  assert.doesNotMatch(note, adScript);
  assert.doesNotMatch(mediaTool, adScript);
  assert.doesNotMatch(streamTool, adScript);
  assert.doesNotMatch(siteMap, adScript);
  assert.doesNotMatch(notFound, adScript);
  assert.match(note, /<meta name="robots" content="noindex, nofollow"/i);
});

test("every indexable page has unique metadata and an intentional ad decision", async () => {
  const sitemap = await readFile(new URL("sitemap.xml", out), "utf8");
  const paths = [...sitemap.matchAll(/<loc>https:\/\/xxf\.app(.*?)<\/loc>/g)].map((match) => match[1]);
  const titles = new Set();
  const descriptions = new Set();
  const canonicals = new Set();
  const adScript = /<script async(?:="")? src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-5078282844971985" crossorigin="anonymous"><\/script>/i;

  assert.equal(paths.length, 160);
  for (const pathname of paths) {
    const source = await html(exportedHtmlPath(pathname));
    const title = source.match(/<title>(.*?)<\/title>/i)?.[1];
    const description = source.match(/<meta name="description" content="(.*?)"/i)?.[1];
    const canonical = source.match(/<link rel="canonical" href="(.*?)"/i)?.[1];
    assert.ok(title, `${pathname} has a title`);
    assert.ok(description, `${pathname} has a description`);
    assert.equal(canonical, `https://xxf.app${pathname}`);
    assert.match(source, /<h1(?:\s[^>]*)?>/i, `${pathname} has an H1`);
    assert.equal(titles.has(title), false, `${pathname} has a unique title`);
    assert.equal(descriptions.has(description), false, `${pathname} has a unique description`);
    assert.equal(canonicals.has(canonical), false, `${pathname} has a unique canonical`);
    titles.add(title);
    descriptions.add(description);
    canonicals.add(canonical);
    if (["/site-map/", "/about/", "/authors/sufaith/", "/updates/", "/contact/", "/privacy/", "/terms/", "/editorial-policy/", "/guides/", "/tools/codex-reset-tracker/", "/tools/image-to-base64/", "/tools/qr-code-decoder/", "/tools/qr-code-generator/", "/tools/image-compressor/", "/tools/photo-collage-maker/", "/tools/rotate-pdf/", "/tools/delete-pdf-pages/", "/tools/add-page-numbers-to-pdf/", "/tools/pdf-to-png/", "/tools/merge-pdf/", "/tools/split-pdf/", "/tools/pdf-to-jpg/", "/tools/compress-pdf/", "/tools/heic-to-jpg/", "/tools/svg-to-png/", "/tools/avif-to-jpg/", "/tools/image-cropper/", "/tools/jpg-to-pdf/", "/tools/image-resizer/", "/tools/png-to-jpg/", "/tools/webp-to-jpg/", "/tools/webp-to-png/", "/tools/m3u8-player/", "/tools/video-to-text/", "/tools/audio-to-text/", "/tools/m4a-to-mp3/", "/tools/flac-to-mp3/", "/tools/mp3-compressor/", "/tools/mp3-to-wav/", "/tools/wav-to-mp3/", "/tools/audio-joiner/", "/tools/remove-audio-from-video/", "/tools/video-to-subtitles/", "/tools/gif-to-mp4/", "/tools/video-cutter/", "/tools/mp3-cutter/", "/tools/webm-to-mp4/", "/tools/merge-videos/", "/tools/mp4-to-mp3/", "/tools/video-to-gif/", "/tools/video-compressor/", "/tools/mov-to-mp4/", "/tools/ts-to-mp4/", "/tools/m3u8-to-mp4/", "/tools/video-to-m3u8/"].includes(pathname)) assert.doesNotMatch(source, adScript);
    else assert.match(source, adScript, `${pathname} includes the site script`);
  }
});

test("crawlable internal links resolve to exported pages or public files", async () => {
  const sitemap = await readFile(new URL("sitemap.xml", out), "utf8");
  const paths = [...sitemap.matchAll(/<loc>https:\/\/xxf\.app(.*?)<\/loc>/g)].map((match) => match[1]);
  const checked = new Set();

  for (const pathname of paths) {
    const source = await html(exportedHtmlPath(pathname));
    for (const match of source.matchAll(/href="(\/[^"#?]*)[^\"]*"/g)) {
      const href = match[1];
      if (checked.has(href) || href.startsWith("/_next/") || href.startsWith("/api/")) continue;
      checked.add(href);
      const target = href === "/" ? "index.html" : /\.[a-z0-9]+$/i.test(href) ? href.slice(1) : exportedHtmlPath(href);
      await access(new URL(target, out));
    }
  }
  assert.ok(checked.size >= 50, "the link audit covers the public navigation surface");
});

test("redirect checker keeps its server boundary explicit", async () => {
  const source = await readFile(new URL("../app/api/check-redirects/route.ts", import.meta.url), "utf8");
  assert.match(source, /redirect: "manual"/);
  assert.match(source, /AbortSignal\.timeout\(10000\)/);
  assert.match(source, /isBlockedHost/);
  assert.match(source, /status: response\.status/);
});

test("M3U8 player loads HLS support only when a stream is requested", async () => {
  const source = await readFile(new URL("../components/M3u8PlayerWorkbench.tsx", import.meta.url), "utf8");
  assert.match(source, /canPlayType\("application\/vnd\.apple\.mpegurl"\)/);
  assert.match(source, /Hls\.isSupported\(\)/);
  assert.match(source, /import\("hls\.js"\)/);
  assert.match(source, /controls playsInline/);
  assert.match(source, /crossOrigin="anonymous"/);
  assert.match(source, /CORS/);
});

test("named spaces use durable storage and an auto-saving full-screen editor", async () => {
  const [hosting, worker, schema, page, component, chrome] = await Promise.all([
    readFile(new URL("../.openai/hosting.json", import.meta.url), "utf8"),
    readFile(new URL("../worker/index.ts", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0000_note_spaces.sql", import.meta.url), "utf8"),
    readFile(new URL("../app/n/[slug]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/NoteSpaceWorkbench.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/SiteChrome.tsx", import.meta.url), "utf8"),
  ]);
  assert.equal(JSON.parse(hosting).d1, "DB");
  assert.match(schema, /CREATE TABLE IF NOT EXISTS note_spaces/);
  assert.match(worker, /handleNoteSpaceRequest\(request, env\.DB\)/);
  assert.match(page, /dynamicParams = false/);
  assert.match(component, /fetch\(spaceApiUrl\(activeSpaceName\), \{ cache: "no-store" \}/);
  assert.match(component, /setTimeout\(\(\) => save\(content, version\), 500\)/);
  assert.doesNotMatch(component, /Auto-saves as you type/);
  assert.match(component, /note-space__space-id/);
  assert.match(component, /saveState === "saving" \? "Saving" : "Saved"/);
  assert.match(component, /className="note-space__save" onClick=\{saveNow\}/);
  assert.match(component, /aria-label=\{linkCopied \? "Link copied" : "Copy space link"\}/);
  assert.match(component, /setTimeout\(\(\) => setLinkCopied\(false\), 2000\)/);
  assert.match(component, /navigator\.clipboard\.writeText\(content\)/);
  assert.match(component, /aria-label=\{contentCopied \? "Content copied" : "Copy content"\}/);
  assert.match(component, /setTimeout\(\(\) => setContentCopied\(false\), 2000\)/);
  assert.match(component, /note-space__copy-icon--copied/);
  assert.doesNotMatch(component, /className="note-space__copy"/);
  assert.match(chrome, /pathname\.startsWith\("\/n\/"\)/);
  assert.match(worker, /rewrittenUrl\.pathname = "\/n\/welcome\/"/);
});

test("named chat rooms persist messages and R2 media with a device profile", async () => {
  const [hosting, worker, schema, ownerSchema, page, component, chatApi, mediaWorker, chrome, styles, chatShell] = await Promise.all([
    readFile(new URL("../.openai/hosting.json", import.meta.url), "utf8"),
    readFile(new URL("../worker/index.ts", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0001_chat.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0002_chat_rooms.sql", import.meta.url), "utf8"),
    readFile(new URL("../app/c/[slug]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/ChatRoomWorkbench.tsx", import.meta.url), "utf8"),
    readFile(new URL("../lib/chat.ts", import.meta.url), "utf8"),
    readFile(new URL("../deploy/cloudflare-chat-media-worker.js", import.meta.url), "utf8"),
    readFile(new URL("../components/SiteChrome.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    html("c/welcome/index.html"),
  ]);
  assert.equal(JSON.parse(hosting).r2, "MEDIA");
  assert.match(schema, /CREATE TABLE IF NOT EXISTS chat_profiles/);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS chat_messages/);
  assert.match(schema, /idx_chat_messages_room_id/);
  assert.match(ownerSchema, /CREATE TABLE IF NOT EXISTS chat_rooms/);
  assert.match(ownerSchema, /owner_token_hash/);
  assert.match(worker, /handleChatRequest\(request, env\.DB, env\.MEDIA, env\.CHAT_MEDIA_ADMIN_SECRET\)/);
  assert.match(worker, /handleChatMediaRequest\(request, env\.MEDIA\)/);
  assert.match(worker, /rewrittenUrl\.pathname = "\/c\/welcome\/"/);
  assert.match(page, /dynamicParams = false/);
  assert.match(component, /indexedDB\.open\("xxf-chat", 1\)/);
  assert.match(component, /crypto\.randomUUID\(\)/);
  assert.match(component, /setInterval\([\s\S]*2000\)/);
  assert.match(component, /accept="image\/\*,video\/\*"/);
  assert.match(component, /MAX_FILE_BYTES = 50 \* 1024 \* 1024/);
  assert.match(component, /https:\/\/xxf-chat-media\.suwdoit\.workers\.dev\/upload/);
  assert.match(component, /"X-Room": encodeURIComponent\(activeRoom\)/);
  assert.match(component, /URL\.createObjectURL\(file\)/);
  assert.match(component, /Promise\.all\(previews\.map/);
  assert.match(component, /const \[sendingText, setSendingText\]/);
  assert.match(component, /disabled=\{!identity\} aria-label="Add image or video"/);
  assert.match(component, /event\.target\.value = ""/);
  assert.match(component, /chat-message__uploading/);
  assert.match(component, /chat-room__lightbox/);
  assert.match(component, /setLightboxImage/);
  assert.match(styles, /max-width: min\(154px,42vw\)/);
  assert.match(styles, /cursor: zoom-in/);
  assert.match(component, /OWNER_KEY_PREFIX = "xxf-chat-owner-v1:"/);
  assert.match(component, /url\.searchParams\.get\("owner"\)/);
  assert.match(component, /url\.searchParams\.set\("owner", ownerToken\)/);
  assert.match(component, /window\.history\.replaceState/);
  assert.match(component, /Copy owner link/);
  assert.match(component, /Clear this room\?/);
  assert.match(component, /method: "DELETE"/);
  assert.match(chatApi, /https:\/\/r\.xxf\.app\//);
  assert.match(chatApi, /publicR2Prefix = `r2\/\$\{legacyPrefix\}`/);
  assert.match(chatApi, /Only this room's owner can clear it/);
  assert.match(chatApi, /existing\.owner_token_hash === ownerTokenHash/);
  assert.match(chatApi, /mediaAdminSecret/);
  assert.match(mediaWorker, /url\.pathname === "\/delete"/);
  assert.match(mediaWorker, /env\.MEDIA\.delete\(keys\)/);
  assert.match(component, /Shift \+ Enter/);
  assert.match(chrome, /pathname\.startsWith\("\/c\/"\)/);
  assert.match(chatShell, /<meta name="robots" content="noindex, nofollow"/i);
  assert.doesNotMatch(chatShell, /pagead2\.googlesyndication\.com/);
});

test("video to M3U8 conversion stays local and packages HLS output", async () => {
  const source = await readFile(new URL("../components/VideoToM3u8Workbench.tsx", import.meta.url), "utf8");
  assert.match(source, /import\("@ffmpeg\/ffmpeg"\)/);
  assert.match(source, /import\("@ffmpeg\/util"\)/);
  assert.match(source, /ffmpeg\.exec\(hlsArgs\(inputName, segmentDuration, quality\)\)/);
  const { hlsArgs } = await import("../lib/hls-encoder.ts");
  const args = hlsArgs("input.mp4", "6", "23");
  assert.equal(args[args.indexOf("-f") + 1], "hls");
  assert.match(source, /playlist\.m3u8/);
  assert.match(source, /segment-\\d\+\\.ts/);
  assert.match(source, /Download HLS package/);
  assert.match(source, /Nothing is uploaded|nothing is uploaded/);
});

test("every guide is directly discoverable from home and has contextual next steps", async () => {
  const home = await html("index.html");
  const entries = await readdir(new URL("guides/", out), { withFileTypes: true });
  const slugs = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  for (const slug of slugs) {
    assert.match(home, new RegExp(`href="/guides/${slug}/"`), `${slug} is linked directly from home`);
    const article = await html(`guides/${slug}/index.html`);
    assert.match(article, /aria-label="Quick answer"/);
    const next = article.match(/<nav class="article-related-guides"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(next, `${slug} has related reading`);
    const destinations = [...next.matchAll(/href="\/guides\/([^/#]+)\/"/g)].map((match) => match[1]);
    assert.ok(new Set(destinations).size >= 2, `${slug} links to two other guides`);
    assert.ok(!destinations.includes(slug), `${slug} does not recommend itself`);
    assert.ok(destinations.every((destination) => slugs.includes(destination)), `${slug} has no missing related guides`);
    assert.match(article, /class="article-workflow-links"/);
  }
});


test("troubleshooting shortcuts resolve to visible checks with useful tool actions", async () => {
  const hub = await html("guides/index.html");
  const shortcuts = [...hub.matchAll(/href="(\/guides\/([^/]+)\/#troubleshooting)"/g)];
  assert.equal(shortcuts.length, 6);
  for (const [, , slug] of shortcuts) {
    const source = await html(`guides/${slug}/index.html`);
    assert.match(source, /href="#troubleshooting"/);
    assert.match(source, /id="troubleshooting"/);
    assert.equal((source.match(/class="article-troubleshooting__case"/g) ?? []).length, 3);
    const section = source.split('id="troubleshooting"')[1].split('</section>')[0];
    assert.equal((section.match(/href="\/tools\//g) ?? []).length, 3);
    for (const [, tool] of section.matchAll(/href="\/tools\/([^/]+)\/"/g)) {
      assert.ok((await html(`tools/${tool}/index.html`)).includes('WebApplication'));
    }
  }
});


test("JWT page exposes time-claim guidance and never claims signature verification", async () => {
  const source = await html("tools/jwt-decoder/index.html");
  assert.match(source, /JWT Decoder Online – View Payload &amp; Check Expiry/);
  assert.match(source, /JWT expiry and time claims/);
  assert.match(source, /Signature not verified/);
  assert.match(source, /no clock-skew allowance/);
  assert.match(source, /Decode a token to inspect its time claims/);
});

test('common task shortcuts resolve to concrete examples on low-click tool pages', async () => {
  const { toolEditorial } = await import('../lib/tool-editorial.ts');
  for (const slug of ['m3u8-player', 'video-to-m3u8', 'redirect-checker', 'qr-code-decoder', 'url-encoder-decoder', 'html-entities', 'json-validator', 'csv-to-json', 'url-parser', 'sha256-hash', 'uuid-generator', 'base64-encoder-decoder', 'json-to-typescript', 'yaml-to-json', 'json-to-yaml', 'json-to-markdown-table', 'json-to-json-schema', 'json-to-xml', 'json-key-sorter', 'json-to-csv', 'json-minifier', 'image-compressor', 'photo-collage-maker', 'json-diff', 'json-escape-unescape', 'qr-code-generator', 'duplicate-line-remover', 'regex-tester', 'word-counter']) {
    const source = await readFile(new URL(`../out/tools/${slug}/index.html`, import.meta.url), 'utf8');
    for (const section of toolEditorial[slug].sections) {
      assert.ok(source.includes(`href="#${section.id}"`), `${slug}: task link`);
      assert.equal(source.split(`id="${section.id}"`).length - 1, 1, `${slug}: unique task target`);
    }
    assert.match(source, ["jwt-decoder", "redirect-checker", "base64-encoder-decoder"].includes(slug) ? /Content updated <time dateTime="2026-12-30"/ : ["video-to-m3u8", "m3u8-player"].includes(slug) ? /Content updated <time dateTime="2026-12-23"/ : ["image-to-base64", "uuid-validator", "json-validator", "uuid-generator", "url-encoder-decoder", "utf-8-decoder", "properties-to-yaml"].includes(slug) ? /Content updated <time dateTime="2026-12-22"/ : ["json-formatter", "qr-code-decoder"].includes(slug) ? /Content updated <time dateTime="2026-12-21"/ : ["json-to-xml", "json-key-sorter", "json-to-csv", "json-minifier", "image-compressor", "photo-collage-maker", "json-diff", "json-escape-unescape", "qr-code-generator", "duplicate-line-remover", "regex-tester", "word-counter"].includes(slug) ? /Content updated <time dateTime="2026-12-14"/ : /Content updated <time dateTime="2026-12-13"/);
  }
});


test('new JSON tools expose current publication dates, task navigation and a linked guide', async () => {
  for (const slug of ['json-diff','json-escape-unescape']) {
    const source=await html(`tools/${slug}/index.html`);
    assert.match(source,/"datePublished":"2026-12-14"/);
    assert.match(source,/"dateModified":"2026-12-14"/);
    assert.match(source,/href="\/guides\/compare-json-and-handle-escaped-strings\/"/);
  }
  const home=await html('index.html');
  assert.match(home,/type="search"/);
  assert.match(home,/Find a tool/);
  for (const slug of ['json-diff','json-escape-unescape']) assert.ok(home.includes(`href="/tools/${slug}/"`));
  assert.ok(home.includes('href="/guides/compare-json-and-handle-escaped-strings/"'));
  assert.match(await html('tools/json-formatter/index.html'),/href="\/tools\/json-diff\/"/);
  assert.match(await html('tools/html-entities/index.html'),/href="\/tools\/json-escape-unescape\/"/);
});


test('practical tools and guides have homepage routes, reciprocal links and current metadata', async () => {
  const home=await html('index.html');
  const sitemap=await html('sitemap.xml');
  for (const [tool,guide] of [['qr-code-generator','create-qr-code-and-test-scan'],['duplicate-line-remover','remove-duplicate-lines-and-sort-text']]) {
    const source=await html(`tools/${tool}/index.html`);
    const article=await html(`guides/${guide}/index.html`);
    assert.match(source,/"datePublished":"2026-12-14"/);
    assert.match(source,/"dateModified":"2026-12-14"/);
    assert.ok(source.includes(`href="/guides/${guide}/"`));
    assert.ok(article.includes(`href="/tools/${tool}/"`));
    assert.ok(home.includes(`href="/tools/${tool}/"`));
    assert.ok(home.includes(`href="/guides/${guide}/"`));
    assert.ok(sitemap.includes(`https://xxf.app/tools/${tool}/`));
    assert.ok(sitemap.includes(`https://xxf.app/guides/${guide}/`));
  }
  assert.match(await html('tools/qr-code-decoder/index.html'),/href="\/tools\/qr-code-generator\/"/);
});


test('regex worker and text-count workflows are exported and linked from home and guides', async () => {
  const home=await html('index.html');
  for (const [tool,guide] of [['regex-tester','test-javascript-regex-and-read-capture-groups'],['word-counter','count-words-unicode-characters-and-utf8-bytes']]) {
    const page=await html(`tools/${tool}/index.html`);
    const article=await html(`guides/${guide}/index.html`);
    assert.ok(page.includes(`href="/guides/${guide}/"`));
    assert.ok(article.includes(`href="/tools/${tool}/"`));
    assert.ok(home.includes(`href="/tools/${tool}/"`));
    assert.ok(home.includes(`href="/guides/${guide}/"`));
    assert.match(page,/"datePublished":"2026-12-14"/);
  }
  assert.match(await html('workers/regex-tester.js'),/export function evaluateRegex/);
  const component=await readFile(new URL('../components/RegexTesterWorkbench.tsx',import.meta.url),'utf8');
  assert.match(component,/new Worker\("\/workers\/regex-tester\.js"/);
  assert.doesNotMatch(component,/new RegExp|\.exec\(/);
  assert.match(component,/worker\.terminate\(/);
});
