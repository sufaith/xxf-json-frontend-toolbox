import type { ToolDefinition } from "./tools";
import type { ToolEditorial } from "./tool-editorial";
import type { ToolExample } from "./tool-examples";
import type { ToolVerification } from "./tool-verification";
import type { Guide } from "./guides";

const utfRefs = [
  {
    title: "TextDecoder options and invalid byte handling",
    publisher: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/API/TextDecoder/TextDecoder",
  },
  {
    title: "TextEncoder.encode()",
    publisher: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/API/TextEncoder/encode",
  },
];
const configRefs = [
  {
    title: "Properties.load(Reader)",
    publisher: "Oracle Java SE",
    url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Properties.html#load(java.io.Reader)",
  },
  { title: "YAML 1.2.2 specification", publisher: "YAML", url: "https://yaml.org/spec/1.2.2/" },
];
const utfGuide = "decode-utf-8-hex-to-text";
const configGuide = "convert-application-properties-to-yaml";
const hex = "41 C3 A9 E4 B8 AD F0 9F 9A 80";
const config = "server.port=8080\napp.name=demo\napp.code=007\napp.enabled=true";
const published = "2026-12-22";
const local = {
  question: "Where does conversion happen?",
  answer:
    "Conversion runs in this browser tab. Use redacted test data and keep passwords, tokens and private configuration out of the editor.",
};

export const converterTools: ToolDefinition[] = [
  {
    slug: "utf-8-decoder",
    name: "UTF-8 Decoder & Encoder",
    kind: "local-converter",
    category: "Encoding",
    eyebrow: "Read UTF-8 bytes",
    published,
    contentUpdated: published,
    seoTitle: "UTF-8 Decoder Online – Hex to Text & UTF-8 Encoder",
    description:
      "Decode hex, decimal or percent-escaped UTF-8 bytes to text. Swap directions to encode text and count bytes.",
    seoDescription:
      "Decode UTF-8 hex bytes to text online or encode text as hex, decimal or %HH bytes. Inspect invalid sequences and compare byte and code point counts locally.",
    keywords: [
      "utf-8 decoder",
      "utf8 decoder online",
      "utf-8 decoder to text",
      "utf-8 encoder",
      "hex to text",
      "convert to utf-8",
      "utf8 encoding online",
      "utf 8 decoder online converter",
    ],
    inputLabel: "UTF-8 bytes",
    outputLabel: "Decoded text",
    action: "Decode bytes",
    sample: hex,
    fileExtension: "txt",
    faq: [
      {
        question: "How do I decode UTF-8 hex to text?",
        answer:
          "Choose Decode bytes and Hex. Paste contiguous pairs such as C3A9, spaced pairs such as C3 A9 or prefixed bytes such as 0xC3, 0xA9. All three spell é.",
      },
      {
        question: "Can I convert text to UTF-8 bytes?",
        answer:
          "Choose Encode text and enter the original characters. Select Hex, Decimal or %HH, then copy the byte list. Download TXT saves the visible representation.",
      },
      {
        question: "Why does C3 fail on its own?",
        answer:
          "C3 starts a two-byte sequence. Try C3 A9 for é. The decoder rejects incomplete sequences so a broken byte does not silently become a replacement character.",
      },
      {
        question: "Can I paste a full URL?",
        answer:
          "Use URL Encoder & Decoder for a mixed URL component. The %HH option expects every byte to be escaped, including ordinary letters.",
      },
      local,
    ],
  },
  {
    slug: "properties-to-yaml",
    name: "Properties to YAML Converter",
    kind: "local-converter",
    category: "Data",
    eyebrow: "Convert Java configuration",
    published,
    contentUpdated: published,
    seoTitle: "Properties to YAML Converter – Java & Spring Boot",
    description:
      "Convert Java .properties to YAML. Expand dotted keys or keep them flat and catch conflicting entries before download.",
    seoDescription:
      "Convert application.properties to YAML online. Preview nested or flat keys, preserve leading zeros and string values, and download application.yaml locally.",
    keywords: [
      "properties to yaml",
      "convert properties to yaml online tool",
      "properties to yaml conversion online",
      "properties to yaml online converter",
      "application.properties to application.yml",
      "spring boot properties to yml",
      "java properties converter",
    ],
    inputLabel: "Java .properties",
    outputLabel: "YAML output",
    action: "Convert to YAML",
    sample: config,
    fileExtension: "yaml",
    faq: [
      {
        question: "How can I convert application.properties to application.yml?",
        answer:
          "Paste a redacted properties file, choose Nested keys and inspect the indentation. Download YAML saves application.yaml. Use the filename expected by your project and test binding in a development profile.",
      },
      {
        question: "Why are numbers and booleans quoted?",
        answer:
          "Java properties contain strings. Quoting keeps 007, true and null as text. Review application-specific types before changing them.",
      },
      {
        question: "What if a key is also a parent?",
        answer:
          "The entries app=demo and app.port=8080 cannot share one nested app node. Choose Flat keys to keep the two names separate. Exact duplicate keys always stop conversion.",
      },
      {
        question: "Are Spring Boot lists and profiles supported?",
        answer:
          "Bracket indexes remain part of each key. Comments are skipped, including profile document markers. Convert each document separately and review list binding, placeholders and overrides in your application.",
      },
      local,
    ],
  },
];

