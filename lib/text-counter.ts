export const textCounterSample = "Hello world! 🚀";
export function countText(text: string, locale: "en" | "zh" = "en") {
  if (text.length > 100000) throw new Error("Keep text within 100,000 UTF-16 code units.");
  if (!["en", "zh"].includes(locale)) throw new Error("Choose English or Chinese word segmentation.");
  if (typeof Intl.Segmenter !== "function") throw new Error("This browser needs Intl.Segmenter support. Use a current browser for Unicode-aware counts.");
  let graphemes = 0, nonWhitespaceGraphemes = 0, words = 0, codePoints = 0;
  for (const part of new Intl.Segmenter(locale, { granularity: "grapheme" }).segment(text)) {
    graphemes++;
    if (!/^\s+$/u.test(part.segment)) nonWhitespaceGraphemes++;
  }
  for (const part of new Intl.Segmenter(locale, { granularity: "word" }).segment(text)) if (part.isWordLike) words++;
  for (const point of text) { void point; codePoints++; }
  const normalized = text.replace(/\r\n?/g, "\n");
  const lines = text === "" ? 0 : normalized.split("\n").length - (normalized.endsWith("\n") ? 1 : 0);
  const paragraphs = normalized.trim() ? normalized.trim().split(/\n\s*\n/u).filter(block => block.trim()).length : 0;
  return { locale, words, graphemes, nonWhitespaceGraphemes, codePoints, utf16Units: text.length, utf8Bytes: new TextEncoder().encode(text).length, lines, paragraphs };
}
