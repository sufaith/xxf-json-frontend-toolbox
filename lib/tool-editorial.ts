import { exportEditorial, tsEditorial } from "./hls-export-content.ts";
import { utilityEditorial } from "./utility-content.ts";
import { converterEditorial } from "./converter-content.ts";
import { resetEditorial } from "./codex-reset-content.ts";
import { extraJsonEditorial } from "./extra-json-content.ts";
import { practicalEditorial } from "./practical-tools-content.ts";
import { textAnalysisEditorial } from "./text-analysis-content.ts";

export type ToolEditorial = {
  overview: string[];
  sections?: Array<{ id?: string; heading: string; paragraphs: string[]; toolSlugs: string[]; codeBlocks?: Array<{ label: string; code: string }> }>;
  references?: Array<{ title: string; publisher: string; url: string }>;
  steps: string[];
  useCases: string[];
  notes: string[];
  guideSlugs: string[];
};

import { imageEditorial } from "./image-editorial.ts";
import { pdfAndFormatEditorial } from "./pdf-and-format-editorial.ts";
import { pdfExtraEditorial } from "./pdf-extra-editorial.ts";
import { audioEditorial } from "./audio-editorial.ts";
import { clipEditorial } from "./clip-editorial.ts";
import { videoEditorial } from "./video-editorial.ts";