export const converterExamples: Record<string, ToolExample> = {
  "utf-8-decoder": {
    scenario: "Decode the included hex string and swap the result back to bytes",
    observation: "Aé中🚀 uses four code points and ten bytes. The final four bytes belong to the rocket",
  },
  "properties-to-yaml": {
    scenario: "Compare the sample server and app settings in Nested keys and Flat keys",
    observation: "All four values remain strings. In particular the two leading zeros in 007 survive both layouts",
  },
};
export const converterVerification: Record<string, ToolVerification> = {
  "utf-8-decoder": {
    reviewed: published,
    level: "Automated",
    method:
      "Decode the published hex example and round-trip text, a leading BOM and emoji in each byte notation. Reject malformed UTF-8.",
    invariant: "Valid input bytes must survive conversion to text and back without loss.",
    boundary: "The input is a byte list. No source charset detection or repair is attempted.",
  },
  "properties-to-yaml": {
    reviewed: published,
    level: "Automated",
    method:
      "Reload generated YAML and compare the strings with fixtures for dotted keys, escapes, continuation lines, duplicates and collisions.",
    invariant: "Each accepted key has one string value in the selected layout.",
    boundary:
      "Comments and document separators are skipped. Indexed names stay literal and the tool does not run Spring.",
  },
};
export const converterEditorial: Record<string, ToolEditorial> = {
  "utf-8-decoder": {
    overview: [
      "The same byte can be written as 41 in hexadecimal, 65 in decimal or %41 in a percent-escaped byte list. Choose the notation before decoding. This editor uses UTF-8 for all three.",
      "Select Use sample for a four-character example. Swap input and result to reverse the conversion, then change the output notation to compare byte lists.",
    ],
    steps: [
      "Select Decode bytes or Encode text",
      "Choose the byte notation and paste your input",
      "Check the counts, then copy the result or download TXT",
    ],
    useCases: [
      "Read a hex dump from a log",
      "Check a multibyte character in an API payload",
      "Compare decimal bytes with escaped bytes",
    ],
    notes: [
      "A leading byte order mark is preserved and counted",
      "Inputs and encoded byte lists are limited to 200,000 characters",
      "A code point count can differ from the number of visible characters",
    ],
    guideSlugs: [utfGuide, "count-words-unicode-characters-and-utf8-bytes"],
    references: utfRefs,
    sections: [
      {
        id: "hex-to-text",
        heading: "Read a UTF-8 byte sequence",
        paragraphs: [
          "The first byte below represents A. The next two spell é, and the final four encode a single emoji. Delete the final byte to see a decoding error.",
        ],
        codeBlocks: [{ label: "Hex → text", code: "41 C3 A9 F0 9F 9A 80 → Aé🚀" }],
        toolSlugs: ["word-counter"],
      },
      {
        id: "byte-format",
        heading: "Choose the correct decoder",
        paragraphs: [
          "Use %HH for a list like %C3%A9. For caf%C3%A9 use the URL tool because the first three letters are plain text. For a string like w6k= choose Base64.",
        ],
        toolSlugs: ["url-encoder-decoder", "base64-encoder-decoder"],
      },
    ],
  },
  "properties-to-yaml": {
    overview: [
      "A dot in a Java properties key is part of its name. Nested keys interprets each dot as a level in a YAML mapping. Choose Flat keys for a file that needs literal dotted names.",
      "The converter reads text and supports equals, colon and whitespace separators. It handles escaped separators, Unicode escapes and continued lines. Review the generated YAML before using it in an application.",
    ],
    steps: [
      "Paste one redacted properties document",
      "Compare nested and flat keys and fix duplicate entries",
      "Download application.yaml and test the configuration locally",
    ],
    useCases: [
      "Move application.properties settings into YAML",
      "Keep postal codes and feature flags as strings",
      "Find conflicting paths before a migration",
    ],
    notes: [
      "Only the first 5,000 entries and up to 32 path levels are supported. Larger inputs are rejected",
      "Input is limited to 200,000 characters",
      "Remove secrets and split multi-document files before converting",
    ],
    guideSlugs: [configGuide, "json-vs-yaml-for-configuration"],
    references: configRefs,
    sections: [
      {
        id: "nested-properties",
        heading: "Turn a dotted key into a YAML mapping",
        paragraphs: [
          "Choose Nested keys to place port under server. Choose Flat keys to keep server.port as one name. In either case the value remains a string.",
        ],
        codeBlocks: [{ label: "Nested output for server.port=8080", code: "server:\n  port: '8080'" }],
        toolSlugs: ["yaml-to-json"],
      },
      {
        id: "properties-values",
        heading: "Check empty values and placeholders",
        paragraphs: [
          "An empty assignment becomes an empty string. A placeholder such as ${PORT} remains text. This browser editor does not read environment variables or evaluate expressions.",
        ],
        toolSlugs: ["json-to-yaml"],
      },
    ],
  },
};

