// Validate with the native parser but never serialize its result. Retain the
// spelling of numbers, escapes and duplicate keys exactly as entered.
export function prettySource(input: string, indent: number) {
  JSON.parse(input);
  if (![0, 2, 4].includes(indent)) throw new Error("Choose 0, 2 or 4 spaces.");
  const pieces: string[] = [];
  let depth = 0, size = 0;
  const append = (text: string) => {
    size += text.length;
    if (size > 8_000_000) throw new Error("Formatted text exceeds 8 million characters. Try a smaller sample.");
    pieces.push(text);
  };
  const line = () => {
    if (indent) append("\n" + " ".repeat(depth * indent));
  };
  let prior = "";
  for (const [token] of input.matchAll(/"(?:[^"\\]|\\[\s\S])*"|[^\s{}\[\],:"]+|[{}\[\],:]/g)) {
    if (token === "}" || token === "]") {
      depth--;
      if (prior !== "{" && prior !== "[") line();
    } else if (prior === "{" || prior === "[" || prior === ",") {
      line();
    }
    append(token === ":" && indent ? ": " : token);
    if (token === "{" || token === "[") depth++;
    prior = token;
  }
  return pieces.join("");
}