export const toolEditorial: Record<string, ToolEditorial> = {
  ...pdfExtraEditorial,
  ...pdfAndFormatEditorial,
  ...imageEditorial,
  ...audioEditorial,
  ...clipEditorial,
  ...videoEditorial,
  "m3u8-to-mp4": exportEditorial,
  "ts-to-mp4": tsEditorial,
  "codex-reset-tracker": resetEditorial,
  ...textAnalysisEditorial,
  ...converterEditorial,
  ...utilityEditorial,
  ...practicalEditorial,
  ...extraJsonEditorial,
  "qr-code-decoder": {
    sections: [
      {
            "id": "decode-qr-image",
            "heading": "Decode a QR code from an image or screenshot",
            "paragraphs": [
                  "Save the original picture or take a screenshot, then choose, drop or paste it into the image panel. Keep the complete code and the blank border around it. A screenshot on the same device works without a camera or a second phone.",
                  "Use the included sample to try the workflow: its decoded text is https://xxf.app/. Results stay as text for review; the decoder does not open links or verify who owns a destination."
            ],
            "toolSlugs": [
                  "url-parser"
            ]
      },
      {
        id: "extract-url-from-qr-code",
        heading: "Extract a URL or coordinates from a QR code",
        paragraphs: [
          "Choose the link sample and compare the full text with the Host and Path fields. A short link reveals the shortener’s host. Its destination remains unknown until someone follows it.",
          "Choose Location sample to read a geo URI. Copy coordinates gives you latitude first and longitude second. Keep the full decoded text if the original includes altitude.",
        ],
        toolSlugs: [],
        codeBlocks: [{ label: "Location sample · copied coordinates", code: "31.2304, 121.4737" }],
      },
      {
            "id": "decode-wifi-qr",
            "heading": "Decode a Wi-Fi QR code from a saved image",
            "paragraphs": [
                  "A Wi-Fi QR code can contain a network name and password as readable configuration text. Decode its image to inspect the payload locally. In the example below, T is the authentication type, S is the network name and P is the password.",
                  "This reads information already stored in the QR code. It does not decrypt a protected network, recover an absent password or connect your device. Treat the result as sensitive when sharing screenshots or copied text."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Synthetic Wi-Fi payload · example network only",
                        "code": "WIFI:T:WPA;S:Example;P:pass123;;"
                  }
            ]
      },
      {
            "id": "fix-qr-decoding",
            "heading": "Fix a QR image that will not decode",
            "paragraphs": [
                  "Try a sharper original instead of a compressed thumbnail. Crop unrelated content while retaining the quiet border, and use an image containing one complete QR code. Cropping cannot repair missing or blurred modules.",
                  "Choose PNG, JPEG, WebP, GIF or BMP under 20 MB and at most 40 million pixels. Animated files use the initial frame. This tool returns one QR code; it does not read other barcode formats. Inspect the hostname before using a recovered link."
            ],
            "toolSlugs": [
                  "url-parser"
            ]
      }
],
    references: [
      {
            "title": "Wi-Fi network configuration in QR codes",
            "publisher": "ZXing",
            "url": "https://github.com/zxing/zxing/wiki/Barcode-Contents#wi-fi-network-config-android-ios-11"
      }
],
    overview: [
      "A QR code can hold a URL, plain text, Wi-Fi configuration or another short payload. Decode a saved image to inspect that content before using it in another application.",
      "XXF reads the image locally in your browser and shows the decoded payload as text. Choose a file, drop a screenshot or paste a copied image; no account or camera permission is required.",
    ],
    steps: ["Choose, drop or paste an image containing one complete QR code", "Review the decoded text and compare it with the expected content", "Copy the result or download it as a text file; use Clear before decoding another image"],
    useCases: ["Inspect a QR code from a screenshot without a second device", "Recover a URL or Wi-Fi configuration from a saved image", "Check a QR code before adding it to a document or print layout"],
    notes: ["A decoded payload is not proof that a URL or its destination is trustworthy; links are never opened automatically", "Crop around one QR code while keeping its quiet border visible; blurred, damaged or very small codes may fail", "Files are limited to 20 MB and 40 million pixels; large images are scanned at up to 4096 pixels on the longest side", "The tool returns one QR code and reads the initial frame of animated images; other barcode formats are not supported"],
    guideSlugs: ["read-qr-code-from-screenshot", "frontend-encoding-cheat-sheet"],
  },
  "url-parser": {
    sections: [
      {
            "id": "parse-url-components",
            "heading": "Parse a URL into host, path, query and fragment",
            "paragraphs": [
                  "Paste a complete address, including its http:// or https:// scheme. The details panel separates protocol, origin, host, path and hash, while the query table shows each decoded key and value. The example below keeps both tag entries instead of choosing one.",
                  "The parser runs in this browser without installing software or requesting the destination. It analyzes an address, not a raw HTTP request or response. Use Redirect Checker when you need to observe HTTP status codes and the final address."
            ],
            "toolSlugs": [
                  "redirect-checker"
            ],
            "codeBlocks": [
                  {
                        "label": "Input URL",
                        "code": "https://example.com/search?q=red+shoes&tag=a&tag=b#results"
                  },
                  {
                        "label": "Expected components and query entries",
                        "code": "{\n  \"Protocol\": \"https:\",\n  \"Origin\": \"https://example.com\",\n  \"Host\": \"example.com\",\n  \"Path\": \"/search\",\n  \"Hash\": \"#results\",\n  \"query\": [\n    [\n      \"q\",\n      \"red shoes\"\n    ],\n    [\n      \"tag\",\n      \"a\"\n    ],\n    [\n      \"tag\",\n      \"b\"\n    ]\n  ]\n}"
                  }
            ]
      },
      {
            "id": "inspect-query-encoding",
            "heading": "Inspect repeated query keys, plus signs and empty values",
            "paragraphs": [
                  "Query values use form-style decoding: + represents a space, while %2B represents a literal plus. An encoded %26 stays inside one value; an unencoded & separates parameters. Repeated keys remain separate rows in their original order.",
                  "In the example, q becomes C++ guide and both flag and empty have empty values. This table does not distinguish a key without an equals sign from one followed by an empty value. A fragment starts with # and is separate from the query string."
            ],
            "toolSlugs": [
                  "url-encoder-decoder"
            ],
            "codeBlocks": [
                  {
                        "label": "Input URL",
                        "code": "https://example.com/?q=C%2B%2B+guide&flag&empty="
                  },
                  {
                        "label": "Expected query entries",
                        "code": "[\n  [\n    \"q\",\n    \"C++ guide\"\n  ],\n  [\n    \"flag\",\n    \"\"\n  ],\n  [\n    \"empty\",\n    \"\"\n  ]\n]"
                  }
            ]
      },
      {
            "id": "expand-nested-url",
            "heading": "Expand an encoded URL inside a query parameter",
            "paragraphs": [
                  "Some links put another address in a next, return or redirect parameter. The outer query decoding reveals that address as a value. Click an expandable parameter key to inspect the nested query without repeatedly decoding the complete outer URL.",
                  "In this example, expand next to inspect ref=demo and mode=preview. Expansion stops after three nested levels. Neither parsing nor expansion establishes that a destination is safe or that an application will accept it."
            ],
            "toolSlugs": [
                  "url-encoder-decoder"
            ],
            "codeBlocks": [
                  {
                        "label": "Input URL",
                        "code": "https://example.com/?next=https%3A%2F%2Fexample.org%2Fdone%3Fref%3Ddemo%26mode%3Dpreview"
                  },
                  {
                        "label": "Decoded next value",
                        "code": "https://example.org/done?ref=demo&mode=preview"
                  }
            ]
      }
],
    references: [
      {
            "title": "URLSearchParams",
            "publisher": "MDN Web Docs",
            "url": "https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams"
      }
],
    overview: [
      "A URL can contain several independent pieces of state: the scheme, host, port, path, fragment and a query string with repeated or encoded values. Reading the whole address as one line makes tracking links and callback URLs unnecessarily hard to debug.",
      "This parser separates those components and lets you inspect query parameters individually. When a parameter contains another encoded URL, expand it to follow the nested value without repeatedly decoding the entire address.",
    ],
    steps: [
      "Paste a complete absolute URL, including its http or https scheme",
      "Review the origin, path, fragment and decoded query-parameter table",
      "Expand nested URL values and copy only the component needed for testing",
    ],
    useCases: ["Audit analytics and campaign parameters before publishing a link", "Debug OAuth callback, return-to and deep-link URLs", "Compare nested redirect targets without changing the original address"],
    notes: ["Parsing describes the URL; it does not request the destination or prove that the address is safe", "Repeated query keys can be meaningful, so review every occurrence before rewriting a link"],
    guideSlugs: ["frontend-encoding-cheat-sheet"],
  },
  "redirect-checker": {
    sections: [
      {
        id: "http-to-https",
        heading: "Test HTTP to HTTPS in one hop",
        paragraphs: [
          "Select Load HTTP to HTTPS example, then Check redirects. The first request uses HTTP and www. The 301 changes both the scheme and the host, preserving the path and ref=demo. The second response is 200.",
          "If your trace stops at an intermediate HTTPS host, compare its path with the intended destination. A second redirect may simply add a trailing slash. Link directly to the final page where possible.",
        ],
        codeBlocks: [{ label: "XXF default profile · December 30, 2026", code: "301  http://www.xxf.app/tools/url-parser/?ref=demo\n200  https://xxf.app/tools/url-parser/?ref=demo" }],
        toolSlugs: ["url-parser"],
      },
      {
            "id": "check-301",
            "heading": "Check a 301 redirect and the final URL",
            "paragraphs": [
                  "Select Load 301 example and then Check redirects. The starting address uses www. The expected address keeps the same path and ref=demo query on the shorter hostname.",
                  "Try removing ?ref=demo from the expected address and run the check again. The same 301 and 200 can now produce a query mismatch. This isolates a common migration problem where visitors reach a working page but lose a campaign tag."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "XXF default profile · observed December 16, 2026",
                        "code": "301  https://www.xxf.app/tools/url-parser/?ref=demo\n200  https://xxf.app/tools/url-parser/?ref=demo"
                  }
            ]
      },
      {
        id: "trace-lost-parameters",
        heading: "Which redirect dropped my campaign tag?",
        paragraphs: [
          "A landing page can return 200 even after a rewrite removes a tracking tag. Test the original URL with a public sample value. Read What changed at each hop from the top down.",
          "In this example the 301 keeps the tag. The 302 drops utm_source, so inspect the rule serving /sale before changing the first redirect.",
        ],
        toolSlugs: [],
        codeBlocks: [{ label: "Illustrative redirect chain", code: "301  https://example.com/old?utm_source=demo\n302  https://example.com/sale?utm_source=demo\n200  https://example.com/store" }],
      },
      {
            "id": "check-redirect-chain",
            "heading": "Trace redirect chains, temporary redirects and loops",
            "paragraphs": [
                  "Read every hop instead of looking only at the final destination. Repeated URLs can indicate a loop; an unnecessary intermediate hostname or old path can add a hop. Confirm the intended routing before removing a redirect.",
                  "301 and 308 indicate permanent redirects, while 302 and 307 indicate temporary redirects. This checker follows HTTP requests with GET, so its results cannot confirm how a server handles a redirected POST request. JavaScript navigation and HTML meta refresh require a browser check."
            ],
            "toolSlugs": []
      },
      {
            id: "301-checker-media",
            heading: "Use the 301 checker for a moved M3U8 playlist",
            paragraphs: [
              "Enter the public www sample below and use the second address as the expected final URL. A direct migration should give one 301 and a final 200. If the path differs, check whether a catch-all rule sent the playlist to a home page.",
              "Then load the destination in the HLS player. A status check cannot tell you whether the body contains a playlist or whether segment requests work in a browser. Use only public test URLs without secrets."
            ],
            codeBlocks: [{ label: "Public sample · starting and expected URLs", code: "https://www.xxf.app/samples/hls/playlist.m3u8\nhttps://xxf.app/samples/hls/playlist.m3u8" }],
            toolSlugs: ["m3u8-player"]
      },
      {
            "id": "compare-redirect-clients",
            "heading": "Compare desktop and mobile redirect chains",
            "paragraphs": [
                  "Repeat the same public URL with the available desktop and mobile user-agent profiles. Different chains can reveal routing based on the user agent. This is not a complete simulation of a phone, crawler or network location.",
                  "Cookies, login state, location and browser-side code can change the result. Use public URLs without credentials or access tokens; private and local-network targets are blocked. To inspect parameters without requesting a destination, use the local URL Parser."
            ],
            "toolSlugs": [
                  "url-parser"
            ]
      }
],
    references: [
      {
            "title": "301 Moved Permanently",
            "publisher": "MDN Web Docs",
            "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/301"
      }
],
    overview: [
      "Redirect problems often hide behind a final page that appears normal. A chain may include temporary redirects, an unnecessary www hop, a mobile-only destination or a loop that search crawlers and browsers handle differently.",
      "The checker requests the address through XXF's restricted redirect endpoint and records each HTTP hop. The desktop and mobile user-agent choices help expose routing rules that depend on the requesting browser.",
    ],
    steps: ["Enter a public HTTP or HTTPS URL and optionally the expected final URL", "Choose a user-agent profile and run Check redirects", "Compare the first status, redirect count and destination, then copy the chain for review"],
    useCases: ["Confirm an HTTP-to-HTTPS or www-to-apex migration", "Find long redirect chains that waste crawl time", "Compare desktop and mobile routing for the same landing page"],
    notes: ["Private, loopback and local-network destinations are blocked to protect the service", "A browser may still behave differently when cookies, authentication or JavaScript navigation are involved"],
    guideSlugs: ["diagnose-http-redirect-chains"],
  },
  "json-formatter": {
    sections: [
      {
        id: "make-json-pretty",
        heading: "Make JSON pretty without rounding a large ID",
        paragraphs: [
          "Select Try a large ID to enable Whitespace only. In the formatted result, check the last digit of the ID, both tag entries and the two decimal places in the price.",
          "Minify removes spacing outside strings in this mode. If another application parses the output into ordinary JavaScript numbers, it can still round the ID.",
        ],
        toolSlugs: [],
        codeBlocks: [{ label: "Whitespace only · two spaces", code: "{\n  \"id\": 9007199254740993,\n  \"tag\": \"one\",\n  \"tag\": \"two\",\n  \"price\": 1.00\n}" }],
      },
      {
            "id": "pretty-print-response",
            "heading": "Pretty-print a compact API response",
            "paragraphs": [
                  "Paste the complete JSON value and choose two or four spaces of indentation. Nested objects and arrays become easier to inspect without reordering array items. Copy or download the result after reviewing it.",
                  "Use the JSON Validator for a structure report or the JSON Minifier when you need compact output again. Sorting object keys is a separate operation, useful when comparing fixtures."
            ],
            "toolSlugs": [
                  "json-validator",
                  "json-minifier",
                  "json-key-sorter"
            ]
      }
],
    overview: [
      "Use the default view to fold nested objects in an API response. Choose Whitespace only when you need to preserve the exact spelling of numbers and strings in a bug report.",
      "XXF parses the input before formatting it, so malformed JSON produces an error instead of a misleading best-effort result. Choose two or four spaces and decide whether escaped Unicode sequences should remain encoded.",
    ],
    steps: ["Paste strict JSON or load the included representative sample", "Choose the indentation and escape-display options", "Inspect the structure, then copy or download the formatted JSON"],
    useCases: ["Read a minified API response", "Prepare a stable fixture for a test", "Locate a missing quote, comma or closing bracket"],
    notes: ["JSON does not allow comments, trailing commas, single-quoted strings or undefined", "Formatting is not schema validation and cannot confirm that field values match business rules"],
    guideSlugs: ["how-to-format-and-validate-json"],
  },
  "json-validator": {
    sections: [
      {
        id: "expected-root",
        heading: "Validate a JSON object or array",
        paragraphs: ["Select Object and then Try an array. The input is valid JSON, but the report flags a root mismatch. Choose Array to inspect its two objects. This tests only the outer container."],
        toolSlugs: ["json-to-json-schema"],
      },
      {
            "id": "fix-json-syntax",
            "heading": "Find and fix the first JSON syntax error",
            "paragraphs": [
                  "Paste the exact JSON text. Check for missing commas, unmatched braces, unescaped quotation marks, comments and single-quoted keys. The parser reports where it stopped; the cause may be just before that location.",
                  "The first example fails because the final property has a trailing comma. Remove it, then validate again. Parser wording varies by browser; XXF estimates line and column when the parser supplies a character position. It does not automatically repair the input."
            ],
            "toolSlugs": [
                  "json-formatter"
            ],
            "codeBlocks": [
                  {
                        "label": "Invalid JSON · trailing comma",
                        "code": "{\"ready\":true,}"
                  },
                  {
                        "label": "Corrected JSON",
                        "code": "{\"ready\":true}"
                  }
            ]
      },
      {
            "id": "validate-json-arrays",
            "heading": "Validate a JSON array and inspect its structure",
            "paragraphs": [
                  "A complete JSON value can be an object, array, string, number, boolean or null. This validator checks syntax rather than requiring an object at the root. Two separate objects pasted one after another are not one valid document; wrap related records in an array when appropriate.",
                  "After parsing succeeds, inspect the report for the root type, maximum depth and value counts. In this example the root array is depth zero and each element is depth one. These counts describe the parsed structure, not an API contract."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Input · valid JSON array",
                        "code": "[\"Ada\",null,2]"
                  },
                  {
                        "label": "Expected validation report",
                        "code": "✓ Valid JSON\n\nRoot type: array\nMaximum depth: 1\nObjects: 0\nArrays: 1\nStrings: 1\nNumbers: 1\nBooleans: 0\nNull values: 1"
                  }
            ]
      },
      {
            "id": "json-syntax-vs-schema",
            "heading": "Separate JSON syntax checking from schema validation",
            "paragraphs": [
                  "A green syntax report means the complete text can be parsed. It does not establish that a required field exists, a number is within range or a string has the format expected by your application. For example, {\"age\":\"twenty\"} is valid JSON even when an API requires a numeric age.",
                  "Start with syntax, then apply a reviewed schema and application rules. The JSON Schema and Zod generators can draft a contract from a representative sample; their output needs review and a runtime validator before it can check real payloads."
            ],
            "toolSlugs": [
                  "json-to-json-schema",
                  "json-to-zod"
            ]
      }
],
    references: [
      {
            "title": "JSON.parse syntax errors and examples",
            "publisher": "MDN Web Docs",
            "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/JSON_bad_parse"
      }
],
    overview: [
      "A syntactically valid JSON document must follow a small but strict grammar. This validator parses the complete input and summarizes its root type, nesting depth and primitive counts so you can distinguish syntax problems from unexpected structure.",
      "The report is useful before importing a payload into another system, but it intentionally does not assume a domain schema. A valid document can still contain missing, mistyped or out-of-range application data.",
    ],
    steps: ["Paste the exact JSON received or about to be sent", "Run validation and fix the first reported syntax location", "Review root type, depth and value counts for unexpected structure"],
    useCases: ["Check copied configuration before deployment", "Separate transport syntax errors from application validation errors", "Compare the shape of two API samples"],
    notes: ["Fix the first syntax error before interpreting later positions", "Use JSON Schema, Zod or application code when field-level constraints also matter"],
    guideSlugs: ["how-to-format-and-validate-json"],
  },
  "json-minifier": {
    sections: [
      {
            "id": "minify-json-online",
            "heading": "Minify valid JSON into compact text online",
            "paragraphs": [
                  "Paste a complete JSON value and the tool parses it before removing formatting whitespace. Compare the input and output byte counts, then copy or download the compact result. Processing stays in this browser tab.",
                  "The example removes indentation and spaces around separators while keeping the message text, repeated array values and their order. Keep the readable source for maintenance and use JSON Formatter when you need indentation again."
            ],
            "toolSlugs": [
                  "json-formatter"
            ],
            "codeBlocks": [
                  {
                        "label": "Input JSON",
                        "code": "{\n  \"message\": \"keep two  spaces\",\n  \"items\": [3, 1, 3],\n  \"ready\": true\n}"
                  },
                  {
                        "label": "Expected minified JSON",
                        "code": "{\"message\":\"keep two  spaces\",\"items\":[3,1,3],\"ready\":true}"
                  }
            ]
      },
      {
            "id": "preserve-json-string-spaces",
            "heading": "Preserve string spaces and array order when shortening JSON",
            "paragraphs": [
                  "Whitespace inside a JSON string is part of its value, so it stays in the minified result. Minification does not sort object keys, remove repeated array values or change array order. Use JSON Key Sorter when key-order normalization is the task.",
                  "This is parse-and-serialize minification, not a lossless source-text rewrite. Duplicate keys can be discarded, number spelling and escapes can be normalized, and large numbers can lose precision. Store identifiers as strings when their exact digits matter."
            ],
            "toolSlugs": [
                  "json-key-sorter"
            ],
            "codeBlocks": [
                  {
                        "label": "Input JSON",
                        "code": "{ \"code\": \"00123\", \"text\": \"a b\", \"values\": [3, 1, 3] }"
                  },
                  {
                        "label": "Expected minified JSON",
                        "code": "{\"code\":\"00123\",\"text\":\"a b\",\"values\":[3,1,3]}"
                  }
            ]
      },
      {
            "id": "fix-json-minification",
            "heading": "Fix invalid JSON and distinguish minification from Gzip",
            "paragraphs": [
                  "Comments, trailing commas, single-quoted keys and incomplete documents prevent strict JSON parsing. The workspace shows a visible error and clears the old output. Fix the first reported problem, then try the conversion again.",
                  "Minification removes formatting; Gzip and Brotli are separate compression methods for transmitted bytes. Minifying JSON also does not encrypt or redact it. Measure actual transfer sizes when deciding how to optimize a website or API response."
            ],
            "toolSlugs": [
                  "json-validator",
                  "json-formatter"
            ]
      }
],
    references: [
      {
            "title": "JSON.stringify()",
            "publisher": "MDN Web Docs",
            "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify"
      }
],
    overview: [
      "JSON minification removes indentation and insignificant whitespace after parsing the document. The compact result can be smaller for transport or storage, but duplicate keys and numbers outside JavaScript precision limits are not preserved losslessly.",
      "Because the input is parsed first, this tool also catches invalid JSON instead of compressing broken syntax. The byte counters make the whitespace savings visible before you replace an existing asset.",
    ],
    steps: ["Paste valid formatted JSON", "Minify the document and compare input and output byte counts", "Copy or download the compact result and keep the readable source under version control"],
    useCases: ["Reduce a static JSON asset", "Create a compact request example", "Remove formatting noise from a generated payload"],
    notes: ["HTTP compression usually saves more bandwidth than whitespace removal alone", "Minification does not remove repeated array items or hide sensitive values"],
    guideSlugs: ["how-to-format-and-validate-json"],
  },
  "json-key-sorter": {
    sections: [
      {
            "id": "sort-nested-json-keys",
            "heading": "Sort JSON object keys recursively for readable comparisons",
            "paragraphs": [
                  "Paste a valid JSON value containing objects. The sorter orders object properties recursively, including objects inside arrays, then writes indented JSON. Use the same indentation when comparing outputs from two fixtures or API samples.",
                  "In the example, a moves before z and nested object keys are sorted too. The two records inside list remain in their original positions. Sorting helps remove key-order noise from human-readable diffs; it does not decide whether two application payloads are equivalent."
            ],
            "toolSlugs": [
                  "json-formatter",
                  "json-minifier"
            ],
            "codeBlocks": [
                  {
                        "label": "Input JSON",
                        "code": "{\"z\":1,\"a\":{\"z\":2,\"b\":3},\"list\":[{\"z\":4,\"a\":5},{\"b\":6,\"a\":7}]}"
                  },
                  {
                        "label": "Expected sorted JSON",
                        "code": "{\n  \"a\": {\n    \"b\": 3,\n    \"z\": 2\n  },\n  \"list\": [\n    {\n      \"a\": 5,\n      \"z\": 4\n    },\n    {\n      \"a\": 7,\n      \"b\": 6\n    }\n  ],\n  \"z\": 1\n}"
                  }
            ]
      },
      {
            "id": "preserve-json-array-order",
            "heading": "Preserve array order while sorting keys inside each item",
            "paragraphs": [
                  "Array positions can represent priority, time or display order. This tool does not alphabetize strings or reorder records inside an array. It only sorts keys within objects encountered during the traversal.",
                  "A root array is accepted too. Compare array values and their positions separately after sorting. If you need records ordered by a field such as id, apply an explicit domain-specific array sort rather than relying on object key sorting."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Input JSON",
                        "code": "[{\"b\":2,\"a\":1},{\"d\":4,\"c\":3}]"
                  },
                  {
                        "label": "Expected output",
                        "code": "[\n  {\n    \"a\": 1,\n    \"b\": 2\n  },\n  {\n    \"c\": 3,\n    \"d\": 4\n  }\n]"
                  }
            ]
      },
      {
            "id": "json-sort-vs-canonicalization",
            "heading": "Understand numeric keys, locale ordering and canonical JSON",
            "paragraphs": [
                  "The sorter uses locale-aware comparison, while JavaScript serialization emits integer-like property names in numeric order. As the example shows, 2 appears before 10. Non-ASCII and punctuation ordering can also depend on locale rules.",
                  "This is not an RFC 8785 canonicalizer for cryptographic signatures. JSON parsing can round large numbers or retain only the last occurrence of a duplicate key. Use the exact canonicalization and number-handling rules required by the system you are integrating with."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Input JSON",
                        "code": "{\"10\":\"ten\",\"2\":\"two\",\"b\":1,\"a\":2}"
                  },
                  {
                        "label": "Expected output",
                        "code": "{\n  \"2\": \"two\",\n  \"10\": \"ten\",\n  \"a\": 2,\n  \"b\": 1\n}"
                  }
            ]
      }
],
    references: [
      {
            "title": "JSON Canonicalization Scheme",
            "publisher": "RFC Editor \u00b7 RFC 8785",
            "url": "https://www.rfc-editor.org/rfc/rfc8785"
      }
],
    overview: [
      "Sorting object keys reduces property-order noise when comparing JSON fixtures in the same environment. XXF sorts keys recursively while preserving the order of array items, where position often carries meaning.",
      "The result is best used for fixtures, snapshots and human review. Applications should not rely on object-property order as a business rule, even though modern runtimes preserve a defined enumeration order in many cases.",
    ],
    steps: ["Paste a valid JSON value containing one or more objects", "Sort keys and choose the preferred indentation", "Compare the output before replacing a fixture or snapshot"],
    useCases: ["Stabilize test snapshots", "Reduce noisy configuration diffs", "Compare API objects produced by different systems"],
    notes: ["Arrays keep their original order", "Locale-aware alphabetical order may differ from a bytewise canonicalization specification"],
    guideSlugs: ["how-to-format-and-validate-json"],
  },
  "json-to-typescript": {
    sections: [
      {
            "id": "generate-typescript-interface",
            "heading": "Generate TypeScript interfaces from a JSON object",
            "paragraphs": [
                  "Paste valid JSON from a representative API response. The generator emits a Root interface for an object and additional interfaces for nested objects. Arrays contain the types observed in the sample; primitive JSON roots use a type alias instead.",
                  "The example includes a nested user, a string array, a null field and an empty array. Review the names and compile the declarations in your project before using them. A JSON sample describes values that were observed, not every value the API may return."
            ],
            "toolSlugs": [
                  "json-validator"
            ],
            "codeBlocks": [
                  {
                        "label": "Input JSON",
                        "code": "{\"user\":{\"id\":1,\"name\":\"Ada\"},\"tags\":[\"reader\"],\"avatar\":null,\"items\":[]}"
                  },
                  {
                        "label": "Expected TypeScript declarations",
                        "code": "export interface Root {\n  user: User;\n  tags: string[];\n  avatar: null;\n  items: unknown[];\n}\n\nexport interface User {\n  id: number;\n  name: string;\n}"
                  }
            ]
      },
      {
            "id": "review-null-and-array-types",
            "heading": "Review null, empty arrays and optional fields",
            "paragraphs": [
                  "A field containing null is inferred as null, and an empty array becomes unknown[]. Supply meaningful array members and compare multiple real responses before deciding on element types, optional properties and nullable unions.",
                  "For example, the generated avatar: null declaration may need a reviewed domain type such as string | null if the API also returns an image URL. The generator cannot discover absent properties or infer optionality from a single object. Mixed object arrays can also produce repeated interface names that need manual consolidation."
            ],
            "toolSlugs": []
      },
      {
            "id": "typescript-vs-runtime-validation",
            "heading": "Use interfaces for static types and validate runtime data separately",
            "paragraphs": [
                  "Generated interfaces help the TypeScript compiler but do not validate JSON received over the network. A server can return an unexpected string, missing property or invalid value even when the code compiles.",
                  "Use a reviewed Zod or JSON Schema contract and a runtime validator when checking external data. Fix JSON syntax first: single-quoted JavaScript object literals, comments and trailing commas are not accepted as JSON input."
            ],
            "toolSlugs": [
                  "json-to-zod",
                  "json-to-json-schema",
                  "json-validator"
            ]
      }
],
    references: [
      {
            "title": "Object Types",
            "publisher": "TypeScript Handbook",
            "url": "https://www.typescriptlang.org/docs/handbook/2/objects.html"
      }
],
    overview: [
      "A real JSON response is a useful starting point for TypeScript types because it exposes nested objects, arrays and primitive values. The generator builds readable interfaces from the supplied sample and uses unions when array members have different observed shapes.",
      "Generated declarations describe only the evidence in that sample. Fields absent from the sample cannot be discovered, and a null value does not reveal the non-null type it may hold later.",
    ],
    steps: ["Paste a representative JSON response with realistic optional and nullable cases", "Generate the interfaces and inspect nested names and unions", "Adjust domain names and optional fields before adding the types to a project"],
    useCases: ["Bootstrap types for an unfamiliar API", "Document fixture shapes during frontend integration", "Spot inconsistent values inside mixed arrays"],
    notes: ["TypeScript types disappear at runtime and do not validate network data", "Use multiple representative samples or an authoritative API schema for production contracts"],
    guideSlugs: ["json-to-typescript-workflow"],
  },
  "json-to-zod": {
    sections: [
      {
        "heading": "Turn a sample into a reviewed runtime schema",
        "paragraphs": [
          "Paste representative JSON and inspect the generated schema together with its inferred Root type. Mixed arrays use observed schema alternatives; an empty array provides no evidence about its item type.",
          "One example cannot define every valid response. Add missing optional fields, adjust integer and nullable assumptions, and run the schema against both valid and invalid fixtures in your application before relying on it."
        ],
        "toolSlugs": [
          "json-to-typescript",
          "json-to-json-schema"
        ]
      }
    ],
    overview: [
      "Zod schemas validate unknown data at runtime and can also produce TypeScript types. XXF infers nested objects, arrays, primitive values and simple unions from one JSON example, then returns a schema and its inferred Root type.",
      "Inference cannot decide business constraints such as valid email formats, numeric ranges or whether a missing property is optional. Treat the output as a reviewable foundation rather than a final security boundary.",
    ],
    steps: ["Paste a representative JSON value", "Generate the Zod schema and review every inferred branch", "Add optional, nullable, format and range rules required by the real contract"],
    useCases: ["Create a parser for an external API response", "Validate imported configuration", "Prototype form or webhook payload schemas"],
    notes: ["Empty arrays become arrays of unknown values because no item evidence exists", "A null sample becomes z.null and needs manual expansion when other values are possible"],
    guideSlugs: ["json-to-typescript-workflow"],
  },
  "json-to-json-schema": {
    sections: [
      {
            "id": "generate-json-schema",
            "heading": "Generate JSON Schema Draft 2020-12 from a JSON sample",
            "paragraphs": [
                  "Paste representative JSON data, not a schema document or JavaScript object literal. The generator emits a Draft 2020-12 schema with observed property types and nested structure. Copy or download the draft, then review it before using it as a contract.",
                  "In this example, id is inferred as a number and label as a string. Both keys are required and extra properties are disabled in the generated starting point. Those are generator choices, not universal defaults of JSON Schema."
            ],
            "toolSlugs": [
                  "json-validator"
            ],
            "codeBlocks": [
                  {
                        "label": "Input JSON",
                        "code": "{\"id\":1,\"label\":\"demo\"}"
                  },
                  {
                        "label": "Expected generated schema",
                        "code": "{\n  \"$schema\": \"https://json-schema.org/draft/2020-12/schema\",\n  \"title\": \"Root\",\n  \"type\": \"object\",\n  \"properties\": {\n    \"id\": {\n      \"type\": \"number\"\n    },\n    \"label\": {\n      \"type\": \"string\"\n    }\n  },\n  \"required\": [\n    \"id\",\n    \"label\"\n  ],\n  \"additionalProperties\": false\n}"
                  }
            ]
      },
      {
            "id": "review-required-properties",
            "heading": "Review required keys and additionalProperties before validation",
            "paragraphs": [
                  "Remove a key from required when your contract allows it to be absent, and adjust additionalProperties when unknown fields should be accepted. Review these settings at each nested object level, not only at the root.",
                  "This page generates a starting schema; it is not an interactive schema editor or a schema-validation service. Edit the downloaded draft in your preferred editor and test representative valid and invalid payloads with a validator configured for Draft 2020-12. The JSON Validator tool checks syntax, not schema compliance."
            ],
            "toolSlugs": [
                  "json-to-zod",
                  "json-validator"
            ]
      },
      {
            "id": "infer-schema-arrays",
            "heading": "Interpret mixed arrays, empty arrays and null samples",
            "paragraphs": [
                  "Different observed array item types produce anyOf alternatives. An empty array provides no evidence about its members, so its generated items schema is empty. A null sample produces type null rather than revealing other allowed values.",
                  "The example below shows only the relevant properties fragment from the generated schema. Add domain rules such as formats, numeric ranges, string patterns and allowed values from an authoritative contract; one sample cannot reveal them reliably."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Input JSON",
                        "code": "{\"values\":[1,\"one\"],\"empty\":[],\"missing\":null}"
                  },
                  {
                        "label": "Relevant generated properties fragment",
                        "code": "{\n  \"values\": {\n    \"type\": \"array\",\n    \"items\": {\n      \"anyOf\": [\n        {\n          \"type\": \"number\"\n        },\n        {\n          \"type\": \"string\"\n        }\n      ]\n    }\n  },\n  \"empty\": {\n    \"type\": \"array\",\n    \"items\": {}\n  },\n  \"missing\": {\n    \"type\": \"null\"\n  }\n}"
                  }
            ]
      }
],
    references: [
      {
            "title": "Object properties, required fields and additional properties",
            "publisher": "Understanding JSON Schema",
            "url": "https://json-schema.org/understanding-json-schema/reference/object"
      }
],
    overview: [
      "JSON Schema can document and validate data independently of a particular programming language. This generator emits Draft 2020-12 structure, required properties and array item schemas from the example you provide.",
      "Every observed object property is marked required and additional properties are disabled in the generated starting point. Review those choices against the actual producer before publishing the schema as a contract.",
    ],
    steps: ["Paste a representative JSON document", "Generate the Draft 2020-12 schema", "Review required fields, additionalProperties and anyOf branches before validation use"],
    useCases: ["Start documentation for an internal API", "Create validation fixtures for an integration", "Describe configuration files shared across languages"],
    notes: ["Formats, descriptions, numeric limits and string patterns require domain knowledge and are not inferred", "Mixed arrays generate anyOf item alternatives that may need simplification"],
    guideSlugs: ["json-to-typescript-workflow"],
  },
  "json-to-yaml": {
    sections: [
      {
        id: "properties-input",
        heading: "Starting with application.properties?",
        paragraphs: ["Lines like server.port=8080 use Java properties syntax. Open Properties to YAML to choose a nested server mapping or keep the dotted key intact."],
        toolSlugs: ["properties-to-yaml"],
      },
      {
            "id": "convert-json-to-yml",
            "heading": "Convert nested JSON objects and arrays to YAML / YML",
            "paragraphs": [
                  "Paste strict JSON with double-quoted keys and strings, then inspect the generated YAML. Objects become mappings and arrays become sequences. Copy or download the result as a YAML file; .yaml and .yml are filename extensions for the same format.",
                  "The example shows a nested sequence, a boolean, a null value and an identifier that must remain a string. Quoting the identifier in YAML helps retain its string type. Check the parsed result with the YAML implementation used by your application."
            ],
            "toolSlugs": [
                  "yaml-to-json"
            ],
            "codeBlocks": [
                  {
                        "label": "Input JSON",
                        "code": "{\"service\":\"web\",\"ports\":[80,443],\"enabled\":true,\"name\":\"00123\",\"blank\":null}"
                  },
                  {
                        "label": "Expected YAML",
                        "code": "service: web\nports:\n  - 80\n  - 443\nenabled: true\nname: '00123'\nblank: null\n"
                  }
            ]
      },
      {
            "id": "json-properties-vs-java-properties",
            "heading": "Distinguish JSON properties from Java .properties files",
            "paragraphs": [
                  "This converter accepts JSON, not Java .properties text such as server.port=8080. Convert or model that configuration as JSON first. It does not parse Java property-file escaping, continuation lines or other property-file syntax.",
                  "A dotted JSON key remains a literal key; it is not automatically expanded into nested YAML. In the example, server.port and the port inside server are different keys. Choose the shape required by your application before converting."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Input JSON · literal and nested keys",
                        "code": "{\"server.port\":8080,\"server\":{\"port\":9090}}"
                  },
                  {
                        "label": "Expected YAML",
                        "code": "server.port: 8080\nserver:\n  port: 9090\n"
                  }
            ]
      },
      {
            "id": "review-generated-yaml",
            "heading": "Review configuration types and validate the generated YAML",
            "paragraphs": [
                  "A format conversion does not create a complete Kubernetes, CI or application configuration. Supply the required fields, review identifiers and scalar values, then validate the output with the application that will consume it.",
                  "JSON has no comments to preserve, so add any authoring notes after conversion. Use YAML to JSON to compare resolved data with the original input; that round trip cannot preserve YAML comments or original formatting. Fix invalid JSON before converting rather than treating a JavaScript object literal as JSON."
            ],
            "toolSlugs": [
                  "json-validator",
                  "yaml-to-json"
            ]
      }
],
    references: [
      {
            "title": "YAML serialization options",
            "publisher": "JS-YAML documentation",
            "url": "https://github.com/nodeca/js-yaml"
      }
],
    overview: [
      "YAML is often easier for people to edit in deployment and automation files, while JSON is common at API boundaries. This converter parses the JSON first and emits readable YAML without aliases or references.",
      "Objects, arrays, numbers, booleans and null values are represented with corresponding YAML types. Review quoted strings when downstream YAML parsers use different schema rules.",
    ],
    steps: ["Paste valid JSON", "Convert and inspect indentation, arrays and quoted scalar values", "Validate the YAML with the target application before replacing configuration"],
    useCases: ["Draft deployment configuration from an API example", "Translate package data into human-edited settings", "Compare JSON and YAML representations during documentation"],
    notes: ["Comments cannot be created because JSON contains no comment information", "A round trip may change formatting even when the parsed data remains equivalent"],
    guideSlugs: ["json-vs-yaml-for-configuration"],
  },
  "yaml-to-json": {
    sections: [
      {
            "id": "convert-yaml-document",
            "heading": "Convert one YAML configuration document to JSON",
            "paragraphs": [
                  "Paste one YAML document and inspect the JSON output before copying or downloading it. Mappings become JSON objects, sequences become arrays, and scalar values follow the YAML parser’s type rules. No source text is uploaded.",
                  "Quote identifiers that must remain strings. In the example, \"00123\" keeps its leading zeros, while true and 3 become a boolean and a number. Do not assume that syntactically valid configuration satisfies the rules of the application that will consume it."
            ],
            "toolSlugs": [
                  "json-validator"
            ],
            "codeBlocks": [
                  {
                        "label": "Input YAML",
                        "code": "name: \"00123\"\nenabled: true\nretries: 3\ntags: [web, api]"
                  },
                  {
                        "label": "Expected JSON",
                        "code": "{\n  \"name\": \"00123\",\n  \"enabled\": true,\n  \"retries\": 3,\n  \"tags\": [\n    \"web\",\n    \"api\"\n  ]\n}"
                  }
            ]
      },
      {
            "id": "yaml-anchors-and-block-strings",
            "heading": "Resolve YAML aliases and preserve block-string line breaks",
            "paragraphs": [
                  "Aliases refer to values defined by anchors. JSON contains the resolved data rather than the anchor names, comments or original YAML formatting. The example produces the same retries value in defaults and worker.",
                  "A literal block scalar introduced with | keeps line breaks, which appear as escaped newline characters inside a JSON string. Keep the YAML source if comments, scalar style or anchor names are part of your authoring workflow; converting back from JSON cannot recover those details."
            ],
            "toolSlugs": [
                  "json-to-yaml"
            ],
            "codeBlocks": [
                  {
                        "label": "Input YAML · anchor and alias",
                        "code": "defaults: &defaults\n  retries: 3\nworker: *defaults"
                  },
                  {
                        "label": "Expected JSON",
                        "code": "{\n  \"defaults\": {\n    \"retries\": 3\n  },\n  \"worker\": {\n    \"retries\": 3\n  }\n}"
                  },
                  {
                        "label": "Block-string input",
                        "code": "message: |\n  first line\n  second line"
                  },
                  {
                        "label": "Expected block-string JSON",
                        "code": "{\n  \"message\": \"first line\\nsecond line\\n\"\n}"
                  }
            ]
      },
      {
            "id": "fix-yaml-conversion",
            "heading": "Fix YAML parsing errors and values JSON cannot represent",
            "paragraphs": [
                  "Check indentation, unmatched quotes and duplicate mapping keys when the parser reports an error. Paste a single document with a value; comments alone contain no data. A stream containing multiple documents separated by --- is not accepted by this converter. The visible error explains why conversion stopped and the previous result is cleared.",
                  "JSON cannot represent non-finite numbers. YAML values such as .inf, -.inf and .nan now produce an explicit error instead of becoming null. Quote those values when you intend literal strings. Cyclic aliases also cannot be serialized as ordinary JSON; use a finite JSON-compatible data structure."
            ],
            "toolSlugs": []
      }
],
    references: [
      {
            "title": "Loading a YAML document",
            "publisher": "JS-YAML documentation",
            "url": "https://github.com/nodeca/js-yaml#load-string---options-"
      }
],
    overview: [
      "Converting YAML to JSON makes the parsed structure explicit with braces, brackets and quoted property names. XXF uses a standards-based YAML parser and returns consistently indented JSON for inspection or machine use.",
      "YAML supports features that have no direct formatting equivalent in JSON, including comments, anchors and multiple scalar styles. Inspect the resolved data and scalar types; those authoring details are not preserved, and values JSON cannot represent need correction before conversion.",
    ],
    steps: ["Paste a complete YAML document", "Convert and resolve any reported syntax error", "Review inferred scalar types before using the JSON in another system"],
    useCases: ["Inspect CI or deployment configuration as explicit data", "Feed a YAML example into JSON-oriented tooling", "Check how quoted and unquoted scalar values are interpreted"],
    notes: ["Comments and original anchor names are not represented in JSON", "Always validate security-sensitive configuration with the application that will consume it"],
    guideSlugs: ["json-vs-yaml-for-configuration"],
  },
  "json-to-csv": {
    sections: [
      {
            "id": "export-json-csv",
            "heading": "Convert JSON records to CSV while keeping fields across rows",
            "paragraphs": [
                  "Paste an array of JSON objects. Each object becomes one CSV row, and headers include keys found across all records in first-seen order. A field appearing only in a later record still receives a column.",
                  "The example quotes the comma inside a note and keeps the active column from the second record. Missing and null values both produce empty cells. If the API wraps records in data or items, copy the records array rather than the entire response object."
            ],
            "toolSlugs": [
                  "csv-to-json",
                  "json-validator"
            ],
            "codeBlocks": [
                  {
                        "label": "Input JSON",
                        "code": "[{\"name\":\"Ada\",\"note\":\"a,b\"},{\"name\":\"Lin\",\"active\":true}]"
                  },
                  {
                        "label": "Expected CSV",
                        "code": "name,note,active\r\nAda,\"a,b\",\r\nLin,,true"
                  }
            ]
      },
      {
            "id": "csv-nested-and-multiline",
            "heading": "Inspect nested JSON and multiline values inside CSV cells",
            "paragraphs": [
                  "Nested objects and arrays become compact JSON text inside a cell rather than separate columns. Quotes inside that text are doubled for CSV, and a field containing a line break is quoted as a single cell.",
                  "The example keeps the identifier 00123, one nested meta object and a two-line note. Use a CSV-aware importer instead of splitting text on commas or line breaks. Flatten the records explicitly before conversion when you need a field such as meta.role in its own column."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Input JSON",
                        "code": "[{\"id\":\"00123\",\"meta\":{\"role\":\"admin\"},\"note\":\"Line 1\\nLine 2\"}]"
                  },
                  {
                        "label": "Expected CSV",
                        "code": "id,meta,note\r\n00123,\"{\"\"role\"\":\"\"admin\"\"}\",\"Line 1\nLine 2\""
                  }
            ]
      },
      {
            "id": "import-csv-excel",
            "heading": "Import CSV into Excel or Google Sheets with deliberate column types",
            "paragraphs": [
                  "Download the CSV and use your spreadsheet’s delimited-text import flow. Select text types for identifiers, leading zeros and date-like strings when their exact representation matters. CSV quoting does not force a spreadsheet to keep a value as text.",
                  "CSV does not preserve JSON types or distinguish null from an absent property. Review formula-like text from untrusted records before opening it in a spreadsheet; quoting a field is not formula neutralization. Test a representative sample before sharing the full export."
            ],
            "toolSlugs": [
                  "csv-to-json"
            ]
      }
],
    references: [
      {
            "title": "Convert JSON to CSV with unparse",
            "publisher": "Papa Parse documentation",
            "url": "https://www.papaparse.com/docs#unparse"
      }
],
    overview: [
      "CSV represents a rectangular table, while JSON can hold arbitrary trees. This converter expects an array of objects, builds a union of their keys and safely quotes values for spreadsheet-oriented export.",
      "Nested objects and arrays are serialized as compact JSON within a cell. That preserves the value for inspection but does not flatten it into additional columns.",
    ],
    steps: ["Paste an array of similarly shaped JSON objects", "Convert and verify headers, row count and quoted values", "Download the CSV and test a representative sample in the destination spreadsheet"],
    useCases: ["Share API records with non-developer teammates", "Prepare a small data extract for spreadsheet analysis", "Turn test fixtures into importable rows"],
    notes: ["Deeply nested records usually need a deliberate flattening strategy", "Treat cells beginning with spreadsheet formula characters as untrusted when sharing imported data"],
    guideSlugs: ["convert-json-and-csv-safely"],
  },
  "csv-to-json": {
    sections: [
      {
            "id": "harvest-csv-to-json",
            "heading": "Convert a Harvest CSV export to JSON",
            "paragraphs": [
                  "Export an available time report as CSV from Harvest, then open the CSV as UTF-8 text and paste its header row and data here. XXF converts the supplied CSV; it does not connect to a Harvest account or call its API. Check the export options available for your account and report.",
                  "The synthetic time-entry example below illustrates the conversion rather than promising a fixed Harvest export layout. Your actual column names become JSON property names. Hours remain strings, including decimal formatting, until your application explicitly converts them."
            ],
            "toolSlugs": [
                  "json-validator"
            ],
            "codeBlocks": [
                  {
                        "label": "Synthetic CSV · illustrative columns",
                        "code": "Project,Hours,Notes\nDemo,1.50,\"Review, edits\""
                  },
                  {
                        "label": "Expected JSON array",
                        "code": "[\n  {\n    \"Project\": \"Demo\",\n    \"Hours\": \"1.50\",\n    \"Notes\": \"Review, edits\"\n  }\n]"
                  }
            ]
      },
      {
            "id": "csv-quotes-and-line-breaks",
            "heading": "Preserve quoted commas, line breaks and leading zeros",
            "paragraphs": [
                  "CSV fields containing commas or line breaks must be quoted. A literal quote inside a quoted field is doubled. Let the parser handle those rules instead of splitting each line on commas yourself.",
                  "This example preserves the identifier 00123 as a string and a line break inside the note. Blank rows are skipped, while empty cells are retained. Check a few rows with quoted, empty and multiline cells before importing the JSON elsewhere."
            ],
            "toolSlugs": [
                  "json-formatter"
            ],
            "codeBlocks": [
                  {
                        "label": "Input CSV · one record with a multiline cell",
                        "code": "id,note\n00123,\"Line 1\nLine 2\""
                  },
                  {
                        "label": "Expected JSON array",
                        "code": "[\n  {\n    \"id\": \"00123\",\n    \"note\": \"Line 1\\nLine 2\"\n  }\n]"
                  }
            ]
      },
      {
            "id": "fix-csv-import",
            "heading": "Check CSV headers, row widths and output types",
            "paragraphs": [
                  "Use a first row of nonempty, unique headers and keep each record aligned with those columns. A title above the table, a missing quote or an extra delimiter can change the interpretation. The workspace displays parsing errors and clears the previous result so an old conversion is not mistaken for the current input.",
                  "CSV cells remain strings here, including true, dates and numeric-looking values. JSON syntax validation will not enforce the types needed by an API. Export an Excel workbook as CSV first; XLSX binary data is not accepted by this text converter."
            ],
            "toolSlugs": [
                  "json-validator",
                  "json-to-csv"
            ]
      }
],
    references: [
      {
            "title": "Exporting data",
            "publisher": "Harvest Help Center",
            "url": "https://support.getharvest.com/hc/en-us/articles/31625325401229-Exporting-data"
      }
],
    overview: [
      "CSV looks simple until fields contain commas, quotes or line breaks. XXF uses a CSV parser with header detection and quoted-field support, then returns one JSON object per data row.",
      "CSV has no universal type metadata, so imported cell values remain strings unless your application applies an explicit schema afterward. Empty rows are skipped while empty cells are preserved.",
    ],
    steps: ["Paste UTF-8 CSV with a header row", "Convert and inspect parser errors, row count and property names", "Apply application-specific number, date and boolean parsing after export"],
    useCases: ["Prepare spreadsheet exports for an API", "Inspect quoted multiline fields", "Create JSON fixtures from a small tabular dataset"],
    notes: ["Duplicate or blank headers can produce ambiguous objects", "Do not assume values such as 00123, true or dates have the intended type without a schema"],
    guideSlugs: ["convert-json-and-csv-safely"],
  },
  "json-to-xml": {
    sections: [
      {
            "id": "convert-json-xml-root",
            "heading": "Convert JSON into one XML document root",
            "paragraphs": [
                  "XML documents need one root element. A single named JSON root with a non-array value is retained. When the input has multiple top-level fields, an array or a scalar, this converter adds a root wrapper instead of emitting several document roots.",
                  "For a top-level array, each value becomes an item element inside root, as shown below. Use an explicit named wrapper in the JSON when your destination requires a particular element name. Empty arrays produce no repeated item elements."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Input JSON · top-level array",
                        "code": "[{\"id\":1},{\"id\":2}]"
                  },
                  {
                        "label": "Expected XML",
                        "code": "<root>\n  <item>\n    <id>1</id>\n  </item>\n  <item>\n    <id>2</id>\n  </item>\n</root>\n"
                  }
            ]
      },
      {
            "id": "map-xml-attributes",
            "heading": "Map nested objects, repeated elements and attributes",
            "paragraphs": [
                  "Nested objects become nested elements, and arrays inside a named property become repeated elements. A property prefixed with @_ maps to an attribute in this converter. In the example, @_version becomes the version attribute of catalog.",
                  "XML-sensitive text is escaped: A&B becomes A&amp;B in the serialized markup. Inspect the resulting structure against your integration contract. Attribute placement, namespace meaning and schema-specific ordering cannot be inferred from arbitrary JSON."
            ],
            "toolSlugs": [
                  "xml-to-json"
            ],
            "codeBlocks": [
                  {
                        "label": "Input JSON",
                        "code": "{\"catalog\":{\"@_version\":\"1\",\"product\":[{\"id\":1,\"name\":\"A&B\"},{\"id\":2,\"name\":\"Nova\"}]}}"
                  },
                  {
                        "label": "Expected XML",
                        "code": "<catalog version=\"1\">\n  <product>\n    <id>1</id>\n    <name>A&amp;B</name>\n  </product>\n  <product>\n    <id>2</id>\n    <name>Nova</name>\n  </product>\n</catalog>\n"
                  }
            ]
      },
      {
            "id": "fix-json-xml-conversion",
            "heading": "Fix invalid JSON keys and review XML mapping limits",
            "paragraphs": [
                  "JSON allows keys that cannot be used directly as XML element names. Keys such as bad key or 123 can produce invalid markup. The converter checks the generated XML structure and shows an error instead of returning that result; rename incompatible keys and try again.",
                  "This is a generic data mapping, not XSD validation or proof of namespace correctness. XML does not preserve JSON type information automatically, and a reverse conversion can infer different types or lose authoring distinctions. Review the receiving system’s root, attributes and data rules before sending the document."
            ],
            "toolSlugs": [
                  "json-validator",
                  "xml-to-json"
            ]
      }
],
    references: [
      {
            "title": "Well-formed XML documents",
            "publisher": "W3C XML 1.0 specification",
            "url": "https://www.w3.org/TR/xml/#sec-well-formed"
      }
],
    overview: [
      "XML models elements and attributes differently from JSON objects and arrays. This converter builds a well-formed XML document from nested JSON and repeats elements for array members.",
      "The generated structure is suitable as a starting point for feeds and legacy integrations, but the receiving system may require a particular root element, namespaces or attribute conventions.",
    ],
    steps: ["Paste valid JSON with a clear root object", "Convert and inspect repeated array elements", "Add any required namespaces, attributes or schema-specific wrapper elements"],
    useCases: ["Prototype a legacy API payload", "Create readable XML from internal JSON data", "Compare tree structure during a format migration"],
    notes: ["JSON keys must be valid or transformable XML element names for the target system", "XML schemas, namespaces and mixed text content require manual domain-specific work"],
    guideSlugs: ["map-json-and-xml-without-losing-meaning"],
  },
  "xml-to-json": {
    sections: [
      {
        "heading": "Inspect XML data without assuming a reversible mapping",
        "paragraphs": [
          "Convert a representative document and check repeated elements, attributes and text values. The parser can infer scalar types and trims text values, so compare identifiers and whitespace-sensitive content with the original.",
          "Mixed text and nested elements, namespace meaning and application-specific wrappers need deliberate review. This tool is a data converter, not an XSD validator or proof that an XML document satisfies a service contract."
        ],
        "toolSlugs": [
          "json-to-xml",
          "json-formatter"
        ]
      }
    ],
    overview: [
      "XML documents can combine nested elements, repeated nodes, attributes and text content. XXF parses that structure into readable JSON and prefixes attributes with @ so they remain distinct from child elements.",
      "The conversion exposes data conveniently for JavaScript work, but XML ordering, namespaces and mixed-content semantics may require a dedicated model in strict integrations.",
    ],
    steps: ["Paste a complete XML document", "Convert and inspect attributes, repeated children and text nodes", "Compare the result with the source schema before using it as an API contract"],
    useCases: ["Inspect an XML API response", "Prepare legacy feed data for frontend code", "Build a fixture while migrating an integration"],
    notes: ["Whitespace and mixed text-and-element content may not map cleanly to a simple JSON object", "Do not discard namespace meaning when element names overlap"],
    guideSlugs: ["map-json-and-xml-without-losing-meaning"],
  },
  "json-to-html-table": {
    sections: [
      {
        "heading": "Create a plain HTML table from JSON records",
        "paragraphs": [
          "Paste an array of objects. Each record becomes a row, and the combined keys become column headers. The generated table includes thead, tbody and column-header scope attributes.",
          "Cell and header text is HTML-escaped rather than interpreted as active markup. Add a meaningful caption and check accessibility and layout in the final page. Review very wide records before placing the table in a mobile layout."
        ],
        "toolSlugs": [
          "json-to-markdown-table",
          "html-entities"
        ]
      }
    ],
    overview: [
      "A semantic HTML table needs a header row, consistent columns and escaped cell content. XXF derives the complete set of headers from an array of JSON records and emits thead, tbody and scoped th markup.",
      "Nested values are shown as compact JSON strings rather than silently flattened. The generated markup contains no site-specific styling so it can enter an existing design system cleanly.",
    ],
    steps: ["Paste an array of JSON objects", "Generate the table and review column order and empty cells", "Add a caption, responsive wrapper and project styles appropriate to the final page"],
    useCases: ["Prototype an admin data table", "Turn fixture data into documentation markup", "Create a static comparison table from API records"],
    notes: ["Cell text is escaped, but the surrounding application still needs its normal security controls", "Large datasets need pagination or virtualization instead of a single static table"],
    guideSlugs: ["convert-json-and-csv-safely"],
  },
  "json-to-markdown-table": {
    sections: [
      {
            "id": "generate-readme-table",
            "heading": "Convert JSON records to a Markdown table for a README",
            "paragraphs": [
                  "Paste an array containing at least one JSON object with a property to define columns. The converter collects keys across all records in first-seen order, writes the header and separator rows, and leaves cells empty when a record has no value for a column.",
                  "A single object or an API response wrapper is not the expected input. If your records are inside data or items, copy that array first. Preview the generated table in your README or target Markdown editor before publishing."
            ],
            "toolSlugs": [
                  "json-to-html-table",
                  "json-to-csv"
            ],
            "codeBlocks": [
                  {
                        "label": "Input JSON",
                        "code": "[{\"Name\":\"Ada\",\"Role\":\"Engineer\"},{\"Name\":\"Lin\",\"Active\":true}]"
                  },
                  {
                        "label": "Expected Markdown",
                        "code": "| Name | Role | Active |\n| --- | --- | --- |\n| Ada | Engineer |  |\n| Lin |  | true |"
                  }
            ]
      },
      {
            "id": "escape-markdown-table",
            "heading": "Keep pipes and line breaks inside headers and cells",
            "paragraphs": [
                  "A literal pipe can split a Markdown row into extra cells. This converter escapes pipes in both property-name headers and data cells. Line breaks, including CRLF and standalone CR, become <br> so they do not create an extra table row.",
                  "The example demonstrates a pipe in a header and a value, plus a multiline header and cell. Rendering of <br> depends on the destination. Existing Markdown or HTML can still be interpreted there; table generation is not sanitization."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Input JSON",
                        "code": "[{\"Name|label\":\"Ada|Lin\",\"Note\\ntext\":\"one\\r\\ntwo\"},{\"Name|label\":\"Nova\",\"Extra\":true}]"
                  },
                  {
                        "label": "Expected Markdown",
                        "code": "| Name\\|label | Note<br>text | Extra |\n| --- | --- | --- |\n| Ada\\|Lin | one<br>two |  |\n| Nova |  | true |"
                  }
            ]
      },
      {
            "id": "review-nested-markdown-values",
            "heading": "Review nested objects, empty values and wide tables",
            "paragraphs": [
                  "Nested objects and arrays become compact JSON strings in a cell. Missing values and null values both appear as empty text here, so the table cannot communicate that distinction on its own. Add explicit display labels to your records if the distinction matters.",
                  "For deeply nested or very wide records, consider a JSON example or a smaller set of columns rather than a hard-to-read table. GitHub-style table support varies across renderers; review links, inline markup and HTML-like text in the destination preview."
            ],
            "toolSlugs": [
                  "json-formatter",
                  "json-to-csv"
            ]
      }
],
    references: [
      {
            "title": "Tables extension",
            "publisher": "GitHub Flavored Markdown specification",
            "url": "https://github.github.com/gfm/#tables-extension-"
      }
],
    overview: [
      "Markdown tables are convenient for READMEs, issue reports and technical notes. This converter uses object keys as headers and escapes pipes and line breaks so common Markdown renderers keep each value in the intended cell.",
      "Nested objects and arrays are represented as compact JSON strings. Review very wide tables because documentation is often clearer when complex records are split into smaller focused tables.",
    ],
    steps: ["Paste an array of JSON objects", "Generate Markdown and inspect headers and escaped values", "Preview the result in the target renderer before publishing"],
    useCases: ["Document API examples in a repository", "Create a quick feature or configuration matrix", "Paste structured results into an issue or pull request"],
    notes: ["Markdown table syntax varies slightly between renderers", "Multiline and deeply nested values are usually easier to read outside a table"],
    guideSlugs: ["convert-json-and-csv-safely"],
  },
  "url-encoder-decoder": {
    sections: [
      {
        id: "form-value",
        heading: "Decode + as a space in a form value",
        paragraphs: ["Select Try a plus sign. The default decoder reads C%2B%2B+tips as C+++tips. Turn on Form value to get C++ tips. The two escaped plus signs stay literal in both modes."],
        toolSlugs: ["url-parser"],
      },
      {
        id: "hex-bytes",
        heading: "Decode hex bytes or a URL component",
        paragraphs: ["For caf%C3%A9, decode the URL component here. For a byte list such as 63 61 66 C3 A9, use the UTF-8 decoder in Hex mode. Both examples produce café."],
        toolSlugs: ["utf-8-decoder"],
      },
      {
            "id": "encode-url-value",
            "heading": "URL-encode spaces, symbols and UTF-8 text",
            "paragraphs": [
                  "With Form value off, choose Encode and paste one query value or path segment. A space becomes %20, a literal plus becomes %2B and an ampersand becomes %26. Unicode characters are represented as percent-encoded UTF-8 bytes.",
                  "Keep the scheme, hostname and URL separators outside the input. Encoding an entire address also encodes its structural characters. Use the URL Parser to inspect a complete URL and its individual parameters."
            ],
            "toolSlugs": [
                  "url-parser"
            ],
            "codeBlocks": [
                  {
                        "label": "Input · Encode",
                        "code": "A B+C&上海"
                  },
                  {
                        "label": "Expected encoded component",
                        "code": "A%20B%2BC%26%E4%B8%8A%E6%B5%B7"
                  }
            ]
      },
      {
            "id": "decode-percent-encoding",
            "heading": "Decode percent encoding without changing literal plus signs",
            "paragraphs": [
                  "With Form value off, choose Decode to reverse one layer of valid percent encoding. The example returns a space from %20 and a literal plus from %2B. A plus sign already present in the input remains a plus.",
                  "Form-style query decoding treats + as a space, which is a different convention. If you are inspecting a complete query string from a form or campaign link, use the URL Parser rather than replacing every plus sign by hand."
            ],
            "toolSlugs": [
                  "url-parser"
            ],
            "codeBlocks": [
                  {
                        "label": "Input · Decode",
                        "code": "hello%20world%2Bone"
                  },
                  {
                        "label": "Expected decoded text",
                        "code": "hello world+one"
                  }
            ]
      },
      {
            "id": "fix-url-decoding-errors",
            "heading": "Fix malformed percent encoding and double-encoded values",
            "paragraphs": [
                  "An incomplete escape or invalid UTF-8 sequence cannot be decoded. For example, %E0%A4%A is malformed. Restore the complete original component rather than dropping percent signs or silently discarding bytes. The workspace shows an error and clears the previous output.",
                  "Decode only the number of layers your application expects. Decoding %2520 once produces the literal text %20; decoding it a second time produces a space. Repeated decoding can change a nested address or a value that intentionally contains percent text."
            ],
            "toolSlugs": []
      }
],
    references: [
      {title: "URLSearchParams and plus signs", publisher: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams"},
      {
            "title": "decodeURIComponent()",
            "publisher": "MDN Web Docs",
            "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent"
      }
],
    overview: [
      "Percent encoding protects reserved characters when text becomes one component of a URL. This tool applies component encoding, which is appropriate for a query value or path segment rather than an entire address.",
      "Unicode text is converted safely, and decoding reverses valid percent sequences. Keeping the scheme, host and structural separators outside the input avoids encoding characters that define the URL itself.",
    ],
    steps: ["Choose Encode for raw text or Decode for an encoded component", "Paste one query value or path segment", "Convert, then insert the result with a URL API rather than string concatenation"],
    useCases: ["Encode search terms containing spaces or ampersands", "Inspect a callback parameter copied from a browser", "Prepare Unicode text for a query value"],
    notes: ["Encoding is not encryption and does not conceal data", "Do not repeatedly decode untrusted input without knowing how many encoding layers are expected"],
    guideSlugs: ["frontend-encoding-cheat-sheet"],
  },
  "base64-encoder-decoder": {
    sections: [
      {
        id: "base64-url-safe-encoding",
        heading: "URL-safe Base64 encoding with and without padding",
        paragraphs: [
          "Choose Try Base64URL. The seven characters below exercise both alphabet changes and the padding rule. Turn off URL-safe Base64 to compare the standard result with the same input.",
          "To reverse the example, turn URL-safe Base64 back on, select Decode and paste Pz8_Pj4-IQ. Pz8_Pj4-IQ== also works. A service that expects padded input may reject the shorter form.",
        ],
        codeBlocks: [
          { label: "Plain text", code: "???>>>!" },
          { label: "Standard Base64", code: "Pz8/Pj4+IQ==" },
          { label: "Base64URL · unpadded", code: "Pz8_Pj4-IQ" },
        ],
        toolSlugs: [],
      },
      {
        id: "image-payload",
        heading: "Decode Base64 image data",
        paragraphs: ["A data URL beginning with data:image/png;base64, contains binary image bytes. Use the image converter to preview or download those bytes. Use this text tool for UTF-8 strings."],
        toolSlugs: ["image-to-base64"],
      },
      {
        id: "utf8-bytes",
        heading: "Compare Base64 and raw bytes",
        paragraphs: ["Base64 w6k= represents the bytes C3 A9. To inspect those hex pairs directly or convert decimal bytes to text, open the UTF-8 decoder."],
        toolSlugs: ["utf-8-decoder"],
      },
      {
            "id": "encode-utf8-base64",
            "heading": "Encode Unicode text to Base64 and decode it back",
            "paragraphs": [
                  "Choose Encode for plain text, or Decode for standard Base64 containing UTF-8 text. Chinese characters and emoji are converted through UTF-8 bytes so they can round-trip without treating each character as a single byte.",
                  "Use the example below in both directions: encoding the text produces the Base64 value, and decoding that value returns the original text. Use sample loads plain text in Encode mode and its encoded value in Decode mode. Copy or download the converted text locally."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Input text · Encode",
                        "code": "你好 🚀"
                  },
                  {
                        "label": "Expected Base64",
                        "code": "5L2g5aW9IPCfmoA="
                  }
            ]
      },
      {
            "id": "fix-base64-decoding",
            "heading": "Fix invalid Base64 and non-text payloads",
            "paragraphs": [
                  "Copy the encoded value rather than a data URL prefix such as data:text/plain;base64,. Invalid characters or damaged padding can prevent Base64 decoding. For example, %%% is not standard Base64; restore the complete original value instead of guessing missing characters.",
                  "Successful Base64 decoding only produces bytes. This tool then requires those bytes to be valid UTF-8 text. For example, /w== represents a byte that is not valid UTF-8 on its own and produces an error. Use a binary-file decoder for images or PDFs; this workspace displays text and clears the previous result when conversion fails."
            ],
            "toolSlugs": []
      },
      {
            "id": "base64-vs-base64url",
            "heading": "Choose Base64, Base64URL or JWT decoding for the input",
            "paragraphs": [
                  "Standard Base64 uses + and /, while Base64URL uses - and _ in those positions. Match the checkbox to your source format. A complete JWT contains separate dot-separated segments and should be inspected in JWT Decoder instead.",
                  "Base64 is reversible encoding, not encryption or a password-protection method. Percent-encoded URL components also use a different representation. Choose URL Encoder / Decoder for values containing percent escapes rather than treating them as Base64."
            ],
            "toolSlugs": [
                  "jwt-decoder",
                  "url-encoder-decoder"
            ]
      }
],
    references: [
      {
            "title": "RFC 4648 §5 · URL-safe Base64",
            "publisher": "RFC Editor",
            "url": "https://www.rfc-editor.org/rfc/rfc4648#section-5"
      },
      {
            "title": "atob() and Base64 decoding",
            "publisher": "MDN Web Docs",
            "url": "https://developer.mozilla.org/en-US/docs/Web/API/Window/atob"
      }
],
    overview: [
      "Base64 represents bytes with printable ASCII characters for transport through text-oriented systems. XXF converts text through UTF-8 first, so Chinese characters, emoji and other Unicode content round-trip correctly.",
      "The output is larger than the original bytes and provides no confidentiality. Use it for representation and interoperability, not for passwords, secrets or access control.",
    ],
    steps: ["Choose Encode for UTF-8 text or Decode for Base64", "Paste the value and run the conversion", "Verify the decoded text before using it in a configuration or request"],
    useCases: ["Inspect a Base64-encoded configuration value", "Create a small data URI component", "Verify Unicode handling across an integration"],
    notes: ["Base64 is reversible and must never be treated as encryption", "Binary files may not decode to valid UTF-8 text and are outside this text-focused tool"],
    guideSlugs: ["frontend-encoding-cheat-sheet"],
  },
  "html-entities": {
    sections: [
      {
            "id": "decode-html-entities",
            "heading": "Decode named, decimal and hexadecimal HTML entities",
            "paragraphs": [
                  "Choose Decode to turn character references back into readable text. Named references begin with a name, such as &amp;, while decimal and hexadecimal references identify a character by number. The example below combines all three forms.",
                  "Copy the converted text after reviewing it. Decoding reveals characters; it does not remove HTML tags or sanitize a document. The result is displayed as text in this workspace."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Input · Decode",
                        "code": "&amp; &#169; &#x1F680;"
                  },
                  {
                        "label": "Expected decoded text",
                        "code": "& © 🚀"
                  }
            ]
      },
      {
            "id": "encode-html-text",
            "heading": "Encode ampersands, quotes and angle brackets",
            "paragraphs": [
                  "Choose Encode for raw text that needs these characters represented as HTML entities. This encoder replaces &, <, >, double quotes and single quotes. It does not convert every non-ASCII character into a numeric reference.",
                  "HTML character references and URL percent encoding serve different contexts. A question mark can be written as &#63; in HTML, while %3F is URL percent encoding. Use the URL Encoder / Decoder when working with a URL component."
            ],
            "toolSlugs": [
                  "url-encoder-decoder"
            ],
            "codeBlocks": [
                  {
                        "label": "Input · Encode",
                        "code": "Tom & \"Ada\" <3"
                  },
                  {
                        "label": "Expected encoded text",
                        "code": "Tom &amp; &quot;Ada&quot; &lt;3"
                  }
            ]
      },
      {
            "id": "fix-double-encoded-html",
            "heading": "Recognize double-encoded HTML without decoding repeatedly",
            "paragraphs": [
                  "If &lt; is encoded again, the ampersand becomes &amp;, giving &amp;lt;. One Decode pass restores the literal entity text, not the final angle bracket. Decide how many encoding layers your source actually contains before converting again.",
                  "Use framework escaping for normal text rendering. When accepting intentional HTML markup, use an appropriate sanitizer and review the destination context. Entity encoding alone does not validate URL schemes, JavaScript, CSS or arbitrary markup."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Input · Decode one layer",
                        "code": "&amp;lt;b&amp;gt;"
                  },
                  {
                        "label": "Expected after one pass",
                        "code": "&lt;b&gt;"
                  }
            ]
      }
],
    references: [
      {
            "title": "Named character references",
            "publisher": "WHATWG HTML Standard",
            "url": "https://html.spec.whatwg.org/multipage/named-characters.html"
      }
],
    overview: [
      "HTML entities let reserved markup characters appear as text. The encoder protects ampersands, angle brackets and quotes, while the decoder turns named or numeric entities back into readable characters.",
      "Entity encoding is context-specific. Escaping text for an HTML text node is not automatically sufficient for JavaScript, CSS, URL or every attribute context.",
    ],
    steps: ["Choose Encode or Decode", "Paste the exact text fragment rather than an entire untrusted document", "Review the result in the destination context before rendering"],
    useCases: ["Show a code fragment inside documentation", "Decode copied CMS or feed text", "Prepare a literal ampersand or angle bracket for HTML text"],
    notes: ["Use framework escaping and trusted sanitizers when rendering untrusted HTML", "Encoding does not make arbitrary markup safe to execute"],
    guideSlugs: ["frontend-encoding-cheat-sheet"],
  },
  "jwt-decoder": {
    sections: [
      {
        id: "jwt-lifetime",
        heading: "Check JWT expiry and token lifetime",
        paragraphs: [
          "Select Try an expired JWT. The example was issued at midnight UTC on January 1, 2025 and expired at 01:00 UTC. Subtracting the two NumericDate values gives 3,600 seconds, so the lifetime stays at one hour even as the time since expiry grows.",
          "If iat is missing, you can still read exp. If exp is missing, the issue time alone cannot tell you when the token expires. A separate nbf claim may limit when the token can first be accepted.",
        ],
        codeBlocks: [{ label: "Decoded example payload", code: '{"sub":"demo","iat":1735689600,"exp":1735693200}' }],
        toolSlugs: ["unix-timestamp-converter"],
      },
      {
        id: "compare-audience",
        heading: "Compare an expected audience with an aud array",
        paragraphs: ["Load the audience example and enter reports-api. Change it to Reports-API to see the case-sensitive mismatch. Neither result verifies a signature or grants access."],
        toolSlugs: [],
      },
      {
        "id": "read-jwt-payload",
        "heading": "Inspect JWT claims without treating them as verified identity",
        "paragraphs": [
          "Try the included synthetic JWT on its own, then add Bearer followed by a space. You can also paste one Authorization header. All three inputs should show the same header, payload and signature text. A random opaque token has no JWT claims to decode.",
          "The time-claim cards show exp, nbf and iat as UTC dates and compare them with your device clock at decode time. Missing, nonnumeric and out-of-range claims are shown explicitly. The exp card shows the remaining or elapsed time at that instant. Select Recheck time claims to refresh it. The comparison does not allow for clock skew or verify signatures."
        ],
        "toolSlugs": [
          "unix-timestamp-converter",
          "base64-encoder-decoder"
        ]
      }
    ],
    overview: [
      "A JSON Web Token usually contains a Base64URL-encoded header and payload plus a signature. Decoding exposes the readable claims for debugging, but it does not verify who created the token or whether its contents can be trusted.",
      "XXF decodes locally so the token is not sent to an inspection service. Even so, avoid copying live credentials unnecessarily and revoke any secret accidentally shared elsewhere.",
    ],
    steps: ["Start with a synthetic three-part token or one test Bearer header", "Decode the header and payload, then inspect the exp, nbf and iat cards below the JSON", "Verify the signature and claim rules in trusted server-side code before authorization"],
    useCases: ["Debug an expired access token", "Check issuer and audience mismatches", "Inspect custom claims during an authentication integration"],
    notes: ["Decoded claims are untrusted until signature verification succeeds", "Expiration, not-before, issuer and audience checks are separate from cryptographic verification"],
    guideSlugs: ["debug-jwt-tokens-safely"],
  },
  "unix-timestamp-converter": {
    sections: [
      {
        "heading": "Check epoch units and date-string timezones",
        "paragraphs": [
          "Paste an epoch value and compare the ISO, UTC, local, seconds and milliseconds fields. The report shows one instant in multiple forms; changing the displayed timezone does not change that instant.",
          "Unit detection uses a magnitude heuristic, not an explicit unit selector. Ambiguous date strings can also be parsed differently by browser environments. Prefer an ISO date-time with Z or an explicit offset when comparing logs."
        ],
        "toolSlugs": [
          "jwt-decoder"
        ]
      }
    ],
    overview: [
      "Unix timestamps represent an instant as seconds or milliseconds from the Unix epoch. XXF detects common numeric lengths and reports ISO 8601, UTC, local time and both epoch units together.",
      "The side-by-side output helps reveal the classic thousand-fold seconds-versus-milliseconds error and separates an absolute instant from the timezone used to display it.",
    ],
    steps: ["Paste Unix seconds, Unix milliseconds or a parseable date string", "Convert and compare ISO, UTC and local representations", "Copy the unit explicitly required by the destination API"],
    useCases: ["Read exp and iat claims from a token", "Debug log times across time zones", "Convert a date into API-ready epoch units"],
    notes: ["A Unix timestamp does not contain a timezone", "Ambiguous human date strings can parse differently, so prefer ISO 8601 with an explicit offset"],
    guideSlugs: ["unix-timestamps-without-timezone-bugs"],
  },
  "color-converter": {
    sections: [
      {
        "heading": "Use supported color syntax and compare rounded values",
        "paragraphs": [
          "Enter a HEX value such as #6c5ce7, an RGB value such as rgb(108, 92, 231), or comma-separated HSL with percentage saturation and lightness. RGB channels must be within 0 to 255; use valid HSL component ranges.",
          "The conversion describes a color, not its accessibility on a background. Check contrast separately in the final design and preserve the original value if rounded HSL output is only for reference."
        ],
        "toolSlugs": [
          "css-formatter-minifier"
        ]
      }
    ],
    overview: [
      "HEX, RGB and HSL describe the same sRGB color through different coordinate systems. XXF normalizes an accepted input and reports all three forms with a visual preview for quick CSS work.",
      "HSL values are rounded for readability, so repeated conversions can introduce small numerical differences even when the displayed color remains effectively the same.",
    ],
    steps: ["Enter a 3- or 6-digit HEX, rgb() or hsl() color", "Convert and compare the normalized representations", "Copy the format that matches the project's design tokens or stylesheet"],
    useCases: ["Translate a design token between codebases", "Read an RGB value as editable HSL", "Normalize shorthand HEX before documentation"],
    notes: ["This tool intentionally excludes alpha channels", "Contrast and accessibility depend on foreground-background pairs, not one color in isolation"],
    guideSlugs: ["format-and-minify-css-safely"],
  },
  "uuid-generator": {
    sections: [
      {
        id: "check-existing-ids",
        heading: "Check an existing UUID or GUID",
        paragraphs: ["Copy a generated batch into UUID Validator. Repeat one row in uppercase and look for its original line number. The checker also reads version 7 timestamps from existing IDs."],
        toolSlugs: ["uuid-validator"],
      },
      {
            "id": "generate-uuid-online",
            "heading": "Generate UUID v4 or GUID values online",
            "paragraphs": [
                  "Enter a whole-number count from 1 to 100. The browser generates UUID v4 values locally, one per line. Click Regenerate UUIDs to replace the current batch without changing the count, then copy or download the result.",
                  "These values are random identifiers, not a sequence derived from the input count. Each regeneration produces a fresh batch. GUID is another commonly used name for this identifier format; check the representation expected by the receiving system."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Example layout · illustrative, not a fixed output",
                        "code": "550e8400-e29b-41d4-a716-446655440000"
                  }
            ]
      },
      {
            "id": "check-uuid-version",
            "heading": "Recognize UUID version, variant and formatting",
            "paragraphs": [
                  "The usual text form contains 32 hexadecimal digits in groups of 8-4-4-4-12, separated by hyphens. For UUID v4, the first digit of the third group is 4 and the first digit of the fourth group is 8, 9, a or b.",
                  "The generated output is lowercase and has no braces. This tool generates version 4, not timestamp-ordered version 7, name-based version 5 or a device hardware identifier. A layout check does not establish who generated an existing UUID."
            ],
            "toolSlugs": []
      },
      {
            "id": "use-bulk-uuids",
            "heading": "Use bulk UUIDs for fixtures and application records",
            "paragraphs": [
                  "Generate a small batch for database fixtures, API examples or client-side records, and check that the output line count matches the requested count. Invalid counts such as 2.5 or 101 produce an explanation instead of silently changing the request.",
                  "Randomness makes accidental collisions extremely unlikely, not mathematically impossible. Keep uniqueness constraints in persistent storage, and apply normal authorization rules to every record. Possession of a UUID should not by itself grant access."
            ],
            "toolSlugs": [
                  "sha256-hash"
            ]
      }
],
    references: [
      {
            "title": "Crypto.randomUUID()",
            "publisher": "MDN Web Docs",
            "url": "https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID"
      }
],
    overview: [
      "UUID version 4 identifiers contain random bits and are useful when independent systems need identifiers without coordinating a central sequence. XXF uses the browser's cryptographic randomUUID implementation and can create up to 100 values at once.",
      "A UUID reduces collision risk but does not prove identity, ownership or authenticity. Treat generated values as identifiers rather than secrets.",
    ],
    steps: ["Enter the number of UUIDs required from 1 to 100", "Click Regenerate UUIDs for a fresh batch and review the newline-separated values", "Copy or download them for fixtures, records or local development"],
    useCases: ["Seed database fixtures", "Create client-side identifiers before synchronization", "Prepare example resource IDs for documentation"],
    notes: ["UUIDs are not access tokens and should not be relied on for authorization", "Check whether the destination system expects lowercase, uppercase, braces or another UUID version"],
    guideSlugs: ["sha256-hashes-and-random-uuids"],
  },
  "sha256-hash": {
    sections: [
      {
            "id": "calculate-sha256",
            "heading": "Calculate a SHA-256 hash from exact UTF-8 text",
            "paragraphs": [
                  "Paste the text you want to hash. XXF encodes it as UTF-8 and returns a 64-character lowercase hexadecimal digest. Copy or download that text for comparison with another system using the same input bytes.",
                  "For a reproducible check, enter abc in lowercase with no trailing newline. The output must match the example below. This tool hashes entered text; pasting a filename does not calculate that file’s binary checksum."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Input text · no newline",
                        "code": "abc"
                  },
                  {
                        "label": "Expected SHA-256 digest",
                        "code": "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
                  }
            ]
      },
      {
            "id": "hash-empty-and-whitespace",
            "heading": "Hash an empty string and preserve whitespace",
            "paragraphs": [
                  "Clear the input to calculate the SHA-256 digest of an empty string. Whitespace-only text is also accepted: a space and a newline are bytes, not an empty message. The workspace does not trim the text before hashing.",
                  "If a digest differs from a command-line result, check trailing newlines, spaces, letter case, line endings and Unicode normalization. The browser text field can normalize pasted line endings; use a byte-oriented checksum tool when the original file bytes must be preserved."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Expected SHA-256 digest · empty string",
                        "code": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
                  },
                  {
                        "label": "Expected SHA-256 digest · abc followed by one LF newline",
                        "code": "edeaaff3f1774ad2888673770c6d64097e391bc362d7d6fb34982ddf0efd18cb"
                  }
            ]
      },
      {
            "id": "sha256-hash-vs-encoding",
            "heading": "Distinguish hashing from encryption and encoding",
            "paragraphs": [
                  "SHA-256 produces a fixed-length digest; it does not produce encrypted text that can be decrypted later. Base64 is a reversible representation of bytes, while a UUID is a random identifier. Choose the operation that matches the task.",
                  "Use a digest to compare exact text with a trusted reference, not to prove who supplied it. A fast unsalted SHA-256 digest alone is unsuitable for storing passwords. This page does not generate HMACs, file checksums or other SHA-2 digest sizes."
            ],
            "toolSlugs": [
                  "base64-encoder-decoder",
                  "uuid-generator"
            ]
      }
],
    references: [
      {
            "title": "SubtleCrypto.digest()",
            "publisher": "MDN Web Docs",
            "url": "https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest"
      }
],
    overview: [
      "SHA-256 produces a fixed 256-bit digest from an arbitrary byte sequence. XXF encodes the input as UTF-8, runs the browser Web Crypto implementation and returns a lowercase hexadecimal digest.",
      "Comparing digests can help detect changed text, but even a trailing newline or different Unicode normalization changes the result. A matching digest alone does not authenticate the source.",
    ],
    steps: ["Paste the exact text, including intentional whitespace", "Generate the SHA-256 digest", "Compare hashes only when both systems use the same encoding and normalization rules"],
    useCases: ["Verify a text fixture has not changed", "Create a reproducible cache key from public input", "Check a documented SHA-256 example"],
    notes: ["SHA-256 is one-way hashing, not encryption", "Passwords require a slow salted password-hashing algorithm such as Argon2, scrypt or bcrypt"],
    guideSlugs: ["sha256-hashes-and-random-uuids"],
  },
  "image-compressor": {
    sections: [
      {
        id: "encode-small-images",
        heading: "Turn a compressed image into a data URL",
        paragraphs: ["Download the smaller image, then choose it in Image to Base64. Compare the character count to the limit of the field where you plan to use it."],
        toolSlugs: ["image-to-base64"],
      },
      {
            "id": "compress-images-online",
            "heading": "Compress JPG, PNG and WebP images in a local batch",
            "paragraphs": [
                  "Add up to 20 PNG, JPEG or WebP files, each no larger than 25 MB. Choose an output format, then compare the original and resulting sizes in the queue. Download individual results or wait for the batch and choose Download all for a ZIP.",
                  "Smart compares supported output candidates and keeps the smallest result. At unchanged dimensions, Smart and Keep type can retain the original file when it is smaller. Compression is not guaranteed to reduce every image, especially an already optimized source."
            ],
            "toolSlugs": [
                  "photo-collage-maker"
            ]
      },
      {
            "id": "resize-and-preserve-png",
            "heading": "Resize dimensions and choose PNG color handling deliberately",
            "paragraphs": [
                  "Set Maximum dimension to limit the longest side while preserving the aspect ratio. Smaller inputs are not enlarged. For example, a 4000 × 3000 source limited to 1280 pixels becomes 1280 × 960; this dimension example does not predict a file size.",
                  "PNG output below 99% quality reduces RGB color precision in this tool. Select PNG and 100% to skip that color-quantization step. Resizing, browser color handling and canvas export can still change the file or its metadata; keep the original when source fidelity matters."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Dimension example · not a file-size promise",
                        "code": "Source: 4000 × 3000 px\nMaximum dimension: 1280 px\nResult: 1280 × 960 px"
                  }
            ]
      },
      {
            "id": "meet-image-size-limit",
            "heading": "Work toward a file-size limit without promising exact KB output",
            "paragraphs": [
                  "There is no exact target-size setting. Reduce dimensions, compare JPEG or WebP for photographs, then adjust quality and inspect the result at its intended display size. Check the measured output against the limit rather than assuming a fixed percentage reduction.",
                  "PNG and WebP can preserve transparency, while JPEG export uses an opaque background. Check transparent edges, text and fine detail before sharing. For a multi-photo composition, finish the collage first and compress a copy of its exported image."
            ],
            "toolSlugs": [
                  "photo-collage-maker"
            ]
      }
],
    references: [
      {
            "title": "Canvas image export formats and quality",
            "publisher": "MDN Web Docs",
            "url": "https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob"
      }
],
    overview: [
      "Image weight affects page speed, data usage and storage. XXF can resize and recompress up to 20 PNG, JPEG or WebP files locally, then compares output sizes so the smart option can keep the smaller result.",
      "Compression quality is visual as well as numerical. Preview important images at their real display size and avoid repeated lossy recompression of the same source.",
    ],
    steps: ["Drop or choose up to 20 supported images", "Select smart, WebP, JPEG or PNG output and adjust quality or dimensions", "Compare savings and previews, then download individual files or one ZIP"],
    useCases: ["Prepare product and article images for the web", "Resize oversized screenshots before sharing", "Create lighter WebP alternatives from JPEG or PNG sources"],
    notes: ["PNG output below 99% quality quantizes RGB values in this tool; choose PNG at 100% to skip intentional color quantization and keep the original when exact source fidelity matters", "Browser canvas export can remove metadata such as EXIF orientation, location and camera details"],
    guideSlugs: ["prepare-images-for-the-web"],
  },
  "photo-collage-maker": {
    sections: [
      {
            "id": "combine-two-photos",
            "heading": "Combine two photos side by side or stack them vertically",
            "paragraphs": [
                  "Add your photos, set Photo count to 2, and choose Columns for a side-by-side comparison or Rows for a vertical composition. Both choices remain available for two-photo layouts. Set the canvas ratio before fine-tuning each crop.",
                  "A photo fills its frame and may be cropped. Select a photo and drag it inside the frame to keep the subject visible, or use the photo controls for zoom and positioning. Repositioning the crop does not edit the original file."
            ],
            "toolSlugs": [],
            "codeBlocks": [
                  {
                        "label": "Two-photo recipe",
                        "code": "Photo count: 2\nSide by side: Columns\nVertical stack: Rows\nThen adjust each crop and preview the result"
                  }
            ]
      },
      {
            "id": "make-photo-grid",
            "heading": "Arrange a photo grid and adjust spacing or annotations",
            "paragraphs": [
                  "Choose a photo count up to 16, then compare balanced and featured layouts. Adjust borders, gaps, corner radius and background after selecting the layout. A custom grid can define a different arrangement when the presets do not fit the composition.",
                  "Add text, arrows, boxes or circles only after checking the crops. Labels and annotations can cover subjects or become difficult to read after export. Use the actual preview to inspect spacing rather than judging only the layout thumbnail."
            ],
            "toolSlugs": []
      },
      {
            "id": "export-collage-image",
            "heading": "Export JPG or PNG with the intended size and watermark setting",
            "paragraphs": [
                  "Choose High JPG for 94% JPEG quality, Standard JPG for a smaller 76% setting, or Lossless PNG to avoid JPEG encoding artifacts. Leave the optional watermark disabled for an export without a watermark, or enable it with your own text.",
                  "Canvas ratio and pixel dimensions are different from physical print size. The current standard ratios produce the example dimensions below; check the footer before downloading. A paper-shaped ratio alone does not guarantee enough resolution for a large print. Compress a copy if the destination has a file-size limit."
            ],
            "toolSlugs": [
                  "image-compressor"
            ],
            "codeBlocks": [
                  {
                        "label": "Current standard-ratio examples",
                        "code": "1:1 → 1400 × 1400 px\n16:9 → 1400 × 788 px\n9:16 → 1000 × 1778 px"
                  }
            ]
      }
],
    references: [
      {
            "title": "Canvas image export formats and quality",
            "publisher": "MDN Web Docs",
            "url": "https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob"
      }
],
    overview: [
      "A good collage depends on hierarchy, crop position, spacing and output size rather than simply placing images in a grid. XXF provides balanced and featured layouts plus a custom grid for up to 16 local photos.",
      "Each image can be repositioned inside its frame, and text, shapes, watermarks, canvas ratio and export quality can be adjusted before rendering the final JPG or PNG.",
    ],
    steps: ["Add up to 16 photos and choose a layout that matches their orientation", "Pan crops, set spacing and background, then add only necessary annotations", "Preview the final ratio and export as JPG or PNG"],
    useCases: ["Create a before-and-after comparison", "Assemble a product contact sheet or moodboard", "Publish a labeled social image without uploading source photos"],
    notes: ["Keep the tab open until the finished file is downloaded", "Very large images are resampled by the browser, so keep original files for future edits"],
    guideSlugs: ["combine-photos-side-by-side", "prepare-images-for-the-web"],
  },
  "m3u8-player": {
    sections: [
      {
            "id": "test-m3u8-url",
            "heading": "Play a sample M3U8 URL online",
            "paragraphs": [
                  "Select Load 13s HLS sample and press play. The silent 320 × 180 pattern uses a single media playlist. Seek to 12 seconds to test the last file. To test your own stream, paste its direct HTTPS playlist URL and select Load stream.",
                  "In Hls.js mode, the listed duration covers the segments currently in the media playlist. For a live window that number can change. A native player may show only the decoded resolution."
            ],
            "codeBlocks": [{ "label": "XXF HLS test stream · 13 seconds", "code": "https://xxf.app/samples/hls/playlist.m3u8" }],
            "toolSlugs": ["video-to-m3u8"]
      },
      {
            id: "read-hls-buffer",
            heading: "Check playback speed and buffered video",
            paragraphs: [
              "Load the 13-second sample, start playback and choose 0.5×. Hls.js shows the current media sequence number and segment duration. The sample playlist lists durations of six, six and one second. Media timestamps can produce small differences in the player.",
              "Buffered ahead measures continuous media time from the playhead to the next gap. At 2× speed, four seconds of buffered video lasts about two seconds without new data. On a live playlist, choose Go live to return near the latest playable position."
            ],
            toolSlugs: []
      },
      {
            id: "switch-hls-quality",
            heading: "Switch between Auto, 180p and 360p",
            paragraphs: [
              "Choose Load adaptive sample and press play. Hls.js lists the available levels under Playback quality. Choose 180p or 360p and check the decoded picture size below the video. A short pause is possible while the new level buffers.",
              "A single media playlist provides one version. The quality menu appears only when Hls.js reports multiple levels. Native playback leaves that choice to the browser."
            ],
            toolSlugs: []
      },
      {
            "id": "m3u8-not-playing",
            "heading": "Why does my M3U8 URL load but fail to play?",
            "paragraphs": [
                  "Inspect network requests for the playlist, variant playlists, segments and any keys. A successful playlist response does not prove that later requests will succeed. Missing files, CORS errors and unsupported codecs can all interrupt playback.",
                  "Use HTTPS media URLs on this HTTPS page. This player cannot remove DRM, supply a private service login or bypass regional restrictions. The stream host controls access and receives the playback requests."
            ],
            "toolSlugs": []
      },
      {
        id: "check-hls-redirects",
        heading: "Check redirects after moving an HLS stream",
        paragraphs: ["If an old playlist still opens but playback fails, check the public playlist address and the failing segment separately. A 301 can point at the right hostname yet land in the wrong directory. Compare the final path and query with the expected URL. Never paste a signed or private media URL into a server-side checker."],
        toolSlugs: ["redirect-checker"]
      }
],
    overview: [
      "An M3U8 playlist describes an HTTP Live Streaming presentation and references media segments or variant playlists. XXF uses Hls.js where supported and falls back to native HLS playback where available.",
      "The supplied stream is fetched by your browser directly from its host. Playback therefore depends on the stream's availability, CORS headers, codecs, encryption method and regional or authentication rules.",
    ],
    steps: ["Paste a public M3U8 playlist URL", "Load the stream and review the reported playback mode", "Use browser media controls while watching network or console errors when diagnosing failures"],
    useCases: ["Test a public HLS master playlist", "Compare Safari native playback with another browser", "Confirm that playlist and segment CORS headers allow web playback"],
    notes: ["The tool does not bypass DRM, authentication or geographic restrictions", "A playlist can load while segments fail because each resource needs compatible access headers"],
    guideSlugs: ["hls-test-streams", "understand-m3u8-hls-playback", "convert-mp4-to-m3u8-and-host-hls", "diagnose-http-redirect-chains"],
  },
  "video-to-m3u8": {
    sections: [
      {
        id: "local-ffmpeg-encoder",
        heading: "Use the M3U8 encoder settings in FFmpeg",
        paragraphs: ["Select a four-second segment target and CRF 18. Open the FFmpeg command below the converter and look for -hls_time 4 and -crf 18. Change the settings to update the command. The example uses input.mp4 so your private source URL stays out of the command."],
        toolSlugs: [],
      },
      {
            id: "direct-video-link",
            heading: "URL to M3U8 converter for direct video links",
            paragraphs: [
              "Try Use sample MP4 URL, then Convert URL to M3U8. Your browser downloads the video and converts it locally. A direct link must return a complete media file and allow this page to read it. A web page containing a video player will not work.",
              "The result is a downloadable HLS package. To share a stream link, host the extracted files together. If you already have a playlist URL, use the M3U8 player directly."
            ],
            codeBlocks: [{ label: "Direct HTTPS video file", code: "https://xxf.app/samples/hls/xxf-test.mp4" }],
            toolSlugs: ["m3u8-player"]
      },
      {
            "id": "mp4-to-hls-zip",
            "heading": "Convert MP4 to an M3U8 playlist and TS segments",
            "paragraphs": [
                  "The playlist contains relative references to the generated media files. Uploading only the M3U8 file leaves those references unresolved, so playback cannot start. Extract and host the complete ZIP contents together.",
                  "For a first test, use a short MP4 and the six-second segment option. Check that the hosted playlist and its first TS segment both return successful responses before testing playback."
            ],
            "toolSlugs": [
                  "m3u8-player"
            ]
      },
      {
            id: "m3u-or-hls",
            heading: "When to use an M3U playlist instead of HLS",
            paragraphs: [
              "For a local course with two MP4 files, place videos.m3u beside both videos. The player reads the filenames in order. If you move the playlist, move the videos with it. For a remote file, enter its direct HTTPS media URL on a line of its own.",
              "For streaming a single recording on a website, use the M3U8 encoder above. It creates new video segments and a timed playlist. Pasting a web page into a file list cannot extract a video or create those segments."
            ],
            codeBlocks: [{ label: "videos.m3u beside two recordings", code: "#EXTM3U\nIntro.mp4\nLesson 1.mp4" }],
            toolSlugs: []
      },
      {
            id: "choose-hls-duration",
            heading: "Choose a 4, 6 or 10 second segment target",
            paragraphs: [
              "Download the 13-second sample MP4 and convert it with the default 6-second target. Check the three EXTINF entries and compare them with the result summary. Each duration belongs to the file on the next line.",
              "A shorter target creates more files to host. The last file holds the remaining frames. Keyframe timing can shift the split for other sources. A shorter target alone does not create a low-latency live stream."
            ],
            codeBlocks: [{ label: "Measured segment durations · XXF sample MP4", code: "4 s target     4 + 4 + 4 + 1 s     4 files\n6 s target     6 + 6 + 1 s         3 files\n10 s target   10 + 3 s             2 files" }],
            toolSlugs: []
      },
      {
            "id": "mp4-conversion-errors",
            "heading": "If browser conversion fails or takes too long",
            "paragraphs": [
                  "A supported filename extension does not guarantee that every codec inside the file can be decoded. Try a short MP4 first to separate an unsupported source from a browser memory limit.",
                  "Close memory-heavy tabs and keep this tab open during conversion. Files must be under 500 MiB. Long or high-resolution sources can still exceed available memory. If the engine fails to load, check access to jsDelivr before changing the source file. Native FFmpeg is more suitable for larger jobs."
            ],
            "toolSlugs": []
      }
],
    overview: [
      "HLS delivery separates a video into a playlist and short media segments. XXF runs FFmpeg through WebAssembly in a browser worker, producing an M3U8 playlist and MPEG-TS files without uploading the selected source.",
      "The downloaded ZIP is a package to host together on a web server or CDN. It is not automatically published, and production delivery still needs correct MIME types, caching, HTTPS and cross-origin headers.",
    ],
    steps: ["Choose a local file or enter a direct video URL, then select a segment duration", "Start conversion and keep the tab open while the browser processes the file", "Download the ZIP, extract all files together and test the hosted playlist in an HLS player"],
    useCases: ["Prototype HLS delivery from a short MP4", "Create a local test package for player development", "Understand playlist and segment structure before building a server pipeline"],
    notes: ["Large or long videos require substantial memory and are better processed with native FFmpeg", "This single-rendition output is not an adaptive bitrate ladder"],
    guideSlugs: ["url-to-m3u8", "convert-mp4-to-m3u8-and-host-hls", "hls-test-streams", "understand-m3u8-hls-playback"],
  },
  "css-formatter-minifier": {
    sections: [
      {
        "heading": "Format a small snippet while preserving a source copy",
        "paragraphs": [
          "Choose Format to split a compact style block into readable lines, or Minify to remove comments and reduce whitespace. This is useful for simple snippets you can review directly.",
          "The text transformation does not understand the full CSS grammar. Keep the original and inspect quoted content, functions, custom properties and embedded data URLs before using the result. For a complete stylesheet, use a parser-based formatter or optimizer in your project."
        ],
        "toolSlugs": [
          "color-converter"
        ]
      }
    ],
    overview: [
      "CSS formatting adds line breaks and indentation for inspection, while minification removes comments and unnecessary whitespace for delivery. XXF offers both directions without sending a stylesheet to a remote service.",
      "The transformation uses regular expressions rather than a CSS parser. Simple snippets are convenient to inspect, but quoted strings, data URLs and custom properties can change; use a parser-based build tool for production stylesheets.",
    ],
    steps: ["Choose Format or Minify and paste the stylesheet", "Run the conversion and inspect complex rules, comments and data URLs", "Test the result in the target browser set before replacing a production asset"],
    useCases: ["Read a compact third-party stylesheet during debugging", "Shrink a small standalone CSS snippet", "Normalize a generated style block for code review"],
    notes: ["Keep an unminified source file and source map for maintenance", "Use a parser-based build tool for complex production optimization"],
    guideSlugs: ["format-and-minify-css-safely"],
  },
};
