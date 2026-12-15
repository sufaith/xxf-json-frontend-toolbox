type GuideUpdate = { title: string; description: string; summary: string; relatedGuides: string[]; toolLinks: Array<{ slug: string; label: string }> };

export const guideUpdates: Record<string, GuideUpdate> = {
  "how-to-format-and-validate-json": {
    "title": "How to Format and Validate JSON: Errors and Safe Workflow",
    "description": "Format JSON, fix common syntax errors and compare parsed values. Learn when duplicate keys, large numbers and schema checks need separate review.",
    "summary": "Parse the complete document before formatting it. Fix the first syntax error, inspect the structure, then check field requirements separately. Keep the original when duplicate keys, large numbers or exact bytes matter.",
    "relatedGuides": [
      "json-to-typescript-workflow",
      "convert-json-and-csv-safely"
    ],
    "toolLinks": [
      {
        "slug": "json-formatter",
        "label": "Pretty-print the JSON sample"
      },
      {
        "slug": "json-validator",
        "label": "Check syntax and structure"
      }
    ]
  },
  "json-to-typescript-workflow": {
    "title": "JSON to TypeScript: Interfaces, Nulls and Runtime Validation",
    "description": "Generate TypeScript interfaces from JSON, review optional fields and empty arrays, and add runtime validation instead of trusting a sample as a contract.",
    "summary": "Treat generated interfaces as a draft from one sample. Confirm missing and nullable fields against the API contract, compile the declarations, and use runtime validation for untrusted responses.",
    "relatedGuides": [
      "how-to-format-and-validate-json",
      "debug-jwt-tokens-safely"
    ],
    "toolLinks": [
      {
        "slug": "json-to-typescript",
        "label": "Generate interfaces from the sample"
      },
      {
        "slug": "json-to-zod",
        "label": "Draft a runtime validation schema"
      }
    ]
  },
  "json-vs-yaml-for-configuration": {
    "title": "JSON vs YAML for Configuration: Types and Conversion",
    "description": "Compare JSON and YAML for configuration. Test quoted strings, scalar types, comments and round trips before replacing a deployment or application config.",
    "summary": "Choose the format your application accepts and your team can maintain. Quote identifiers that must stay strings and compare parsed values after conversion. JSON cannot preserve YAML comments or anchor names.",
    "relatedGuides": [
      "convert-json-and-csv-safely",
      "map-json-and-xml-without-losing-meaning"
    ],
    "toolLinks": [
      {
        "slug": "yaml-to-json",
        "label": "Inspect resolved YAML values"
      },
      {
        "slug": "json-to-yaml",
        "label": "Convert JSON configuration to YAML"
      }
    ]
  },
  "convert-json-and-csv-safely": {
    "title": "JSON to CSV and Back: Headers, Nested Data and Quoting",
    "description": "Convert JSON and CSV without broken rows. Work through quoted commas, nested cells, missing values and spreadsheet type changes with reproducible examples.",
    "summary": "Use an array of records for CSV export and a clear header row for import. Let a CSV parser handle quoted commas and line breaks. Review nested cells, null values and spreadsheet type inference before relying on a round trip.",
    "relatedGuides": [
      "how-to-format-and-validate-json",
      "json-vs-yaml-for-configuration"
    ],
    "toolLinks": [
      {
        "slug": "json-to-csv",
        "label": "Export the JSON records as CSV"
      },
      {
        "slug": "csv-to-json",
        "label": "Read the CSV rows as JSON"
      }
    ]
  },
  "frontend-encoding-cheat-sheet": {
    "title": "URL Encoding vs Base64 vs HTML Entities: A Practical Guide",
    "description": "Choose URL encoding, Base64 or HTML entities for the destination. Compare Unicode handling, query values and repeated encoding with worked examples.",
    "summary": "Choose encoding for the destination: percent encoding for URL components, Base64 for byte-to-text transport and HTML escaping for text contexts. None of these replaces encryption, authorization or validation.",
    "relatedGuides": [
      "debug-jwt-tokens-safely",
      "diagnose-http-redirect-chains"
    ],
    "toolLinks": [
      {
        "slug": "url-encoder-decoder",
        "label": "Encode an individual query value"
      },
      {
        "slug": "base64-encoder-decoder",
        "label": "Compare UTF-8 Base64 output"
      },
      {
        "slug": "html-entities",
        "label": "Escape the HTML text example"
      }
    ]
  },
  "debug-jwt-tokens-safely": {
    "title": "How to Decode a JWT: Claims, Expiry and Verification",
    "description": "Inspect JWT headers, payloads and expiry timestamps locally. Understand Base64URL decoding and the verification checks needed before trusting token claims.",
    "summary": "Decoding makes a JWT readable; it does not establish validity. Inspect the header and claims, interpret time claims as seconds, and verify the signature and claim policy in the application before granting access.",
    "relatedGuides": [
      "unix-timestamps-without-timezone-bugs",
      "frontend-encoding-cheat-sheet"
    ],
    "toolLinks": [
      {
        "slug": "jwt-decoder",
        "label": "Inspect the demonstration token"
      },
      {
        "slug": "unix-timestamp-converter",
        "label": "Read a claim timestamp as UTC"
      }
    ]
  },
  "diagnose-http-redirect-chains": {
    "title": "How to Test a 301 Redirect and Find Extra Hops",
    "description": "Follow a real www redirect, check for lost query parameters and tell a direct 301 from a chain that ends on the wrong page. Includes a curl example.",
    "summary": "Write down the destination before you run the test. Check three things independently. Did the old URL send a 301? Did it point directly to the replacement? Did that page return the content you expected?",
    "relatedGuides": [
      "frontend-encoding-cheat-sheet",
      "understand-m3u8-hls-playback"
    ],
    "toolLinks": [
      {
        "slug": "redirect-checker",
        "label": "Test your 301 with the redirect chain checker"
      },
      {
        "slug": "url-parser",
        "label": "Inspect the destination query parameters"
      }
    ]
  },
  "map-json-and-xml-without-losing-meaning": {
    "title": "JSON and XML Conversion: Attributes, Arrays and Namespaces",
    "description": "Map JSON and XML deliberately. Review attribute prefixes, repeated elements, empty values, namespaces and mixed content before using a generic converter.",
    "summary": "There is no universal lossless JSON/XML mapping. Decide the root, attribute and repeated-element conventions first, then test a representative document against the destination contract. Keep the source when order or mixed content matters.",
    "relatedGuides": [
      "json-vs-yaml-for-configuration",
      "convert-json-and-csv-safely"
    ],
    "toolLinks": [
      {
        "slug": "xml-to-json",
        "label": "Inspect XML attributes and elements"
      },
      {
        "slug": "json-to-xml",
        "label": "Review the JSON-to-XML mapping"
      }
    ]
  },
  "unix-timestamps-without-timezone-bugs": {
    "title": "Unix Timestamps: Seconds, Milliseconds and Timezones",
    "description": "Convert epoch seconds and milliseconds without timezone mistakes. Compare UTC and local dates and recognize ambiguous date strings and unit-detection limits.",
    "summary": "Confirm the unit before interpreting an epoch value. Seconds and milliseconds can represent the same instant, while UTC and local time are different displays. Use an explicit offset for exchanged date strings.",
    "relatedGuides": [
      "debug-jwt-tokens-safely",
      "sha256-hashes-and-random-uuids"
    ],
    "toolLinks": [
      {
        "slug": "unix-timestamp-converter",
        "label": "Compare seconds and milliseconds"
      },
      {
        "slug": "jwt-decoder",
        "label": "Inspect raw JWT time claims"
      }
    ]
  },
  "sha256-hashes-and-random-uuids": {
    "title": "SHA-256 vs UUID v4: Hashes, Checksums and Random IDs",
    "description": "Choose SHA-256 for deterministic byte comparisons or UUID v4 for random record IDs. Test text encoding, line endings and UUID version assumptions.",
    "summary": "Use a hash to compare exact input bytes and a random UUID to name a record independently of its content. Agree on preprocessing before comparing digests. Neither value replaces an application permission check.",
    "relatedGuides": [
      "frontend-encoding-cheat-sheet",
      "how-to-format-and-validate-json"
    ],
    "toolLinks": [
      {
        "slug": "sha256-hash",
        "label": "Hash the exact sample text"
      },
      {
        "slug": "uuid-generator",
        "label": "Generate UUID v4 record identifiers"
      }
    ]
  },
  "prepare-images-for-the-web": {
    "title": "Compress Web Images: JPG, PNG, WebP and Dimensions",
    "description": "Choose image format, dimensions and quality for the destination. Compare actual file sizes, inspect transparency and prepare collages without guessing savings.",
    "summary": "Choose dimensions for the display first, then compare formats and quality using actual output bytes and a visual check. Keep originals, inspect transparency, and export a collage before compressing a copy.",
    "relatedGuides": [
      "understand-m3u8-hls-playback",
      "format-and-minify-css-safely"
    ],
    "toolLinks": [
      {
        "slug": "image-compressor",
        "label": "Compare image sizes and formats"
      },
      {
        "slug": "photo-collage-maker",
        "label": "Arrange photos before the final export"
      }
    ]
  },
  "understand-m3u8-hls-playback": {
    "title": "M3U8 and HLS Playback: Playlists, CORS and Segment Errors",
    "description": "Troubleshoot M3U8 playback by following playlists, segments and keys. Check paths, codecs, CORS and hosting when a stream loads but does not play.",
    "summary": "Follow the first failed dependency: master playlist, media playlist, segment or key. Check its resolved URL and response before changing the player. A playlist alone is not a video, and one rendition is not an adaptive bitrate ladder.",
    "relatedGuides": [
      "diagnose-http-redirect-chains",
      "prepare-images-for-the-web"
    ],
    "toolLinks": [
      {
        "slug": "m3u8-player",
        "label": "Test a hosted M3U8 playlist"
      },
      {
        "slug": "video-to-m3u8",
        "label": "Create a local HLS test package"
      }
    ]
  },
  "format-and-minify-css-safely": {
    "title": "CSS Formatting and Minification: Strings, Tokens and Limits",
    "description": "Format simple CSS for inspection and understand where regex minification can change meaning. Test strings, custom properties and data URLs before delivery.",
    "summary": "Use text formatting for a snippet you can inspect directly. Quoted content, custom properties and data URLs need grammar-aware handling, so choose a parser-based tool for production optimization. Color conversion does not measure contrast.",
    "relatedGuides": [
      "prepare-images-for-the-web",
      "frontend-encoding-cheat-sheet"
    ],
    "toolLinks": [
      {
        "slug": "css-formatter-minifier",
        "label": "Inspect a simple CSS snippet"
      },
      {
        "slug": "color-converter",
        "label": "Compare HEX, RGB and HSL values"
      }
    ]
  }
};