export const converterResults = {
  "utf-8-decoder": "Aé中🚀",
  "properties-to-yaml": "server:\n  port: '8080'\napp:\n  name: 'demo'\n  code: '007'\n  enabled: 'true'\n",
};

export const converterGuides: Guide[] = [
  {
    slug: utfGuide,
    title: "How to Decode UTF-8 Hex Bytes to Text",
    topic: "Web platform",
    published,
    updated: published,
    readTime: "2 min read",
    description:
      "Decode hex, decimal and percent-escaped byte lists. Check an emoji byte by byte and diagnose incomplete UTF-8 input with a reproducible example.",
    summary:
      "Take a short byte sequence from a log, identify its notation and decode it. A round trip lets you check that every byte survived, including an invisible leading byte order mark.",
    references: utfRefs,
    relatedTools: ["utf-8-decoder", "url-encoder-decoder", "word-counter"],
    relatedGuides: ["frontend-encoding-cheat-sheet", "count-words-unicode-characters-and-utf8-bytes"],
    sections: [
      {
        heading: "Identify what the numbers mean",
        paragraphs: [
          "The sequence 41 42 is ambiguous. As hex it produces AB. As decimal it produces a closing parenthesis and an asterisk. Both sequences are valid UTF-8, so check how your log or debugger printed the bytes before choosing a mode.",
          "Try each representation of é below. For the last example every byte is percent escaped. If your input mixes plain letters and escapes, use the URL decoder for the component instead.",
        ],
        codeBlocks: [{ label: "Three byte lists for é", code: "Hex      C3 A9\nDecimal  195 169\n%HH      %C3%A9" }],
        toolLinks: [
          { slug: "utf-8-decoder", label: "Decode UTF-8 bytes to text" },
          { slug: "url-encoder-decoder", label: "Decode a URL component" },
        ],
      },
      {
        heading: "Reproduce the ten-byte example",
        paragraphs: [
          "Choose Decode bytes and Hex, then select Use sample. A uses one byte, é uses two, 中 uses three and 🚀 uses four. The output shows ten bytes and four code points. Swap input and result to check the hex pairs again.",
          "A visual character can contain more than one code point. Compare the precomposed é with a plain e followed by a combining accent in the character counter.",
        ],
        codeBlocks: [
          { label: "Hex input", code: hex },
          { label: "Expected text", code: converterResults["utf-8-decoder"] },
        ],
        toolLinks: [{ slug: "word-counter", label: "Compare graphemes, code points and bytes" }],
      },
      {
        heading: "Find a broken sequence",
        paragraphs: [
          "Remove 80 from the end of the example. The remaining F0 9F 9A cannot finish the rocket. Restore the missing byte from the source. Guessing a byte can yield a different character even if decoding succeeds.",
          "If EF BB BF appears first, the decoder preserves the initial byte order mark. A visually empty prefix can explain an unexpected three-byte difference. Swap back to Hex to see it.",
        ],
      },
    ],
  },
  {
    slug: configGuide,
    title: "How to Convert application.properties to YAML for Spring Boot",
    topic: "Data formats",
    published,
    updated: published,
    readTime: "2 min read",
    description:
      "Turn Java properties into YAML, compare dotted and nested keys, resolve conflicting paths and check quoted strings before testing a Spring Boot configuration.",
    summary:
      "Start with one redacted properties document. Decide how to map dots, verify string values such as 007, and test the result in a separate development profile.",
    references: [
      ...configRefs,
      {
        title: "Externalized Configuration",
        publisher: "Spring Boot",
        url: "https://docs.spring.io/spring-boot/reference/features/external-config.html",
      },
    ],
    relatedTools: ["properties-to-yaml", "yaml-to-json", "json-to-yaml"],
    relatedGuides: ["json-vs-yaml-for-configuration", "how-to-format-and-validate-json"],
    sections: [
      {
        heading: "Choose a key layout",
        paragraphs: [
          "Select Use sample in Properties to YAML. In Nested keys, the last three entries share a parent named app. Flat keys gives you four independent names. Choose the structure expected by the code that reads the file.",
          "A backslash before a separator belongs to properties syntax. Dots in the decoded key are still split in Nested keys. If a map key must include a literal dot, compare the flat output.",
        ],
        codeBlocks: [
          { label: "application.properties", code: config },
          { label: "application.yaml · nested", code: converterResults["properties-to-yaml"] },
        ],
        toolLinks: [{ slug: "properties-to-yaml", label: "Convert application.properties to YAML" }],
      },
      {
        heading: "Resolve a parent and child conflict",
        paragraphs: [
          "Append app=demo to the example. A nested app node cannot also store a single string. The converter points to the conflicting line. Use Flat keys to inspect both names or rename the scalar in the source if you control the configuration contract.",
          "An exact duplicate, such as two app.code assignments, remains ambiguous in both layouts. Check which setting belongs to each environment and separate the source files before continuing.",
        ],
      },
      {
        heading: "Check strings before deployment",
        paragraphs: [
          "Copy the nested output into YAML to JSON. Look for a string containing 007, including both zeros. Check the port and enabled flag too. Decide which values should be typed by your application.",
          "Download the YAML and review it in an isolated development profile. Confirm the actual port, feature flag and identifier after binding. Recreate any document boundaries, comments and environment overrides deliberately. Bracketed indexes need separate review because this converter keeps them in the key.",
        ],
        codeBlocks: [
          { label: "Expected app fields after YAML to JSON", code: '{"name":"demo","code":"007","enabled":"true"}' },
        ],
        toolLinks: [{ slug: "yaml-to-json", label: "Check the YAML scalar types in JSON" }],
      },
    ],
  },
];
