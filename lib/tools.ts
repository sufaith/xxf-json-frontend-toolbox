export type ToolCategory = "JSON" | "Data" | "Frontend" | "Encoding" | "Image" | "Video";

export type ToolDefinition = {
  slug: string;
  name: string;
  eyebrow: string;
  category: ToolCategory;
  description: string;
  seoDescription: string;
  seoTitle?: string;
  contentUpdated?: string;
  keywords: string[];
  inputLabel: string;
  outputLabel: string;
  action: string;
  sample: string;
  fileExtension: string;
  reverseSlug?: string;
  directions?: [string, string];
  usesInput?: boolean;
  faq: Array<{ question: string; answer: string }>;
  kind?: "standard" | "url-parser" | "redirect-checker" | "m3u8-player" | "video-to-m3u8" | "qr-code-decoder";
};

const sharedPrivacy = {
  question: "Does XXF upload or store my data?",
  answer:
    "No. The conversion runs locally in your browser. Your input is not sent to XXF, stored on a server or used for training.",
};

export const tools: ToolDefinition[] = [
  {
    slug: "qr-code-decoder",
    name: "QR Code Decoder",
    eyebrow: "Read QR images",
    category: "Image",
    description: "Decode QR codes from images and screenshots locally in your browser.",
    seoDescription: "Decode a QR code online from a PNG, JPEG, WebP, GIF or BMP image. Drop, paste or choose a screenshot and copy the text without uploading it.",
    keywords: ["qr code decoder", "qr code reader", "decode qr code online", "qr image reader"],
    inputLabel: "QR code image",
    outputLabel: "Decoded text",
    action: "Decode QR code",
    sample: "",
    fileExtension: "txt",
    usesInput: false,
    kind: "qr-code-decoder",
    faq: [
      sharedPrivacy,
      { question: "Can I paste a screenshot?", answer: "Yes. Copy an image to your clipboard and press Ctrl+V or Command+V on this page, or drag a saved screenshot into the image panel." },
      { question: "Which images can I decode?", answer: "Choose a PNG, JPEG, WebP, GIF or BMP under 20 MB and at most 40 million pixels. Use a clear image containing one complete QR code and its surrounding border. Animated images use their initial frame." },
      { question: "Will a decoded link open automatically?", answer: "No. Results are shown as text for review. Copy the result or download a text file when you are ready." },
    ],
  },
  {
    slug: "url-parser",
    name: "URL Parser",
    eyebrow: "Inspect query params",
    category: "Encoding",
    description: "Parse a URL into its components and explore nested query parameters.",
    seoDescription:
      "Parse URLs online into protocol, host, path and query parameters. Expand nested URLs and copy values without uploading data.",
    keywords: ["url parser", "parse url online", "query parameter viewer", "url query string parser"],
    inputLabel: "URL to parse",
    outputLabel: "URL details",
    action: "Parse URL",
    sample: "https://xxf.app/tools/json-formatter/?mode=pretty&theme=dark&next=https%3A%2F%2Fexample.com%2F%3Fref%3Ddemo",
    fileExtension: "txt",
    kind: "url-parser",
    faq: [
      sharedPrivacy,
      {
        question: "Can I inspect a URL inside a query parameter?",
        answer: "Yes. Query values that contain another URL can be expanded to inspect their nested parameters.",
      },
    ],
  },
  {
    slug: "redirect-checker",
    name: "Redirect Checker",
    eyebrow: "Trace HTTP redirects",
    category: "Frontend",
    description: "Trace a URL's redirect chain and compare responses for common browser user agents.",
    seoDescription:
      "Check URL redirects online and inspect each hop, status code and final destination for desktop and mobile user agents.",
    keywords: ["redirect checker", "check url redirects", "http redirect checker", "redirect chain checker"],
    inputLabel: "URL to check",
    outputLabel: "Redirect chain",
    action: "Check redirects",
    sample: "https://xxf.app/",
    fileExtension: "txt",
    kind: "redirect-checker",
    faq: [
      {
        question: "What data does the redirect check send?",
        answer: "The public URL you enter and the selected user-agent profile are sent to XXF's restricted checker endpoint so it can request the HTTP chain. Do not submit private or credential-bearing URLs.",
      },
      {
        question: "Which redirect responses are shown?",
        answer: "The checker follows HTTP redirect responses and reports each URL and status code until it reaches a final response or a loop.",
      },
    ],
  },
  {
    slug: "json-formatter",
    seoTitle: "JSON Formatter & Beautifier — Pretty Print JSON Online",
    contentUpdated: "2026-12-11",
    name: "JSON Formatter",
    eyebrow: "Format & inspect",
    category: "JSON",
    description: "Beautify JSON with readable indentation and immediate syntax feedback.",
    seoDescription: "Format and beautify JSON online with 2-space or 4-space indentation. Pretty-print API responses, inspect syntax errors, and copy or download locally.",
    keywords: ["json formatter", "json beautifier online", "pretty print json", "format json online"],
    inputLabel: "Unformatted JSON",
    outputLabel: "Formatted JSON",
    action: "Format JSON",
    sample: '{"project":"XXF","ready":true,"tools":["format","convert","ship"],"encoded":"\\u003e","meta":{"version":1,"private":true}}',
    fileExtension: "json",
    faq: [
      { question: "Can I format invalid JSON?", answer: "The formatter parses the input first and reports an error for invalid JSON. Fix comments, trailing commas, single quotes and missing delimiters before pretty-printing it." },
      { question: "Does pretty-printing preserve duplicate keys and large numbers?", answer: "Not losslessly. Parsing can discard duplicate object keys and round integers outside the safe JavaScript range. Keep the original source and use a lossless parser when those details matter." },

      sharedPrivacy,
      {
        question: "What does the formatter change?",
        answer:
          "The tool parses and serializes JSON. It changes whitespace and may normalize escape sequences and number notation. Duplicate keys and unsafe integer literals need special care; use a lossless parser when exact source fidelity matters.",
      },
    ],
  },
  {
    slug: "json-validator",
    seoTitle: "JSON Validator — Check JSON Syntax & Find Errors",
    contentUpdated: "2026-12-11",
    name: "JSON Validator",
    eyebrow: "Find syntax errors",
    category: "JSON",
    description: "Validate JSON and get a clear summary of its structure and values.",
    seoDescription: "Validate JSON online and find syntax errors with parser feedback. Inspect root type, nesting and value counts locally, without uploading your JSON data.",
    keywords: ["json validator", "json syntax checker", "validate json online", "check json errors"],
    inputLabel: "JSON to validate",
    outputLabel: "Validation report",
    action: "Validate JSON",
    sample: '{"status":"valid","items":[1,2,3],"owner":{"name":"Ada"}}',
    fileExtension: "txt",
    faq: [
      { question: "Why are trailing commas and comments invalid JSON?", answer: "Strict JSON does not allow trailing commas or comments. Remove a comma before a closing brace or bracket and remove comments before validating. Use double quotes for property names and strings." },
      { question: "Does valid JSON mean it matches my API schema?", answer: "No. Syntax validation checks that the document can be parsed. Required fields, allowed values and business rules need a schema validator or application code." },
      { question: "How do I make valid JSON easier to read?", answer: "Open the JSON Formatter and paste the same input to pretty-print it with two-space or four-space indentation. Repair syntax errors before formatting." },

      sharedPrivacy,
      {
        question: "Can the validator locate a JSON error?",
        answer:
          "Yes. Invalid input returns the browser parser message and XXF estimates the line and column when a character position is available.",
      },
    ],
  },
  {
    slug: "json-minifier",
    name: "JSON Minifier",
    eyebrow: "Shrink payloads",
    category: "JSON",
    description: "Remove unnecessary JSON whitespace while preserving every value.",
    seoDescription:
      "Minify JSON online to reduce payload size. See byte savings instantly and copy or download the compact result.",
    keywords: ["json minifier", "compress json", "minify json online"],
    inputLabel: "Formatted JSON",
    outputLabel: "Minified JSON",
    action: "Minify JSON",
    sample: '{\n  "name": "compact",\n  "enabled": true,\n  "tags": ["api", "frontend"]\n}',
    fileExtension: "json",
    faq: [
      sharedPrivacy,
      {
        question: "Does JSON minification lose information?",
        answer:
          "No. It removes insignificant whitespace only. Parsed values and their types remain the same.",
      },
    ],
  },
  {
    slug: "json-key-sorter",
    name: "JSON Key Sorter",
    eyebrow: "Normalize objects",
    category: "JSON",
    description: "Sort object keys recursively for stable diffs and predictable snapshots.",
    seoDescription:
      "Alphabetically sort JSON object keys at every nesting level for clean diffs, fixtures and deterministic output.",
    keywords: ["sort json keys", "alphabetize json", "normalize json"],
    inputLabel: "JSON object",
    outputLabel: "Sorted JSON",
    action: "Sort keys",
    sample: '{"zebra":1,"alpha":{"z":2,"a":1},"items":[{"last":2,"first":1}]}',
    fileExtension: "json",
    faq: [
      sharedPrivacy,
      {
        question: "Are array items reordered?",
        answer:
          "No. Arrays keep their original order; only keys inside objects are alphabetized recursively.",
      },
    ],
  },
  {
    slug: "json-to-typescript",
    name: "JSON to TypeScript",
    eyebrow: "Generate types",
    category: "JSON",
    description: "Infer practical TypeScript interfaces from a real JSON sample.",
    seoDescription:
      "Convert JSON to TypeScript interfaces online. Infer nested objects, arrays, unions and nullable fields locally.",
    keywords: ["json to typescript", "json to interface", "generate typescript types"],
    inputLabel: "Sample JSON",
    outputLabel: "TypeScript types",
    action: "Generate types",
    sample: '{"id":42,"name":"Nova","active":true,"roles":["admin","editor"],"profile":{"avatar":null,"score":9.4}}',
    fileExtension: "ts",
    faq: [
      sharedPrivacy,
      {
        question: "How are arrays inferred?",
        answer:
          "XXF inspects sample items and combines observed types. Review repeated interface names in mixed object arrays and compile the generated declarations before use.",
      },
    ],
  },
  {
    slug: "json-to-zod",
    name: "JSON to Zod",
    eyebrow: "Create schemas",
    category: "JSON",
    description: "Turn sample JSON into a readable Zod validation schema.",
    seoDescription:
      "Generate a Zod schema from JSON online, including nested objects, arrays, nullable values and primitive types.",
    keywords: ["json to zod", "zod schema generator", "generate zod from json"],
    inputLabel: "Sample JSON",
    outputLabel: "Zod schema",
    action: "Generate Zod",
    sample: '{"email":"hello@example.com","age":28,"preferences":{"darkMode":true},"tags":["dev"]}',
    fileExtension: "ts",
    faq: [
      sharedPrivacy,
      {
        question: "Is the generated schema a replacement for review?",
        answer:
          "It is a strong starting point derived from one sample. Review optional fields and domain-specific constraints before production use.",
      },
    ],
  },
  {
    slug: "json-to-json-schema",
    name: "JSON to JSON Schema",
    eyebrow: "Document payloads",
    category: "JSON",
    description: "Infer a Draft 2020-12 JSON Schema from representative data.",
    seoDescription:
      "Convert JSON examples to JSON Schema Draft 2020-12 with nested properties, required fields and array item types.",
    keywords: ["json to json schema", "json schema generator", "infer json schema"],
    inputLabel: "Sample JSON",
    outputLabel: "JSON Schema",
    action: "Generate schema",
    sample: '{"orderId":"A-104","total":49.9,"paid":false,"items":[{"sku":"P1","qty":2}]}',
    fileExtension: "schema.json",
    faq: [
      sharedPrivacy,
      {
        question: "Which JSON Schema version is generated?",
        answer:
          "The output declares JSON Schema Draft 2020-12 and can be extended with formats, ranges and descriptions.",
      },
    ],
  },
  {
    slug: "json-to-yaml",
    name: "JSON to YAML",
    eyebrow: "Config conversion",
    category: "Data",
    description: "Convert JSON into clean, human-readable YAML configuration.",
    seoDescription:
      "Convert JSON to YAML online with preserved arrays, objects, booleans and null values. Runs entirely in your browser.",
    keywords: ["json to yaml", "convert json yaml", "json yaml converter"],
    inputLabel: "JSON",
    outputLabel: "YAML",
    action: "Convert to YAML",
    sample: '{"service":"web","replicas":3,"ports":[80,443],"environment":{"NODE_ENV":"production"}}',
    fileExtension: "yaml",
    reverseSlug: "yaml-to-json",
    faq: [sharedPrivacy, { question: "Are JSON data types preserved?", answer: "Yes. Objects, arrays, strings, numbers, booleans and null values are represented with matching YAML types." }],
  },
  {
    slug: "yaml-to-json",
    name: "YAML to JSON",
    eyebrow: "Config conversion",
    category: "Data",
    description: "Parse YAML safely and return consistently formatted JSON.",
    seoDescription:
      "Convert YAML to JSON online and catch YAML syntax errors before using configuration in your app or API.",
    keywords: ["yaml to json", "convert yaml json", "yaml parser online"],
    inputLabel: "YAML",
    outputLabel: "JSON",
    action: "Convert to JSON",
    sample: 'service: web\nreplicas: 3\nports:\n  - 80\n  - 443\nenvironment:\n  NODE_ENV: production',
    fileExtension: "json",
    reverseSlug: "json-to-yaml",
    faq: [sharedPrivacy, { question: "Does this support nested YAML?", answer: "Yes. Maps, sequences, nested values, block strings, anchors and common scalar types are parsed by a standards-based YAML parser." }],
  },
  {
    slug: "json-to-csv",
    seoTitle: "JSON to CSV Converter — Export JSON Arrays Online",
    contentUpdated: "2026-12-11",
    name: "JSON to CSV",
    eyebrow: "Tabular export",
    category: "Data",
    description: "Convert JSON records into CSV rows, preserving fields found across all records.",
    seoDescription: "Convert a JSON array of objects to CSV online. Keep headers across records, quote commas and multiline values, then download CSV for Excel or Google Sheets.",
    keywords: ["json to csv converter", "convert json array to csv", "json to excel csv", "json to csv online"],
    inputLabel: "JSON array",
    outputLabel: "CSV",
    action: "Convert to CSV",
    sample: '[{"name":"Ada","role":"Engineer","active":true},{"name":"Lin","role":"Designer","active":false}]',
    fileExtension: "csv",
    reverseSlug: "csv-to-json",
    faq: [
      { question: "Can I open the downloaded CSV in Excel or Google Sheets?", answer: "Yes. Import the CSV as a delimited text file and check the column types. Import identifiers and leading-zero values as text so the spreadsheet does not reinterpret them as numbers or dates." },
      { question: "Does this converter flatten nested JSON?", answer: "No. Nested objects and arrays become compact JSON text in a cell. Transform the records first if you need fields such as address.city in separate columns." },
      { question: "What happens when JSON records have different keys?", answer: "The converter collects the keys found across all records as CSV headers. A missing or null value becomes an empty cell, so CSV cannot distinguish those two cases." },
sharedPrivacy, { question: "What JSON shape works best?", answer: "Use an array of similarly shaped objects. Nested objects are serialized as compact JSON inside their CSV cells." }],
  },
  {
    slug: "csv-to-json",
    name: "CSV to JSON",
    eyebrow: "Tabular import",
    category: "Data",
    description: "Convert CSV rows into an array of named JSON objects.",
    seoDescription:
      "Convert CSV to JSON online with header detection, quoted-field support and empty-row handling. No spreadsheet upload required.",
    keywords: ["csv to json", "convert csv json", "csv parser online"],
    inputLabel: "CSV",
    outputLabel: "JSON array",
    action: "Convert to JSON",
    sample: 'name,role,active\nAda,Engineer,true\nLin,Designer,false',
    fileExtension: "json",
    reverseSlug: "json-to-csv",
    faq: [sharedPrivacy, { question: "Are quoted commas supported?", answer: "Yes. Standards-compliant quoted values, escaped quotes and multiline fields are handled by the CSV parser." }],
  },
  {
    slug: "json-to-xml",
    name: "JSON to XML",
    eyebrow: "Legacy integration",
    category: "Data",
    description: "Build well-formed XML from nested JSON objects and arrays.",
    seoDescription:
      "Convert JSON to XML online with configurable-safe nested output for APIs, feeds and legacy integrations.",
    keywords: ["json to xml", "convert json xml", "json xml converter"],
    inputLabel: "JSON",
    outputLabel: "XML",
    action: "Convert to XML",
    sample: '{"catalog":{"product":[{"id":1,"name":"Keyboard"},{"id":2,"name":"Mouse"}]}}',
    fileExtension: "xml",
    reverseSlug: "xml-to-json",
    faq: [sharedPrivacy, { question: "How are arrays represented in XML?", answer: "Repeated array values are emitted as repeated elements under their JSON property name." }],
  },
  {
    slug: "xml-to-json",
    name: "XML to JSON",
    eyebrow: "Legacy integration",
    category: "Data",
    description: "Parse XML documents into readable, structured JSON.",
    seoDescription:
      "Convert XML to JSON online with attribute support, nested elements and readable formatting in a private browser workflow.",
    keywords: ["xml to json", "convert xml json", "xml parser online"],
    inputLabel: "XML",
    outputLabel: "JSON",
    action: "Convert to JSON",
    sample: '<catalog><product id="1"><name>Keyboard</name></product><product id="2"><name>Mouse</name></product></catalog>',
    fileExtension: "json",
    reverseSlug: "json-to-xml",
    faq: [sharedPrivacy, { question: "Are XML attributes included?", answer: "Yes. Attributes are preserved with an @ prefix so they remain distinct from child elements." }],
  },
  {
    slug: "json-to-html-table",
    name: "JSON to HTML Table",
    eyebrow: "Frontend markup",
    category: "Frontend",
    description: "Generate semantic HTML table markup from JSON records.",
    seoDescription:
      "Convert JSON arrays to an accessible HTML table with escaped content, table headers and clean frontend-ready markup.",
    keywords: ["json to html table", "generate html table", "json html converter"],
    inputLabel: "JSON records",
    outputLabel: "HTML table",
    action: "Generate HTML",
    sample: '[{"Product":"Starter","Price":"$9","Available":true},{"Product":"Pro","Price":"$29","Available":false}]',
    fileExtension: "html",
    faq: [sharedPrivacy, { question: "Is the generated HTML safe to paste?", answer: "Cell content is HTML-escaped. You should still apply your own styling and content-security practices in the final application." }],
  },
  {
    slug: "json-to-markdown-table",
    name: "JSON to Markdown Table",
    eyebrow: "Docs & READMEs",
    category: "Frontend",
    description: "Turn JSON records into a clean Markdown table for documentation.",
    seoDescription:
      "Convert JSON arrays to Markdown tables for GitHub, documentation, changelogs and technical notes.",
    keywords: ["json to markdown table", "json markdown converter", "markdown table generator"],
    inputLabel: "JSON records",
    outputLabel: "Markdown table",
    action: "Generate Markdown",
    sample: '[{"Feature":"Local processing","Status":"Ready"},{"Feature":"Batch tools","Status":"Ready"}]',
    fileExtension: "md",
    faq: [sharedPrivacy, { question: "How are nested values displayed?", answer: "Objects and arrays are compacted into JSON strings, then pipes and line breaks are escaped for Markdown tables." }],
  },
  {
    slug: "url-encoder-decoder",
    name: "URL Encoder / Decoder",
    eyebrow: "Safe URLs",
    category: "Encoding",
    description: "Encode or decode URL components without damaging Unicode text.",
    seoDescription:
      "Encode and decode URL components online, including Unicode, spaces, query values and reserved characters.",
    keywords: ["url encoder", "url decoder", "percent encoding"],
    inputLabel: "Text or encoded URL component",
    outputLabel: "Converted value",
    action: "Convert URL text",
    sample: 'campaign=summer launch&city=上海',
    fileExtension: "txt",
    directions: ["Encode", "Decode"],
    faq: [sharedPrivacy, { question: "Does this encode an entire URL?", answer: "It uses URL-component encoding, which is ideal for individual path or query values. Keep protocol and hostname separators outside the input." }],
  },
  {
    slug: "base64-encoder-decoder",
    seoTitle: "Base64 Encoder & Decoder — UTF-8 Text Online",
    contentUpdated: "2026-12-11",
    name: "Base64 Encoder / Decoder",
    eyebrow: "Unicode-safe",
    category: "Encoding",
    description: "Encode UTF-8 text to Base64 or decode Base64 back to text.",
    seoDescription: "Encode UTF-8 text to Base64 or decode Base64 to text online. Supports Chinese characters and emoji, with copy and download controls and no text uploads.",
    keywords: ["base64 encoder decoder", "decode base64 to text", "encode text to base64", "utf8 base64 converter"],
    inputLabel: "Plain text or Base64",
    outputLabel: "Converted text",
    action: "Convert Base64",
    sample: 'Frontend tools should handle 中文 and emoji 🚀',
    fileExtension: "txt",
    directions: ["Encode", "Decode"],
    faq: [
      { question: "Is Base64 encoding encryption?", answer: "No. Anyone with the encoded value can decode it. Use Base64 to represent bytes as text, not to protect passwords, tokens or other secrets." },
      { question: "Can I decode an image or PDF with this tool?", answer: "This tool returns text, not binary files. Image or PDF bytes may produce unreadable text; use a binary-file decoder for those payloads." },
      { question: "Can I decode a JWT or Base64URL token here?", answer: "This tool is intended for standard Base64 text. JWT segments use Base64URL and a token has multiple dot-separated parts. Use the JWT Decoder to inspect its header and payload; decoding does not verify a signature." },
sharedPrivacy, { question: "Does this support Unicode?", answer: "Yes. XXF converts through UTF-8 bytes, so Chinese text, emoji and other Unicode characters round-trip correctly." }],
  },
  {
    slug: "html-entities",
    name: "HTML Entity Encoder / Decoder",
    eyebrow: "Escape markup",
    category: "Encoding",
    description: "Encode unsafe HTML characters or decode entities into readable text.",
    seoDescription:
      "Encode and decode HTML entities online for ampersands, quotes, angle brackets and Unicode numeric entities.",
    keywords: ["html entity encoder", "html entity decoder", "escape html"],
    inputLabel: "HTML or encoded text",
    outputLabel: "Converted text",
    action: "Convert entities",
    sample: '<button aria-label="Save & close">Done</button>',
    fileExtension: "txt",
    directions: ["Encode", "Decode"],
    faq: [sharedPrivacy, { question: "Which characters are encoded?", answer: "The encoder protects ampersands, angle brackets, double quotes and single quotes—the characters most commonly unsafe in HTML text." }],
  },
  {
    slug: "jwt-decoder",
    name: "JWT Decoder",
    eyebrow: "Inspect tokens",
    category: "Frontend",
    description: "Decode JWT headers and payloads locally without verification or transmission.",
    seoDescription:
      "Decode JWT header and payload data online in your browser. No token upload, storage or network request.",
    keywords: ["jwt decoder", "decode jwt token", "jwt inspector"],
    inputLabel: "JWT token",
    outputLabel: "Decoded JWT",
    action: "Decode token",
    sample: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkYSIsImlhdCI6MTUxNjIzOTAyMn0.signature',
    fileExtension: "json",
    faq: [sharedPrivacy, { question: "Does decoding verify the JWT signature?", answer: "No. Decoding only displays Base64URL data. Always verify the signature and claims with a trusted server-side library before granting access." }],
  },
  {
    slug: "unix-timestamp-converter",
    name: "Unix Timestamp Converter",
    eyebrow: "Time debugging",
    category: "Frontend",
    description: "Convert Unix seconds or milliseconds into ISO and local dates.",
    seoDescription:
      "Convert Unix timestamps to ISO, UTC and local dates, or turn date strings into seconds and milliseconds.",
    keywords: ["unix timestamp converter", "epoch converter", "timestamp to date"],
    inputLabel: "Timestamp or date",
    outputLabel: "Converted time",
    action: "Convert timestamp",
    sample: "1767225600",
    fileExtension: "txt",
    faq: [sharedPrivacy, { question: "Are seconds and milliseconds both supported?", answer: "Yes. Numeric values are detected by length, and the report includes both Unix seconds and milliseconds." }],
  },
  {
    slug: "color-converter",
    name: "HEX / RGB / HSL Converter",
    eyebrow: "CSS colors",
    category: "Frontend",
    description: "Convert CSS colors between HEX, RGB and HSL representations.",
    seoDescription:
      "Convert HEX, RGB and HSL CSS colors online with normalized values and an instant visual preview.",
    keywords: ["hex to rgb", "rgb to hsl", "css color converter"],
    inputLabel: "HEX, RGB or HSL color",
    outputLabel: "Color values",
    action: "Convert color",
    sample: "#6c5ce7",
    fileExtension: "txt",
    faq: [sharedPrivacy, { question: "Which CSS color formats are accepted?", answer: "Use 3- or 6-digit HEX, rgb(r, g, b), or hsl(h, s%, l%). Alpha channels are intentionally excluded for predictable conversion." }],
  },
  {
    slug: "uuid-generator",
    name: "UUID Generator",
    eyebrow: "Random identifiers",
    category: "Frontend",
    description: "Generate cryptographically strong UUID v4 identifiers in bulk.",
    seoDescription:
      "Generate one or many UUID v4 identifiers online using the browser cryptography API. Copy or download instantly.",
    keywords: ["uuid generator", "guid generator", "uuid v4 online"],
    inputLabel: "How many? (1–100)",
    outputLabel: "UUID v4 values",
    action: "Generate UUIDs",
    sample: "5",
    fileExtension: "txt",
    faq: [sharedPrivacy, { question: "How random are these UUIDs?", answer: "They are generated with the browser crypto.randomUUID API, which uses a cryptographically secure random source." }],
  },
  {
    slug: "sha256-hash",
    name: "SHA-256 Hash Generator",
    eyebrow: "Digest text",
    category: "Frontend",
    description: "Create a lowercase SHA-256 digest from UTF-8 text.",
    seoDescription:
      "Generate SHA-256 hashes from text online with the native Web Crypto API and no server transmission.",
    keywords: ["sha256 generator", "sha 256 hash online", "text hash tool"],
    inputLabel: "Text to hash",
    outputLabel: "SHA-256 digest",
    action: "Generate hash",
    sample: "ship reliable frontend tools",
    fileExtension: "txt",
    faq: [sharedPrivacy, { question: "Can SHA-256 hashes be reversed?", answer: "No. SHA-256 is a one-way digest. It is not encryption, and it should not be used alone for password storage." }],
  },
  {
    slug: "image-compressor",
    seoTitle: "Image Compressor — Reduce JPG, PNG & WebP Size Online",
    contentUpdated: "2026-12-11",
    name: "Image Compressor",
    eyebrow: "Shrink image files",
    category: "Image",
    description: "Compress PNG, JPEG and WebP images in batches without uploading them.",
    seoDescription: "Compress up to 20 JPG, PNG or WebP images online without uploading them. Adjust quality and dimensions, compare file sizes, and download individually or as a ZIP.",
    keywords: ["image compressor online", "reduce jpg file size", "compress png images", "batch webp compressor"],
    inputLabel: "Images",
    outputLabel: "Compressed images",
    action: "Compress images",
    sample: "",
    fileExtension: "zip",
    usesInput: false,
    faq: [
      { question: "Can I compress an image to an exact size such as 100 KB?", answer: "There is no exact target-size control. Adjust quality, output format and dimensions, then compare the reported file size. Repeat until the result meets your limit and still looks acceptable." },
      { question: "Why is my compressed PNG still large?", answer: "Photographic detail can remain large in PNG. Try WebP or JPEG when transparency and exact pixel values are not required, or reduce the image dimensions. The best choice depends on the image and its destination." },

      sharedPrivacy,
      {
        question: "Which image formats are supported?",
        answer: "XXF compresses PNG, JPEG and WebP images and can keep the original type or export WebP, JPEG or PNG.",
      },
      {
        question: "Can I compress several images at once?",
        answer: "Yes. Add up to 20 images, compare their savings and download every finished result together as a ZIP file.",
      },
    ],
  },
  {
    slug: "photo-collage-maker",
    seoTitle: "Free Photo Collage Maker — Combine Photos Online",
    contentUpdated: "2026-12-11",
    name: "Photo Collage Maker",
    eyebrow: "Compose images",
    category: "Image",
    description: "Arrange up to 16 photos, annotate the canvas and export a polished collage locally.",
    seoDescription: "Combine up to 16 photos into one JPG or PNG online. Choose photo grids, adjust crops and spacing, add text or watermarks, and export without uploading photos.",
    keywords: ["photo collage maker", "combine photos online", "photo grid maker", "merge photos into one image"],
    inputLabel: "Photos",
    outputLabel: "Collage preview",
    action: "Create collage",
    sample: "",
    fileExtension: "png",
    usesInput: false,
    faq: [
      { question: "Can I combine two photos side by side?", answer: "Yes. Select two photos and choose a columns layout for a side-by-side comparison, or rows to stack them vertically. Adjust each crop before exporting." },
      { question: "Can I make a photo collage without a watermark?", answer: "Yes. Leave the optional watermark disabled to export without a watermark. You can enable it and enter your own text when you want a visible label." },
      { question: "Should I download my collage as JPG or PNG?", answer: "JPG is usually a practical choice for photos and smaller files. PNG preserves sharp text and graphics without JPEG compression. Compare the exported image at its intended display size." },

      sharedPrivacy,
      {
        question: "How many photos can I add?",
        answer: "You can combine up to 16 photos using balanced grids, featured layouts or a custom row-and-column layout.",
      },
      {
        question: "Which image formats can I export?",
        answer: "Export a high-quality JPG, a smaller standard JPG or a lossless PNG. Supported browsers can also copy the rendered image directly to the clipboard.",
      },
    ],
  },
  {
    slug: "m3u8-player",
    seoTitle: "M3U8 Player Online — Test HLS Streams in Your Browser",
    contentUpdated: "2026-12-11",
    name: "M3U8 Video Player",
    eyebrow: "Play HLS streams",
    category: "Video",
    description: "Play public M3U8 / HLS video streams with a clean browser-based player.",
    seoDescription: "Play a public M3U8 URL online and test HLS playback in your browser. Supports native Safari HLS and compatible MSE browsers; the stream host must allow CORS.",
    keywords: ["m3u8 player online", "hls player online", "test m3u8 stream", "play m3u8 url"],
    inputLabel: "M3U8 stream URL",
    outputLabel: "Video player",
    action: "Load stream",
    sample: "",
    fileExtension: "m3u8",
    kind: "m3u8-player",
    faq: [
      { question: "Can this player open a local M3U8 file?", answer: "This player expects a public HTTP or HTTPS playlist URL. Host the playlist and all referenced segments together, then paste that URL. It does not upload a local playlist or its media files." },
      { question: "Why does M3U8 work in VLC but fail in a browser?", answer: "Browser playback is subject to CORS, HTTPS mixed-content rules and browser codec support. A desktop player may use different networking and decoders. Check the playlist, segments and any encryption-key requests individually." },
      { question: "Can I turn an MP4 into an M3U8 stream first?", answer: "Yes. Use Video to M3U8 to generate a playlist and TS segments from a local video, then host the complete output before testing its playlist URL here." },

      {
        question: "Does XXF upload or store the stream?",
        answer: "No. The player requests the playlist and media directly from the stream host in your browser. That host receives the playback requests, and its own access logs and privacy terms apply.",
      },
      {
        question: "Why does a stream fail to play?",
        answer: "The stream must be publicly reachable and allow browser playback with CORS headers. DRM-protected, private or region-locked streams may not work.",
      },
      {
        question: "Which browsers support M3U8 playback?",
        answer: "Safari can use native HLS playback. Chrome, Edge and Firefox use the browser's Media Source Extensions through the HLS playback engine.",
      },
    ],
  },
  {
    slug: "video-to-m3u8",
    seoTitle: "MP4 to M3U8 Converter — Free Online HLS Tool",
    contentUpdated: "2026-12-11",
    name: "Video to M3U8",
    eyebrow: "Create HLS packages",
    category: "Video",
    description: "Convert local video files into a downloadable M3U8 playlist and HLS segments.",
    seoDescription: "Convert MP4 and other local videos to M3U8 HLS online. Download a ZIP with the playlist and TS segments. Browser processing, no video upload; under 500 MB.",
    keywords: ["mp4 to m3u8 converter", "video to m3u8", "convert mp4 to hls", "online hls converter"],
    inputLabel: "Video file",
    outputLabel: "M3U8 HLS package",
    action: "Convert to M3U8",
    sample: "",
    fileExtension: "zip",
    usesInput: false,
    kind: "video-to-m3u8",
    faq: [
      { question: "Can I convert MP4 to M3U8 without uploading the video?", answer: "Yes. Choose a local MP4 smaller than 500 MB, select a segment duration and start conversion. FFmpeg runs in your browser and the result downloads as a ZIP. Keep the tab open until it finishes." },
      { question: "Is converting to M3U8 the same as renaming an MP4 file?", answer: "No. An M3U8 file is a text playlist. Conversion creates that playlist plus MPEG-TS media segments; changing the filename does not create an HLS stream." },
      { question: "How do I play the converted M3U8?", answer: "Extract the ZIP and host the playlist and every TS segment in the same directory over HTTPS. Paste the hosted playlist URL into the M3U8 Video Player. For playback from another origin, the media server must allow CORS." },
      { question: "Does this create multiple video quality levels?", answer: "No. The converter creates one H.264/AAC rendition, not an adaptive bitrate ladder. For long videos or multiple resolutions, use a native FFmpeg workflow." },

      sharedPrivacy,
      {
        question: "What does the downloaded HLS package contain?",
        answer: "The ZIP contains an M3U8 playlist and MPEG-TS video segments that can be served together from a web server or CDN.",
      },
      {
        question: "Does the video leave my device?",
        answer: "No. FFmpeg runs in a browser worker through WebAssembly. The selected video is processed locally and is never uploaded to XXF.",
      },
    ],
  },
  {
    slug: "css-formatter-minifier",
    name: "CSS Formatter / Minifier",
    eyebrow: "Clean stylesheets",
    category: "Frontend",
    description: "Format compact CSS for reading or minify CSS for delivery.",
    seoDescription:
      "Format or minify CSS online for readable debugging and smaller production stylesheets. Local browser processing only.",
    keywords: ["css formatter", "css minifier", "beautify css online"],
    inputLabel: "CSS",
    outputLabel: "Converted CSS",
    action: "Convert CSS",
    sample: '.card{display:grid;gap:1rem;padding:2rem;background:#fff}.card:hover{transform:translateY(-2px)}',
    fileExtension: "css",
    directions: ["Format", "Minify"],
    faq: [sharedPrivacy, { question: "Will the minifier change how my CSS behaves?", answer: "It removes comments and unnecessary whitespace conservatively. Always test complex generated CSS or data URLs before production deployment." }],
  },
];

export const categories: ToolCategory[] = ["JSON", "Data", "Frontend", "Encoding", "Image", "Video"];

export const toolMap = new Map(tools.map((tool) => [tool.slug, tool]));

export function getRelatedTools(tool: ToolDefinition, count = 4) {
  const sameCategory = tools.filter(
    (candidate) => candidate.category === tool.category && candidate.slug !== tool.slug,
  );
  const others = tools.filter(
    (candidate) => candidate.category !== tool.category && candidate.slug !== tool.slug,
  );
  return [...sameCategory, ...others].slice(0, count);
}
