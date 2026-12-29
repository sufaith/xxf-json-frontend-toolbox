import { exportVerification, tsVerification } from "./hls-export-content.ts";
import { utilityVerification } from "./utility-content.ts";
import { converterVerification } from "./converter-content.ts";
import { resetVerification } from "./codex-reset-content.ts";
import { extraJsonVerification } from "./extra-json-content.ts";
import { practicalVerification } from "./practical-tools-content.ts";
import { textAnalysisVerification } from "./text-analysis-content.ts";

export type ToolVerification = {
  reviewed?: string;
  level: "Automated" | "Manual" | "Network";
  method: string;
  invariant: string;
  boundary: string;
};

import { imageVerification } from "./image-editorial.ts";
import { pdfAndFormatVerification } from "./pdf-and-format-editorial.ts";
import { pdfExtraVerification } from "./pdf-extra-editorial.ts";
import { audioVerification } from "./audio-editorial.ts";
import { clipVerification } from "./clip-editorial.ts";
import { videoVerification } from "./video-editorial.ts";

export const toolVerification: Record<string, ToolVerification> = {
  ...pdfExtraVerification,
  ...pdfAndFormatVerification,
  ...imageVerification,
  ...audioVerification,
  ...clipVerification,
  ...videoVerification,
  "m3u8-to-mp4": exportVerification,
  "ts-to-mp4": tsVerification,
  "codex-reset-tracker": resetVerification,
  ...textAnalysisVerification,
  ...converterVerification,
  ...utilityVerification,
  ...practicalVerification,
  ...extraJsonVerification,
  "qr-code-decoder": {
    level: "Automated",
    reviewed: "2026-12-21",
    method: "Decode the link and location samples and generated UTF-8, rotated and inverted QR fixtures, then confirm that a blank image returns no result.",
    invariant: "Decoded content matches the encoded payload exactly and is presented as text without automatic navigation.",
    boundary: "Only one QR code is returned; damaged, blurred or tiny codes may need a clearer crop with its surrounding border intact.",
  },
  "url-parser": {
    level: "Manual",
    method: "Load the included URL, inspect the origin, path, fragment and each decoded query value, then expand the nested next URL.",
    invariant: "Parsing must not request or rewrite the supplied address.",
    boundary: "A syntactically valid URL can still be unsafe, expired or unreachable.",
  },
  "redirect-checker": {
    level: "Network",
    reviewed: "2026-12-30",
    method: "Run both HTTP and HTTPS www examples with the default profile. Compare the returned 301 and 200 with the expected host, path and query. Test dropped and repeated parameters, mismatches and incomplete chains with fixtures.",
    invariant: "Only a completed trace can report a destination match. A loop or stop marker has no final HTTP response.",
    boundary: "Cookie, authentication, region and JavaScript redirects can differ from this server-side request.",
  },
  "json-formatter": {
    level: "Automated",
    reviewed: "2026-12-21",
    method: "Parse the included compact object and compare the two-space result with the expected output. Minify a Whitespace only example with a long ID and repeated keys.",
    invariant: "Whitespace only preserves every token inside the document, including string escapes and number spelling.",
    boundary: "Default formatting can round large integers and merge duplicate keys. Keep the original for byte comparisons.",
  },
  "json-validator": {
    reviewed: "2026-12-22",
    level: "Automated",
    method: "Test expected object and array roots independently of syntax errors. Validate the included nested object, then remove a closing brace and confirm that parsing fails.",
    invariant: "A valid report is produced only after the complete document parses successfully.",
    boundary: "Syntax validity does not prove compliance with an application schema.",
  },
  "json-minifier": {
    reviewed: "2026-12-14",
    level: "Automated",
    method: "Minify the included indented object and compare the exact compact string with the committed fixture.",
    invariant: "Only insignificant JSON whitespace is removed after parsing.",
    boundary: "Minification is not encryption, redaction or HTTP compression.",
  },
  "json-key-sorter": {
    reviewed: "2026-12-14",
    level: "Automated",
    method: "Sort the included nested object and verify object keys recursively while preserving array positions.",
    invariant: "Array item order stays stable while keys inside every object are ordered.",
    boundary: "The result is deterministic for this tool, not a universal canonical JSON standard.",
  },
  "json-to-typescript": {
    level: "Automated",
    method: "Generate declarations from the included profile object and compare the complete output with the tested fixture.",
    invariant: "Every observed nested value is represented by the emitted interfaces and field types.",
    boundary: "One sample cannot reveal absent optional fields or runtime validation rules.",
  },
  "json-to-zod": {
    level: "Automated",
    method: "Generate a schema from the included preferences object and compare it with the expected Zod source.",
    invariant: "Observed objects, arrays, primitives and null values receive explicit schema nodes.",
    boundary: "Formats, ranges, optionality and business constraints require human review.",
  },
  "json-to-json-schema": {
    level: "Automated",
    method: "Infer Draft 2020-12 structure from the included order and verify the nested item schema and required arrays.",
    invariant: "The emitted document declares its draft and represents every observed property.",
    boundary: "The strict required and additionalProperties choices are starting assumptions, not discovered business rules.",
  },
  "json-to-yaml": {
    level: "Automated",
    method: "Convert the included service object and compare mappings, sequence items and scalar values with the fixture.",
    invariant: "The parsed JSON data model survives the conversion.",
    boundary: "JSON contains no YAML comments, anchors or original scalar styles to preserve.",
  },
  "yaml-to-json": {
    level: "Automated",
    method: "Parse the included service YAML and compare the complete indented JSON result with the expected output.",
    invariant: "Mappings, sequences and resolved scalar types are represented in JSON.",
    boundary: "Comments, anchor names and authoring style disappear after parsing.",
  },
  "json-to-csv": {
    reviewed: "2026-12-14",
    level: "Automated",
    method: "Convert the included two-record array and verify headers, row count, quoting and line endings.",
    invariant: "Each source record becomes one row and every selected property becomes a column.",
    boundary: "Nested values remain compact JSON cells rather than being silently flattened.",
  },
  "csv-to-json": {
    level: "Automated",
    method: "Parse the included header and two rows, then compare property names and string cell values with the fixture.",
    invariant: "Quoted delimiters and row boundaries are handled by the CSV parser.",
    boundary: "CSV provides no universal number, date or boolean type metadata.",
  },
  "json-to-xml": {
    reviewed: "2026-12-14",
    level: "Automated",
    method: "Convert the included catalog and verify its document root and repeated product elements.",
    invariant: "Nested objects become elements and array members become repeated elements.",
    boundary: "Namespaces, attributes and schema-specific wrappers cannot be inferred from generic JSON.",
  },
  "xml-to-json": {
    level: "Automated",
    method: "Parse the included catalog and verify repeated products, child text and @-prefixed id attributes.",
    invariant: "Attributes remain distinguishable from child elements in the result.",
    boundary: "Mixed content, namespace meaning and lexical formatting may need a domain model.",
  },
  "json-to-html-table": {
    level: "Automated",
    method: "Render the included records and compare semantic table, header and escaped cell markup with the fixture.",
    invariant: "Untrusted cell text is escaped before it enters generated HTML.",
    boundary: "Generated markup does not add application-specific captions, sorting or accessibility context.",
  },
  "json-to-markdown-table": {
    level: "Automated",
    method: "Convert the included records and verify header, separator, row and escaped pipe output.",
    invariant: "Every record is represented once and table-breaking characters are escaped.",
    boundary: "Markdown table behavior still depends on the destination renderer.",
  },
  "url-encoder-decoder": {
    reviewed: "2026-12-22",
    level: "Automated",
    method: "Test spaces, plus signs and malformed percent escapes in form mode. Encode and decode the documented Unicode component fixture and compare both directions byte for byte.",
    invariant: "A valid round trip restores the original UTF-8 text.",
    boundary: "Encoding a component is different from validating or safely assembling a complete URL.",
  },
  "base64-encoder-decoder": {
    level: "Automated",
    reviewed: "2026-12-30",
    method: "Compare standard and URL-safe output with fixed UTF-8 samples. Check padded and unpadded decoding, malformed input and non-text bytes.",
    invariant: "Decoding the emitted Base64 restores the same UTF-8 text.",
    boundary: "Base64 is reversible transport encoding and provides no secrecy.",
  },
  "html-entities": {
    level: "Automated",
    method: "Encode and decode the documented markup-like text and compare the expected named entities.",
    invariant: "HTML-significant text characters are represented without executing markup.",
    boundary: "HTML text, attributes, URLs, CSS and JavaScript are different output contexts.",
  },
  "jwt-decoder": {
    level: "Automated",
    reviewed: "2026-12-30",
    method: "Test lifetime calculations and exact audience matching for strings and arrays. Compare synthetic JWT and Bearer input, compare fixed-clock exp and nbf boundaries, and test missing, fractional, nonnumeric and out-of-range time claims.",
    invariant: "Only the Base64URL header and payload are interpreted; no verification success is claimed.",
    boundary: "Authorization requires signature, issuer, audience, algorithm and time validation with trusted keys.",
  },
  "unix-timestamp-converter": {
    level: "Automated",
    method: "Convert equivalent second and millisecond fixtures and compare invariant ISO, UTC and Unix lines.",
    invariant: "Equivalent second and millisecond inputs identify the same instant and produce the same ISO and UTC values.",
    boundary: "The Local line depends on the visitor's timezone and the unit detector is heuristic.",
  },
  "color-converter": {
    level: "Automated",
    method: "Convert the included CSS color among HEX, RGB and HSL and compare normalized channel values.",
    invariant: "All displayed formats represent the same sRGB color within documented rounding.",
    boundary: "Format conversion does not calculate contrast or account for wide-gamut profiles.",
  },
  "uuid-generator": {
    reviewed: "2026-12-22",
    level: "Automated",
    method: "Check the link to the batch validator. Generate two batches and validate count, hexadecimal layout, version 4 and RFC variant bits.",
    invariant: "Every generated identifier matches UUID v4 representation rules.",
    boundary: "Random identifiers are not authentication credentials or proof of ownership.",
  },
  "sha256-hash": {
    level: "Automated",
    method: "Hash the exact UTF-8 text abc without a newline and compare the 64-character digest with the published vector.",
    invariant: "The same input bytes produce the same lowercase SHA-256 digest.",
    boundary: "A digest alone does not authenticate its source and is unsuitable for password storage.",
  },
  "image-compressor": {
    reviewed: "2026-12-14",
    level: "Manual",
    method: "Compare a photograph and transparent graphic at fixed dimensions, recording actual MIME type, pixels and downloaded bytes.",
    invariant: "Selected files stay in the browser and each result reports its real dimensions and size.",
    boundary: "Browser encoders, metadata and visual tolerance affect the useful output choice.",
  },
  "photo-collage-maker": {
    reviewed: "2026-12-14",
    level: "Manual",
    method: "Load multiple local images, change layout and crop positions, add an annotation, then inspect the exported PNG or JPEG.",
    invariant: "Canvas composition and export happen locally without an upload request.",
    boundary: "The exported image is flattened and does not preserve editable layers.",
  },
  "m3u8-player": {
    reviewed: "2026-12-20",
    level: "Network",
    method: "Check the 13-second sample in Chrome, change speed, inspect the current segment and buffer, and retry a playlist error.",
    invariant: "Playback begins only after a reachable playlist and compatible media dependencies load.",
    boundary: "CORS, DRM, authentication, region restrictions and codecs remain controlled by the stream host and browser.",
  },
  "video-to-m3u8": {
    reviewed: "2026-12-22",
    level: "Manual",
    method: "Check the CLI arguments against each preset. Convert the 13-second MP4 at 4, 6 and 10 seconds. At the six-second target, compare CRF 18, 23 and 28. Compare the direct sample URL with local input and check the M3U preview order.",
    invariant: "The playlist references every generated segment by a relative path and the package stays together.",
    boundary: "The browser workflow creates one rendition, not a production adaptive-bitrate ladder.",
  },
  "css-formatter-minifier": {
    level: "Automated",
    method: "Format and minify the included stylesheet, including a string containing >, and compare the tested result.",
    invariant: "Simple CSS snippets can be reformatted; quoted strings and other grammar-sensitive content require separate review.",
    boundary: "Regular-expression text transformation is not a replacement for a parser-based production optimizer.",
  },
};
