import { imageGuides } from "./image-guides.ts";
import { pdfAndFormatGuides } from "./pdf-and-format-guides.ts";
import { pdfExtraGuides } from "./pdf-extra-guides.ts";
import { audioGuides } from "./audio-guides.ts";
import { clipGuides } from "./clip-guides.ts";
import { videoGuides } from "./video-guides.ts";
import { exportGuide, tsGuide } from "./hls-export-content.ts";
import { utilityGuides } from "./utility-content.ts";
import { converterGuides } from "./converter-content.ts";
import { urlToM3u8Guide } from "./url-to-m3u8-guide.ts";
import { hlsSampleGuide } from "./hls-sample-guide.ts";
import type { Guide } from "./guides";
import { jsonComparisonGuide } from "./extra-json-content.ts";
import { practicalGuides } from "./practical-tools-content.ts";
import { textAnalysisGuides } from "./text-analysis-content.ts";

export const taskGuides: Guide[] = [
  ...pdfExtraGuides,
  ...pdfAndFormatGuides,
  ...imageGuides,
  ...audioGuides,
  ...clipGuides,
  ...videoGuides,
  exportGuide,
  tsGuide,
  urlToM3u8Guide,
  hlsSampleGuide,
  ...textAnalysisGuides,
  ...converterGuides,
  ...utilityGuides,
  ...practicalGuides,
  jsonComparisonGuide,
  {
    "slug": "convert-mp4-to-m3u8-and-host-hls",
    "title": "How to Convert MP4 to M3U8 and Host the HLS Files",
    "description": "Convert MP4 to HLS, compare measured ZIP sizes at three H.264 quality settings and host the M3U8 playlist with its TS files. See when to use a simple M3U list.",
    "summary": "Convert the video, extract the entire ZIP and host the playlist with every referenced segment. Test the hosted playlist URL, not a web-page URL or the local ZIP. The browser converter produces one rendition.",
    "topic": "Video",
    "relatedTools": [
      "video-to-m3u8",
      "m3u8-player"
    ],
    "relatedGuides": [
      "url-to-m3u8",
      "understand-m3u8-hls-playback",
      "hls-test-streams",
      "diagnose-http-redirect-chains"
    ],
    "references": [
      {
        "title": "libx264 encoder options",
        "publisher": "FFmpeg",
        "url": "https://ffmpeg.org/ffmpeg-codecs.html#libx264_002c-libx264rgb"
      },
      {
        "title": "HTTP Live Streaming",
        "publisher": "RFC Editor · RFC 8216",
        "url": "https://www.rfc-editor.org/rfc/rfc8216"
      },
      {
        "title": "HTTP Live Streaming overview",
        "publisher": "Apple Developer",
        "url": "https://developer.apple.com/streaming/"
      }
    ],
    "sections": [
      {
        "heading": "Choose between a video list and an HLS stream",
        "paragraphs": [
          "If your player needs a queue of existing MP4 files, use the M3U playlist maker. Select videos from one folder, edit the order and save videos.m3u next to the originals. Open the list in a compatible player and skip to the second item to check the order.",
          "If you need a web player to seek through one recording in small pieces, use the M3U8 encoder. The HLS ZIP includes the media segments. A plain M3U list only holds references to existing videos."
        ]
      },
      {
        "heading": "Choose a short source and generate the package",
        "paragraphs": [
          "Start with a short MP4 you are authorized to use. Choose a local file or enter a direct HTTPS video link that allows cross-origin reads, keep the six-second segment setting for an initial trial and start conversion. Leave the tab open until the ZIP is ready. The source video is processed in the browser rather than uploaded to XXF.",
          "The output uses H.264 video and MPEG-TS segments with AAC when the source includes audio. A familiar file extension does not guarantee that every source codec is supported. A short test helps distinguish a codec problem from the memory demands of a long recording. Files must be under 500 MiB, and smaller high-resolution files can still exceed available browser memory."
        ],
        "toolLinks": [
          {
            "slug": "video-to-m3u8",
            "label": "Create the M3U8 and TS package"
          }
        ]
      },
      {
        "heading": "Compare H.264 quality without changing segment length",
        "paragraphs": [
          "Start at CRF 23. Encode the same short clip again at CRF 18 and 28 with the six-second target unchanged. Save each ZIP in a separate folder so the identically named segments stay with the right playlist.",
          "Compare the package sizes, then pause at the same frame in each version. Inspect small text and edges for compression artifacts. Lower CRF usually preserves more detail at the cost of larger files. Each run produces a single quality level.",
          "In Chrome, the 13-second sample produced three segments at each setting. The sizes below include the playlist and all three TS files. The same settings can give different results on camera footage."
        ],
        "codeBlocks": [{ "label": "XXF sample MP4 · 6-second target · measured ZIP sizes", "code": "H.264    ZIP size    TS files\nCRF 18   117.8 KiB   3\nCRF 23   108.2 KiB   3\nCRF 28    96.7 KiB   3" }]
      },
      {
        "heading": "Compare segment lengths on the same 13-second clip",
        "paragraphs": [
          "Download the sample MP4 from the converter. With a six-second target, the first two TS files cover twelve seconds. The final file holds the remaining second. The result panel checks that all the names in the playlist match the generated files before offering the ZIP.",
          "Repeat with the other targets. The measured times below come from the sample. Other files can split at slightly different times because of frame timing. The playlist duration sums its EXTINF entries. It does not measure download time."
        ],
        "codeBlocks": [{ "label": "Observed durations in seconds · 320 × 180 sample", "code": "Target   EXTINF durations   TS files\n4        4 + 4 + 4 + 1      4\n6        6 + 6 + 1          3\n10       10 + 3             2" }]
      },
      {
        "heading": "Extract and upload every referenced file",
        "paragraphs": [
          "An M3U8 playlist is a text index, not the complete video. Download the ZIP, extract it and place the playlist and all TS files together in one directory on your web server or CDN. Renaming an MP4 to .m3u8 does not create this structure.",
          "Keep the generated filenames and relative references intact. The layout below uses the six-second sample. Use the names from your own download. If the playlist lives at /media/demo/, a relative segment reference resolves under that directory unless the playlist specifies another path."
        ],
        "codeBlocks": [
          {
            "label": "Sample hosting layout · 6-second target",
            "code": "/media/demo/\n  playlist.m3u8\n  segment-000.ts\n  segment-001.ts\n  segment-002.ts"
          }
        ]
      },
      {
        "heading": "Test the final HTTPS playlist URL",
        "paragraphs": [
          "Open the hosted playlist URL and confirm it returns playlist text rather than a login page, an HTML error document or a ZIP. Inspect a referenced segment URL separately. A successful response for the playlist alone cannot confirm the availability of its media.",
          "Serve the playlist with a suitable HLS MIME type such as application/vnd.apple.mpegurl and TS media as video/mp2t. Use HTTPS for playback from an HTTPS page. If the player and media use different origins, configure CORS for the playlist and every requested segment or key on the media host."
        ],
        "toolLinks": [
          {
            "slug": "m3u8-player",
            "label": "Test the hosted M3U8 URL"
          }
        ]
      },
      {
        "heading": "Find the first failed request before converting again",
        "paragraphs": [
          "If playback stops, inspect the first failing request in the browser Network panel. A 404 suggests a missing file or path mismatch; a CORS error concerns the response headers; a successful download followed by a decoding error points toward media compatibility. Correct the observed failure before changing unrelated settings.",
          "Check redirects as well as final addresses when media moves between hosts. This workflow creates a single rendition for testing; it does not build an adaptive bitrate ladder. For long videos, multiple resolutions or a repeatable production encoding job, use a native media pipeline and test its output with the actual target players."
        ],
        "toolLinks": [
          {
            "slug": "redirect-checker",
            "label": "Check the final playlist URL with the redirect chain checker"
          }
        ]
      }
    ],
    "readTime": "4 min read",
    "published": "2026-12-12",
    "updated": "2026-12-20"
  },
  {
    "slug": "combine-photos-side-by-side",
    "title": "How to Combine Photos Side by Side or in a Grid",
    "description": "Make a two-photo comparison or a multi-photo grid locally. Choose rows or columns, adjust crops, add labels and export a JPG or PNG without uploading images.",
    "summary": "Use columns for side-by-side photos and rows for a vertical comparison. Choose the final canvas ratio, reposition each crop and export a JPG or PNG. Keep originals because the export is a flattened image.",
    "topic": "Images",
    "relatedTools": [
      "photo-collage-maker",
      "image-compressor"
    ],
    "relatedGuides": [
      "prepare-images-for-the-web",
      "read-qr-code-from-screenshot"
    ],
    "references": [
      {
        "title": "HTMLCanvasElement.toBlob()",
        "publisher": "MDN Web Docs",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob"
      },
      {
        "title": "Image file type and format guide",
        "publisher": "MDN Web Docs",
        "url": "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types"
      }
    ],
    "sections": [
      {
        "heading": "Choose the arrangement before adjusting the photos",
        "paragraphs": [
          "For a before-and-after comparison, select two photos in Photo Collage Maker and choose the columns preset. Use rows to stack the same pair vertically. For a contact sheet, choose a grid and a photo count up to 16; a featured layout is useful when one image should receive more space.",
          "Decide which subject should appear in each frame before adding text. Similar source orientations usually require less cropping. The composition takes place in this browser tab; no account or image upload is needed for the public tool."
        ],
        "toolLinks": [
          {
            "slug": "photo-collage-maker",
            "label": "Arrange the photos locally"
          }
        ]
      },
      {
        "heading": "Set the canvas ratio and review each crop",
        "paragraphs": [
          "Choose a ratio for the intended destination: a square for a compact comparison, 16:9 for a wide graphic, or 9:16 for a vertical composition. Recheck the image positions after changing the ratio because the shape of each frame changes.",
          "Drag each image inside its frame and adjust zoom to keep the important detail visible. Filling a frame can crop part of the source. For comparisons, keep the subject scale and framing consistent enough that the arrangement does not exaggerate a change. Adjust the gap and background before adding annotations."
        ],
        "codeBlocks": [
          {
            "label": "Two-photo review worksheet",
            "code": "Destination ratio: [square / wide / vertical]\nArrangement: [columns / rows]\nPhoto 1: [subject visible, crop checked]\nPhoto 2: [matching scale, crop checked]\nLabels: [accurate and readable]\nExport: [JPG / PNG, dimensions checked]"
          }
        ]
      },
      {
        "heading": "Add labels and choose an export format",
        "paragraphs": [
          "Use short text labels when readers need to distinguish dates, versions or before-and-after states. Keep labels away from important features and check that the text contrasts with the background. The watermark control is optional: leave it disabled to export without a watermark, or enter your own text if one is needed.",
          "JPG is a practical option for photographic compositions when file size matters. PNG can suit sharp text and graphics without JPEG compression. Inspect the exported image rather than assuming that a chosen format guarantees the right result for every source. Clipboard copying depends on browser support; downloading provides a separate file to inspect."
        ]
      },
      {
        "heading": "Check dimensions and compress a copy if needed",
        "paragraphs": [
          "Open the downloaded image at its intended display size. Check crop edges, label readability and pixel dimensions. A paper-shaped ratio alone does not guarantee sufficient resolution for a large print. Retain the source photographs so you can make another composition later.",
          "If a website has a file-size limit, compress a copy of the completed collage and compare its appearance. Exporting the final composition first avoids separately reducing every source before you know the required layout. The downloaded JPG or PNG is flattened; it is not a layered archive of the photos and annotations."
        ],
        "toolLinks": [
          {
            "slug": "image-compressor",
            "label": "Reduce the finished image file size"
          }
        ]
      }
    ],
    "readTime": "4 min read",
    "published": "2026-12-12",
    "updated": "2026-12-12"
  },
  {
    "slug": "read-qr-code-from-screenshot",
    "title": "How to Read a QR Code from a Screenshot on the Same Device",
    "description": "Decode a QR code from a saved image without a second camera. Paste or choose a screenshot, preserve its border and inspect the decoded text before opening links.",
    "summary": "Save or copy the image and open QR Code Decoder in the same browser. Paste an image, drop a file or choose it from disk. Keep one complete QR code and its blank border visible; results are shown as text.",
    "topic": "Images",
    "relatedTools": [
      "qr-code-decoder",
      "url-parser"
    ],
    "relatedGuides": [
      "frontend-encoding-cheat-sheet",
      "combine-photos-side-by-side"
    ],
    "references": [
      {
        "title": "RFC 5870 — A Uniform Resource Identifier for Geographic Locations",
        "publisher": "RFC Editor",
        "url": "https://www.rfc-editor.org/rfc/rfc5870.html"
      },
      {
        "title": "Element: paste event",
        "publisher": "MDN Web Docs",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/Element/paste_event"
      },
      {
        "title": "Image file type and format guide",
        "publisher": "MDN Web Docs",
        "url": "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types"
      }
    ],
    "sections": [
      {
        "heading": "Get an image containing the complete QR code",
        "paragraphs": [
          "When a QR code is displayed on the device you are using, save its original image or take a screenshot. You do not need to point a second camera at the screen. Prefer the original image when available because a small thumbnail or a compressed copy may lose detail.",
          "Keep the whole code and the blank border around it. If the screenshot contains several codes or a large amount of unrelated content, crop around the one you want without cutting off that border. This tool returns one QR code from an image rather than a batch of all codes."
        ]
      },
      {
        "heading": "Paste, drop or choose the image locally",
        "paragraphs": [
          "Open QR Code Decoder. On a desktop, copy an image to the clipboard and use Ctrl+V or Command+V. You can also drag a saved file into the panel or use Choose image. If pasting does nothing, the clipboard may contain a text address rather than image data; save the image and use the file chooser instead.",
          "PNG, JPEG, WebP, GIF and BMP inputs are supported within the displayed limits of 20 MB and 40 million pixels. Animated images use their initial frame. No camera permission is required, and the selected image is decoded in the browser rather than uploaded to XXF."
        ],
        "toolLinks": [
          {
            "slug": "qr-code-decoder",
            "label": "Read the screenshot QR code"
          }
        ]
      },
      {
        "heading": "Extract a link or a location from the screenshot",
        "paragraphs": [
          "Select Use sample to read https://xxf.app/. The link panel shows xxf.app as the host and / as the path. For a shortened link, this panel identifies the shortener. The decoder makes no request to discover its final destination.",
          "Next select Location sample. The text geo:31.2304,121.4737 stores the latitude and longitude directly. Copy coordinates gives you 31.2304, 121.4737 for a map search. A QR code containing a map website address will show link details instead."
        ]
      },
      {
        "heading": "Review the decoded text without navigating automatically",
        "paragraphs": [
          "The result may be a URL, Wi-Fi configuration or plain text. XXF shows it as text and does not automatically open the address or join a network. Copy the result or download a text file only after reviewing it.",
          "For a URL, examine the hostname and any nested destination. Readability is not proof of a trusted website or an authentic QR-code owner. Use the URL Parser to inspect the address locally; avoid sending private or credential-bearing links to a server-side checker."
        ],
        "toolLinks": [
          {
            "slug": "url-parser",
            "label": "Inspect a decoded URL locally"
          }
        ],
        "codeBlocks": [
          {
            "label": "Illustrative text payload · not a decoded test result",
            "code": "https://example.com/info?source=poster"
          }
        ]
      },
      {
        "heading": "If decoding fails, improve the source image first",
        "paragraphs": [
          "A blurred, tiny, cropped or damaged code may not contain enough usable detail. Try a clearer original and include the entire border. Simply enlarging a low-resolution thumbnail does not recreate missing image information.",
          "Use a single code per crop and check the input size limits before trying another file. This is a QR-code reader, not a decoder for every barcode format. The included sample is a useful starting point for checking that the reader works before diagnosing a specific screenshot."
        ]
      }
    ],
    "readTime": "4 min read",
    "published": "2026-12-12",
    "updated": "2026-12-12"
  }
];
