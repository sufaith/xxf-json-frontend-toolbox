import type { ToolDefinition } from "./tools";
import type { ToolEditorial } from "./tool-editorial";
import type { ToolExample } from "./tool-examples";
import type { ToolVerification } from "./tool-verification";
import type { Guide } from "./guides";

const uuidRefs = [
  {
    title: "RFC 9562 — Universally Unique IDentifiers",
    publisher: "RFC Editor",
    url: "https://www.rfc-editor.org/rfc/rfc9562.html",
  },
];
const imageRefs = [
  {
    title: "Data URLs",
    publisher: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Schemes/data",
  },
  {
    title: "FileReader.readAsDataURL()",
    publisher: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL",
  },
];
const idGuide = "check-uuid-version-and-timestamp";
const imgGuide = "convert-images-to-base64-data-urls";
const published = "2026-12-22";
const id4 = "550e8400-e29b-41d4-a716-446655440000";
const id7 = "018bcfe5-6800-7000-8000-000000000001";
const sample = [id4, id7, id4.toUpperCase()].join("\n");
const local = {
  question: "Where does processing happen?",
  answer:
    "Your browser processes the input in this tab. XXF does not upload it for conversion. Use a non-sensitive example when sharing results.",
};

export const utilityTools: ToolDefinition[] = [
  {
    slug: "uuid-validator",
    name: "UUID Validator",
    category: "Frontend",
    eyebrow: "Check existing IDs",
    published,
    contentUpdated: published,
    description:
      "Check UUIDs or GUIDs in bulk. Inspect versions, find duplicate lines and read UUID v7 timestamps in UTC.",
    seoTitle: "UUID Validator – Check GUIDs, Versions & v7 Timestamps",
    seoDescription:
      "Validate up to 1,000 UUIDs online. Check GUID format, version and variant, find duplicates and read UUID v7 timestamps. Copy or download the local report.",
    keywords: [
      "uuid validator",
      "uuid lookup",
      "guid validator",
      "uuid checker online",
      "check uuid version",
      "uuid v7 timestamp",
      "bulk uuid validator",
      "uuid duplicate checker",
    ],
    inputLabel: "UUIDs, one per line",
    outputLabel: "UUID report",
    action: "Check UUIDs",
    sample,
    fileExtension: "txt",
    faq: [
      {
        question: "What does a UUID lookup reveal?",
        answer:
          "The checker reads the text layout, variant and version. For version 7 it interprets the time field as UTC. It cannot identify an owner, look up a database record or confirm that an ID was issued.",
      },
      {
        question: "Can I check a GUID in braces?",
        answer:
          "Remove the surrounding braces or urn:uuid: prefix. This tool accepts a hyphenated 8-4-4-4-12 value on each line. Uppercase and lowercase hex digits are equivalent.",
      },
      {
        question: "Why are duplicates included in the passed count?",
        answer:
          "Each line is checked separately. A repeated UUID can pass the layout check. The duplicate count tracks additional occurrences and points back to the first line.",
      },
      {
        question: "Why is there no creation time for UUID v4?",
        answer:
          "Version 4 has no timestamp field. Version 7 includes a Unix millisecond field that can be displayed as a UTC date.",
      },
      local,
    ],
  },
  {
    slug: "image-to-base64",
    kind: "image-base64",
    category: "Image",
    name: "Image to Base64",
    eyebrow: "Convert image bytes",
    published,
    contentUpdated: published,
    description: "Convert PNG, JPEG, WebP or GIF to Base64 and decode an image data URL with a local preview.",
    seoTitle: "Image to Base64 Converter – Preview & Decode Images",
    seoDescription:
      "Convert an image to a Base64 string or a data URL online. Decode Base64 to PNG, JPEG, GIF or WebP, check dimensions and download the original image bytes.",
    keywords: [
      "image to base64",
      "base64 image",
      "base64 to image",
      "base64 image decoder",
      "png to base64",
      "jpg to base64",
      "image data url generator",
      "image to data uri",
    ],
    inputLabel: "Image or Base64",
    outputLabel: "Converted image",
    action: "Convert image",
    sample: "",
    fileExtension: "txt",
    usesInput: false,
    faq: [
      {
        question: "How do I convert PNG to Base64?",
        answer:
          "Select Choose image, open a PNG and check the preview. Choose Data URL for a complete image source or Raw Base64 for a field that expects only the encoded bytes.",
      },
      {
        question: "How do I decode Base64 to an image?",
        answer:
          "Select Base64 to image. Paste standard Base64 or a complete supported image data URL, select Decode image and check the preview before downloading.",
      },
      {
        question: "Does converting to Base64 compress the image?",
        answer:
          "No. The output represents the same file bytes using more characters. Resize or compress the image first if the result must fit a size limit.",
      },
      {
        question: "Which images can I preview?",
        answer:
          "The tool accepts one PNG, JPEG, WebP or GIF up to 2 MiB and 16 megapixels. SVG, PDF, HTML and remote image URLs are outside this tool’s scope.",
      },
      local,
    ],
  },
];
export const utilityResults = {
  "uuid-validator":
    "3 passed · 0 flagged · 1 duplicate\n\nLine 1 · UUID v4 · RFC variant\n" +
    id4 +
    "\n\nLine 2 · UUID v7 · RFC variant · 2023-11-14T22:13:20.000Z\n" +
    id7 +
    "\n\nLine 3 · UUID v4 · RFC variant · duplicate of line 1\n" +
    id4,
};
export const utilityExamples: Record<string, ToolExample> = {
  "uuid-validator": {
    scenario: "Check three IDs copied from two systems",
    observation: "The third entry repeats line 1 in uppercase. Only line 2 contains a version 7 timestamp.",
  },
  "image-to-base64": {
    scenario: "Choose Use sample PNG, then switch between Data URL and Raw Base64",
    observation:
      "The 320 × 320 PNG contains 1,882 bytes. Its Base64 payload has 2,512 characters. The complete data URL has 2,534 characters.",
  },
};
export const utilityVerification: Record<string, ToolVerification> = {
  "uuid-validator": {
    reviewed: published,
    level: "Automated",
    method:
      "Compare the three-line sample against a saved report and exercise variant errors, special values and a fixed millisecond timestamp.",
    invariant: "Changing hexadecimal case does not change the version or hide a duplicate.",
    boundary: "A layout check cannot confirm uniqueness outside the input or verify how an identifier was generated.",
  },
  "image-to-base64": {
    reviewed: published,
    level: "Automated",
    method:
      "Encode the committed PNG, decode both text forms, compare every byte and reject mismatched media types and oversized inputs.",
    invariant: "A successful round trip preserves the entire original image file.",
    boundary: "An image signature identifies a candidate format. The browser must also be able to decode the file.",
  },
};
export const utilityEditorial: Record<string, ToolEditorial> = {
  "uuid-validator": {
    overview: [
      "Paste one existing UUID per line to see its version and find repeats. The report preserves source line numbers, skips blank lines and displays IDs in lowercase.",
      "A pass means the value has the accepted text layout and version or is a recognized special value. The duplicate count is independent of format. Only version 7 receives a timestamp here.",
    ],
    steps: [
      "Paste up to 1,000 hyphenated IDs, one per line",
      "Review flagged rows and duplicates separately",
      "Copy or download the text report with source line numbers",
    ],
    useCases: [
      "Check GUIDs before importing records",
      "Spot repeated IDs across batches",
      "Read the UTC time field in a UUID v7",
    ],
    notes: [
      "Braces, compact forms and URN prefixes are excluded",
      "The input limit is 100,000 characters",
      "Nil and Max are special UUIDs. Confirm whether your application permits them",
    ],
    guideSlugs: [idGuide, "sha256-hashes-and-random-uuids"],
    references: uuidRefs,
    sections: [
      {
        id: "check-guid",
        heading: "Check an existing UUID or generate a new one",
        paragraphs: [
          "For a standard UUID, check for 32 hex digits arranged in five groups. The first digit of group three marks the version for the RFC variant. This sample is version 4.",
        ],
        codeBlocks: [{ label: "Example UUID v4", code: id4 }],
        toolSlugs: ["uuid-generator"],
      },
      {
        id: "v7-date",
        heading: "Read a UUID v7 timestamp",
        paragraphs: [
          "The first 12 hex digits in this example encode 1700000000000 milliseconds since the Unix epoch. The UTC date is a field in the ID. Check it against an independent event log before using it as a creation date.",
        ],
        codeBlocks: [{ label: "Example UUID v7", code: id7 }],
        toolSlugs: ["unix-timestamp-converter"],
      },
    ],
  },
  "image-to-base64": {
    overview: [
      "Use Data URL when a field expects a complete image source. Use Raw Base64 when the recipient supplies the media type separately. The preview and byte count let you check the file before copying it.",
      "To reverse the conversion, switch to Base64 to image. The current output fills the input automatically. Select Decode image to inspect the result and download the file.",
    ],
    steps: [
      "Choose a local image or paste an encoded image in reverse mode",
      "Compare the preview, detected format and dimensions",
      "Copy the required text form or download the decoded image",
    ],
    useCases: [
      "Create a data URL for a small icon",
      "Check the bytes in a JSON image field",
      "Recover a local image from an encoded string",
    ],
    notes: [
      "File metadata survives conversion",
      "Only standard Base64 and supported raster image data URLs are accepted",
      "The text input limit is 3 million characters",
    ],
    guideSlugs: [imgGuide, "prepare-images-for-the-web"],
    references: imageRefs,
    sections: [
      {
        id: "raw-or-url",
        heading: "Choose raw Base64 or a data URL",
        paragraphs: [
          "A PNG data URL starts with data:image/png;base64, followed by the encoded file. Raw Base64 omits the entire prefix. A text decoder expects UTF-8, so it can fail on valid binary image bytes.",
        ],
        toolSlugs: ["base64-encoder-decoder"],
      },
      {
        id: "size",
        heading: "Reduce the encoded size",
        paragraphs: [
          "Every three input bytes use four Base64 characters, with padding for the final group when needed. If the source is too large, compress it first and compare the new character count.",
        ],
        toolSlugs: ["image-compressor"],
      },
    ],
  },
};

