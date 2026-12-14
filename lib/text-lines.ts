export const textLinesSample = "apple\nbanana\napple\n Banana \n\ncherry";
export type LineOptions = { trim: boolean; removeBlank: boolean; deduplicate: boolean; ignoreCase: boolean; sort: "original" | "asc" | "desc" | "natural" };
export const defaultLineOptions: LineOptions = { trim: true, removeBlank: true, deduplicate: true, ignoreCase: false, sort: "original" };

export function cleanTextLines(source: string, options: LineOptions = defaultLineOptions) {
  if (new TextEncoder().encode(source).length > 1024 * 1024) throw new Error("Use at most 1 MiB of text per cleanup.");
  const lines = source === "" ? [] : source.split(/\r\n|\n|\r/);
  if (lines.length && lines.at(-1) === "") lines.pop(); // A final terminator is not another entry.
  if (lines.length > 50000) throw new Error("Use at most 50,000 lines per cleanup.");
  if (!["original", "asc", "desc", "natural"].includes(options.sort)) throw new Error("Choose a supported output order.");
  const seen = new Set<string>();
  let blankRemoved = 0, duplicatesRemoved = 0;
  const output: string[] = [];
  for (const sourceLine of lines) {
    const line = options.trim ? sourceLine.trim() : sourceLine;
    if (options.removeBlank && line.trim() === "") { blankRemoved++; continue; }
    const key = options.ignoreCase ? line.toLowerCase() : line;
    if (options.deduplicate && seen.has(key)) { duplicatesRemoved++; continue; }
    seen.add(key); output.push(line);
  }
  if (options.sort !== "original") {
    const compare = new Intl.Collator("en", { numeric: options.sort === "natural", sensitivity: "variant" }).compare;
    output.sort((a, b) => options.sort === "desc" ? compare(b, a) : compare(a, b));
  }
  return { text: output.join("\n"), inputLines: lines.length, outputLines: output.length, blankRemoved, duplicatesRemoved };
}
