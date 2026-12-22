export type ByteFormat = "hex" | "decimal" | "percent";

export function convertUtf8(input: string, encode: boolean, format: ByteFormat) {
  if (input.length > 200_000) throw new Error("Use at most 200,000 input characters.");
  if (encode) {
    if (/[\uD800-\uDFFF]/u.test(input)) throw new Error("The text contains an unpaired surrogate.");
    const bytes = new TextEncoder().encode(input);
    const output = Array.from(bytes, (byte) => {
      if (format === "decimal") return String(byte);
      return (format === "percent" ? "%" : "") + byte.toString(16).toUpperCase().padStart(2, "0");
    }).join(format === "percent" ? "" : " ");
    if (output.length > 200_000) throw new Error("The byte list exceeds 200,000 characters. Try a smaller selection.");
    return { output, bytes: bytes.length, points: Array.from(input).length };
  }

  const source = input.trim();
  if (!source) throw new Error("Enter some bytes to decode.");
  let values: number[];
  if (format === "percent") {
    if (!/^(?:%[a-f\d]{2})+$/i.test(source)) throw new Error("Enter one %HH escape per byte, for example %41%C3%A9.");
    values = source
      .slice(1)
      .split("%")
      .map((part) => parseInt(part, 16));
  } else {
    const chunks = source.split(/\s*,\s*|\s+/);
    if (format === "decimal") {
      values = chunks.map((part, i) => {
        if (!/^\d{1,3}$/.test(part) || Number(part) > 255)
          throw new Error("Byte " + (i + 1) + " must be a decimal number from 0 to 255.");
        return Number(part);
      });
    } else {
      values = [];
      for (const part of chunks) {
        const hex = part.replace(/^0x/i, "");
        if (!/^(?:[a-f\d]{2})+$/i.test(hex))
          throw new Error("Expected hex pairs at byte " + (values.length + 1) + ". Try 41 C3 A9.");
        for (let i = 0; i < hex.length; i += 2) values.push(parseInt(hex.slice(i, i + 2), 16));
      }
    }
  }
  let output: string;
  try {
    // Preserve a leading U+FEFF so swapping back reproduces the original bytes.
    output = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(Uint8Array.from(values));
  } catch {
    throw new Error("Invalid UTF-8 sequence. Check for a missing continuation byte or a different source encoding.");
  }
  return { output, bytes: values.length, points: Array.from(output).length };
}
