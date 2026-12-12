export type GuideTroubleshooting = {
  heading: string;
  shortcut: string;
  cases: Array<{ symptom: string; check: string; action: string; tool: string; label: string }>;
};

export const guideTroubleshooting: Record<string, GuideTroubleshooting> = {
  "how-to-format-and-validate-json": {
    heading: "Troubleshoot JSON parsing errors",
    shortcut: "JSON reports an unexpected token or incomplete input",
    cases: [
      {
        symptom: "Unexpected token < when parsing an API response",
        check: "Inspect the response body and HTTP status before editing the JSON. A body beginning with an HTML tag can be a login page, proxy error or application error page. Parser messages vary between browsers.",
        action: "Retrieve the intended JSON response and validate that body. Removing the angle bracket from an HTML document will not repair the endpoint or produce its missing data.",
        tool: "json-validator", label: "Validate the response body",
      },
      {
        symptom: "Unexpected end of JSON input",
        check: "Check for an empty response, an unfinished string or missing closing brackets. Compare the received body with the original source; a truncated download and a manually omitted brace require different fixes.",
        action: "Recover the complete source first. If the response intentionally has no body, handle that case in the application instead of parsing an empty string. Validate again before formatting.",
        tool: "json-validator", label: "Check the complete JSON document",
      },
      {
        symptom: "Valid JSON still fails an application check",
        check: "Syntax validation accepts legal JSON values, including a string or null at the root. It does not prove that required fields exist or that an identifier has the expected type.",
        action: "Compare the payload with the application's explicit schema. A schema inferred from this sample is only a draft; review required fields, nullable values and numeric limits against the contract.",
        tool: "json-to-json-schema", label: "Draft a schema for review",
      },
    ],
  },
  "convert-json-and-csv-safely": {
    heading: "Troubleshoot CSV columns, quotes and changed values",
    shortcut: "CSV columns shift or identifiers lose leading zeroes",
    cases: [
      {
        symptom: "A quoted comma or line break creates an extra column",
        check: "A comma inside a quoted CSV field belongs to that value. Splitting the file with a simple comma or newline operation ignores quoting and can shift every following field.",
        action: "Import the original file with a CSV parser and inspect the header and resulting records. Fix unbalanced quotes at the source; do not delete commas that are part of a value.",
        tool: "csv-to-json", label: "Inspect CSV rows as JSON",
      },
      {
        symptom: "00123 becomes 123 after opening the CSV in a spreadsheet",
        check: "XXF's CSV import leaves cells as strings. A spreadsheet can infer numeric or date types when opening a CSV; quoting a cell is CSV syntax and does not require every spreadsheet to treat it as text.",
        action: "Import the identifier column as text in the receiving spreadsheet and compare it with the original file. Once a saved copy has discarded leading zeroes, recover them from the source rather than guessing their length.",
        tool: "csv-to-json", label: "Check the original cell strings",
      },
      {
        symptom: "A nested JSON object appears inside one CSV cell",
        check: "The exporter serializes nested objects and arrays as JSON cell text. It does not create a separate column for every nested property. Missing values and nulls can both become empty cells.",
        action: "Define the columns needed by the destination, then flatten records deliberately before export if required. Keep the original JSON when nested types or the distinction between missing and null must survive.",
        tool: "json-to-csv", label: "Review the CSV export",
      },
    ],
  },
  "json-to-typescript-workflow": {
    heading: "Troubleshoot generated TypeScript types",
    shortcut: "Generated types contain unknown[] or fail at runtime",
    cases: [
      {
        symptom: "An empty array generates unknown[]",
        check: "An empty sample contains no evidence about its element type. Likewise, a field containing only null cannot reveal which non-null values the API permits.",
        action: "Confirm the element type with the API contract and revise the declaration. Use representative synthetic samples to inspect inference, but do not treat a larger sample as a guarantee of every future response.",
        tool: "json-to-typescript", label: "Review sample-based interface inference",
      },
      {
        symptom: "A missing field causes errors despite a generated interface",
        check: "A field present in one response may be absent in another. An optional field and a required field whose value may be null describe different runtime cases.",
        action: "Mark fields optional only when the contract permits omission, and use nullable unions when null is allowed. Validate external data before reading it; a type assertion does not add runtime checks.",
        tool: "json-to-zod", label: "Draft runtime validation for review",
      },
      {
        symptom: "Nested interface names collide during compilation",
        check: "The generator derives nested interface names from property keys. Similar keys in different branches can produce repeated names whose shapes differ; TypeScript interface merging can expose conflicting declarations.",
        action: "Rename distinct shapes, update their references and compile the declarations in the consuming project. Conversion success alone does not show whether the generated code satisfies that project's compiler settings.",
        tool: "json-to-typescript", label: "Inspect nested interface declarations",
      },
    ],
  },
  "understand-m3u8-hls-playback": {
    heading: "Troubleshoot M3U8 playback by the first failed request",
    shortcut: "An M3U8 playlist loads but the video does not play",
    cases: [
      {
        symptom: "The playlist returns 200 but a segment returns 404",
        check: "Inspect the first failing media request in the Network panel. A relative segment path resolves from the playlist URL, so moving only the playlist can leave every segment address incorrect.",
        action: "Restore the referenced files and directory layout, or update the playlist paths deliberately. Test the final hosted URL after deployment rather than a local ZIP or a page containing the player.",
        tool: "m3u8-player", label: "Retest the hosted HLS playlist",
      },
      {
        symptom: "A CORS error appears for a segment or encryption key",
        check: "Cross-origin playback can request playlists, segments and keys from different addresses. Permitting the top-level playlist alone does not grant access to its dependencies.",
        action: "Configure the appropriate CORS responses on the media host for each requested resource. Use HTTPS addresses from an HTTPS player page, and verify redirects do not lead to a login or error page.",
        tool: "m3u8-player", label: "Check playback after hosting changes",
      },
      {
        symptom: "Media downloads but the browser reports a decoding error",
        check: "A successful HTTP response cannot establish codec compatibility. Confirm the body is media rather than HTML, then inspect the video and audio codecs and the target browser's support.",
        action: "For a short local test, create a single-rendition H.264/AAC package and compare playback. Production ladders, protected streams and long recordings need a suitable encoding and delivery workflow.",
        tool: "video-to-m3u8", label: "Create a local HLS test package",
      },
    ],
  },
  "prepare-images-for-the-web": {
    heading: "Troubleshoot image size, sharpness and transparency",
    shortcut: "A compressed image stays large or loses detail",
    cases: [
      {
        symptom: "The compressed file has little or no size reduction",
        check: "An already optimized source may leave little room for improvement. Without resizing, Smart and Keep type can retain the original when it is smaller than the re-encoded candidates; an explicit format can produce a larger file.",
        action: "Compare the reported bytes and pixel dimensions. Resize to the destination's actual needs, try an appropriate format and keep the smallest result that still looks acceptable. No quality setting guarantees a fixed percentage saving.",
        tool: "image-compressor", label: "Compare image dimensions and output bytes",
      },
      {
        symptom: "Small text or fine detail looks soft after compression",
        check: "Compare the output with the original at its intended display size. Downscaling removes pixels, while lossy encoding can soften edges; XXF's lower PNG quality settings also change color values through quantization.",
        action: "Start again from the original, retain sufficient dimensions and compare a higher-quality or different-format result. Repeatedly compressing an already degraded copy cannot recover the discarded detail.",
        tool: "image-compressor", label: "Recheck quality against the original",
      },
      {
        symptom: "A transparent background disappears after JPEG export",
        check: "JPEG has no alpha channel. An image that needs transparency cannot retain it in a JPEG file, even if the source PNG or WebP was transparent.",
        action: "Choose PNG or a suitable WebP output and inspect the exported file over the intended background. If JPEG is required, prepare the intended opaque background before export rather than depending on automatic flattening.",
        tool: "image-compressor", label: "Choose a transparency-capable output",
      },
    ],
  },
  "read-qr-code-from-screenshot": {
    heading: "Troubleshoot QR screenshots and clipboard input",
    shortcut: "A QR screenshot is not recognized or will not paste",
    cases: [
      {
        symptom: "Pasting does nothing in QR Code Decoder",
        check: "Copying an image address can put text on the clipboard rather than image data. Browser and operating-system clipboard support also varies, particularly on mobile devices.",
        action: "Save the screenshot as an image and use Choose image. On a desktop, copy the image itself before pasting. The file chooser gives you an alternative without requesting camera access.",
        tool: "qr-code-decoder", label: "Choose a saved QR screenshot",
      },
      {
        symptom: "No QR code is found in a large screenshot",
        check: "The code may occupy too few pixels in the full screenshot, have a clipped border or be blurred. Several codes in one image can also make the intended target ambiguous.",
        action: "Crop around one complete code while retaining its blank border, then try a sharper original. Enlarging a tiny thumbnail cannot recreate missing detail. Check the displayed 20 MB and 40-million-pixel input limits.",
        tool: "qr-code-decoder", label: "Retry one complete QR code",
      },
      {
        symptom: "The decoded result is text rather than a clickable website",
        check: "A QR code can contain ordinary text, a Wi-Fi payload or a URL. Decoding reveals that content; it does not prove ownership or establish that a destination is trustworthy.",
        action: "Review the text first. For a URL, inspect the hostname and nested parameters locally before deciding whether to visit. XXF does not automatically open the decoded address or join a network.",
        tool: "url-parser", label: "Inspect a decoded URL locally",
      },
    ],
  },
};