export const utilityGuides: Guide[] = [
  {
    slug: idGuide,
    title: "How to Check a UUID Version, Find Duplicates and Read UUID v7 Time",
    topic: "Web platform",
    published,
    updated: published,
    readTime: "2 min read",
    description:
      "Check a batch of GUIDs for repeated values, inspect the version and variant, and compare a UUID v7 timestamp with Unix milliseconds using a worked example.",
    summary:
      "Start with the hyphenated value. For the RFC variant, the first digit of the third group gives the version. Version 7 carries a millisecond timestamp. Version 4 has no embedded creation date.",
    relatedTools: ["uuid-validator", "uuid-generator", "unix-timestamp-converter"],
    relatedGuides: ["sha256-hashes-and-random-uuids", "how-to-format-and-validate-json"],
    references: uuidRefs,
    sections: [
      {
        heading: "Check three rows before importing records",
        paragraphs: [
          "Suppose two systems export the same identifier in different cases. Paste these three lines into UUID Validator. All three pass the layout check. The last one repeats the first, so the report counts one duplicate.",
          "Copy the report before editing the source. The line numbers refer to the original input, including blank rows. Compare the associated records before deciding which one to keep.",
        ],
        codeBlocks: [{ label: "Sample batch", code: sample }],
        toolLinks: [{ slug: "uuid-validator", label: "Check UUIDs and find repeated lines" }],
      },
      {
        heading: "Read the version and variant together",
        paragraphs: [
          "In the first row the third group starts with 4 and the fourth starts with a. An 8, 9, a or b at the start of the fourth group identifies the RFC variant. For this layout the 4 is the version. The second row starts those groups with 7 and 8.",
          "Change the first digit of the fourth group to 7. The tool flags a different variant. Check your source format before changing real identifiers. Creating a new random ID would break references to an existing record.",
        ],
        toolLinks: [{ slug: "uuid-generator", label: "Generate a fresh UUID v4 batch for testing" }],
      },
      {
        heading: "Compare the timestamp with an event log",
        paragraphs: [
          "Join the first two groups of the second row. Interpreting those 12 hex digits as an integer gives 1700000000000 milliseconds. Paste that number into the timestamp converter and compare the UTC date.",
          "The ID records a time supplied by its generator. It cannot prove when a server accepted the record. If a log disagrees, check the unit and timezone before investigating clock differences.",
        ],
        codeBlocks: [
          { label: "Known UUID v7 example", code: "018bcfe56800 → 1700000000000 ms → 2023-11-14T22:13:20.000Z" },
        ],
        toolLinks: [{ slug: "unix-timestamp-converter", label: "Compare Unix milliseconds with UTC" }],
      },
    ],
  },
  {
    slug: imgGuide,
    title: "How to Convert an Image to Base64 and Back to a File",
    topic: "Images",
    published,
    updated: published,
    readTime: "2 min read",
    description:
      "Turn a local image into a data URL, compare its Base64 payload with the original file size and decode the string back into a downloadable image.",
    summary:
      "Choose a complete data URL for an image source or raw Base64 for an API field that already specifies the file type. Test the result by decoding it back to a local image.",
    relatedTools: ["image-to-base64", "base64-encoder-decoder", "image-compressor"],
    relatedGuides: ["prepare-images-for-the-web", "frontend-encoding-cheat-sheet"],
    references: imageRefs,
    sections: [
      {
        heading: "Measure the cost of embedding a PNG",
        paragraphs: [
          "Open Image to Base64 and select Use sample PNG. The QR image is 320 pixels square. Switch from Data URL to Raw Base64. The preview stays the same while the text loses its 22-character prefix.",
          "Divide the byte count by three, round up and multiply by four. This predicts the padded Base64 length. For a larger photo, resize or compress the original before repeating this measurement.",
        ],
        codeBlocks: [
          {
            label: "Included PNG · measured lengths",
            code: "1,882 bytes → 628 groups × 4 = 2,512 Base64 characters\n2,512 + 22 = 2,534 characters in the data URL",
          },
        ],
        toolLinks: [
          { slug: "image-to-base64", label: "Convert the sample PNG to Base64" },
          { slug: "image-compressor", label: "Reduce the source image size" },
        ],
      },
      {
        heading: "Choose the right text for the destination",
        paragraphs: [
          "For an HTML image source, copy the complete Data URL into the src attribute if the site permits data images. For a JSON field called imageBase64, check whether the API expects a separate media type. If it does, choose Raw Base64 and send the type in the field the API specifies.",
          "The comma separates the header from the payload. Avoid doubling the prefix when combining values from different systems. Encoding retains embedded metadata, so remove sensitive location information from the source before sharing.",
        ],
        codeBlocks: [{ label: "Prefix only · append the actual encoded bytes", code: "data:image/png;base64," }],
      },
      {
        heading: "Decode the string and check the file",
        paragraphs: [
          "Switch to Base64 to image and select Decode image. Confirm the dimensions, format and byte count, then download the image. If the declared type conflicts with the bytes, inspect the original export instead of guessing an extension.",
          "A string such as SGVsbG8= represents text. It has valid Base64 characters but no image header. Use the text decoder to read that example.",
        ],
        toolLinks: [{ slug: "base64-encoder-decoder", label: "Decode a UTF-8 text payload" }],
      },
    ],
  },
];
