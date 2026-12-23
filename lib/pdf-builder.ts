export type PdfPageSize = "fit" | "a4" | "letter";
export type PdfOrientation = "auto" | "portrait" | "landscape";
export type PdfMargin = "none" | "small" | "standard";

export type PdfImageInput = {
  jpegBytes: Uint8Array;
  width: number;
  height: number;
};

export type PdfLayoutOptions = {
  pageSize: PdfPageSize;
  orientation: PdfOrientation;
  margin: PdfMargin;
};

const PAGE_POINTS: Record<Exclude<PdfPageSize, "fit">, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

const MARGIN_POINTS: Record<PdfMargin, number> = {
  none: 0,
  small: 24,
  standard: 48,
};

export function pageDimensions(
  imageWidth: number,
  imageHeight: number,
  options: PdfLayoutOptions,
): { width: number; height: number; margin: number } {
  const safeW = Math.max(1, Math.round(imageWidth));
  const safeH = Math.max(1, Math.round(imageHeight));
  const margin = MARGIN_POINTS[options.margin];

  if (options.pageSize === "fit") {
    // 1 px = 0.75 pt (96 DPI to 72 pt/in)
    const ptW = Math.max(72, Number((safeW * 0.75).toFixed(2)));
    const ptH = Math.max(72, Number((safeH * 0.75).toFixed(2)));
    return { width: ptW + margin * 2, height: ptH + margin * 2, margin };
  }

  const [shortSide, longSide] = PAGE_POINTS[options.pageSize];
  const isLandscape =
    options.orientation === "landscape" ||
    (options.orientation === "auto" && safeW > safeH);

  return isLandscape
    ? { width: longSide, height: shortSide, margin }
    : { width: shortSide, height: longSide, margin };
}

export function fitImageRect(
  imageWidth: number,
  imageHeight: number,
  pageWidth: number,
  pageHeight: number,
  margin: number,
): { x: number; y: number; width: number; height: number } {
  const availW = Math.max(1, pageWidth - margin * 2);
  const availH = Math.max(1, pageHeight - margin * 2);
  const scale = Math.min(availW / Math.max(1, imageWidth), availH / Math.max(1, imageHeight));
  const drawW = Number((imageWidth * scale).toFixed(2));
  const drawH = Number((imageHeight * scale).toFixed(2));
  const x = Number(((pageWidth - drawW) / 2).toFixed(2));
  const y = Number(((pageHeight - drawH) / 2).toFixed(2));
  return { x, y, width: drawW, height: drawH };
}

export function parseJpegDimensions(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 4 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1];
    if (marker === 0xd9 || marker === 0xda) break;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
      offset += 2;
      continue;
    }
    const segmentLength = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (segmentLength < 2 || offset + 2 + segmentLength > bytes.length) break;
    const isSof =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf);
    if (isSof && offset + 8 < bytes.length) {
      const height = (bytes[offset + 5] << 8) | bytes[offset + 6];
      const width = (bytes[offset + 7] << 8) | bytes[offset + 8];
      if (width > 0 && height > 0) return { width, height };
    }
    offset += 2 + segmentLength;
  }
  return null;
}

const encoder = new TextEncoder();

function ascii(text: string): Uint8Array {
  return encoder.encode(text);
}

function concatBytes(chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const result = new Uint8Array(total);
  let pos = 0;
  for (const chunk of chunks) {
    result.set(chunk, pos);
    pos += chunk.length;
  }
  return result;
}

/**
 * Builds a valid PDF 1.4 document embedding one JPEG image per page using /DCTDecode.
 * Runs 100% locally in the browser or Node with zero external dependencies.
 */
export function buildImagePdf(images: PdfImageInput[], options: PdfLayoutOptions): Uint8Array {
  if (!images.length) {
    throw new Error("Add at least one image before creating a PDF.");
  }

  // Object numbering:
  // 1: Catalog
  // 2: Pages
  // For page i (0-based):
  //   imgObj     = 3 + i * 3
  //   contentObj = 4 + i * 3
  //   pageObj    = 5 + i * 3
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0]; // index 0 is free object 0
  let cursor = 0;

  const push = (bytes: Uint8Array) => {
    chunks.push(bytes);
    cursor += bytes.length;
  };

  // PDF header with binary comment bytes
  push(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  const pageRefs = images.map((_, i) => `${5 + i * 3} 0 R`).join(" ");

  const writeObject = (id: number, parts: Uint8Array[]) => {
    offsets[id] = cursor;
    push(ascii(`${id} 0 obj\n`));
    for (const part of parts) push(part);
    push(ascii(`\nendobj\n`));
  };

  writeObject(1, [ascii("<< /Type /Catalog /Pages 2 0 R >>")]);
  writeObject(2, [ascii(`<< /Type /Pages /Kids [${pageRefs}] /Count ${images.length} >>`)]);

  images.forEach((img, index) => {
    if (img.jpegBytes.length < 4 || img.jpegBytes[0] !== 0xff || img.jpegBytes[1] !== 0xd8) {
      throw new Error(`Image ${index + 1} is not a valid JPEG stream.`);
    }
    const imgId = 3 + index * 3;
    const contentId = 4 + index * 3;
    const pageId = 5 + index * 3;
    const page = pageDimensions(img.width, img.height, options);
    const rect = fitImageRect(img.width, img.height, page.width, page.height, page.margin);

    writeObject(imgId, [
      ascii(
        `<< /Type /XObject /Subtype /Image /Width ${Math.round(img.width)} /Height ${Math.round(img.height)} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.jpegBytes.length} >>\nstream\n`,
      ),
      img.jpegBytes,
      ascii("\nendstream"),
    ]);

    const streamBody = `q\n${rect.width} 0 0 ${rect.height} ${rect.x} ${rect.y} cm\n/Im0 Do\nQ\n`;
    const streamBytes = ascii(streamBody);
    writeObject(contentId, [
      ascii(`<< /Length ${streamBytes.length} >>\nstream\n`),
      streamBytes,
      ascii("endstream"),
    ]);

    writeObject(pageId, [
      ascii(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page.width} ${page.height}] /Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>`,
      ),
    ]);
  });

  const xrefOffset = cursor;
  const totalObjects = 2 + images.length * 3 + 1;
  const xrefLines = [`xref\n0 ${totalObjects}\n0000000000 65535 f \n`];
  for (let id = 1; id < totalObjects; id += 1) {
    xrefLines.push(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  }
  push(ascii(xrefLines.join("")));
  push(
    ascii(
      `trailer\n<< /Size ${totalObjects} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`,
    ),
  );

  return concatBytes(chunks);
}
