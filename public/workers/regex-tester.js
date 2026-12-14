// Executed by a disposable browser worker. The UI owns cancellation and its deadline.
export function evaluateRegex(request) {
  if (!request || ![request.pattern, request.flags, request.text].every(value => typeof value === "string")) throw new Error("Provide a pattern, flags and test text.");
  const { pattern, flags, text } = request;
  if (pattern.length > 2000) throw new Error("Keep the pattern within 2,000 UTF-16 code units.");
  if (text.length > 100000) throw new Error("Keep test text within 100,000 UTF-16 code units.");
  if (!/^[gimsuy]*$/.test(flags)) throw new Error("Supported flags are g, i, m, s, u and y.");
  const regex = new RegExp(pattern, flags);
  const matches = [];
  let reportCharacters = 0, truncated = false;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.length > 51) throw new Error("Use at most 50 capturing groups for a report.");
    const groups = match.slice(1).map(value => value ?? null);
    const namedGroups = Object.fromEntries(Object.entries(match.groups ?? {}).map(([name, value]) => [name, value ?? null]));
    const entryCharacters = match[0].length + groups.reduce((n, value) => n + (value?.length ?? 0), 0) + Object.values(namedGroups).reduce((n, value) => n + (value?.length ?? 0), 0);
    if (reportCharacters + entryCharacters > 500000) {
      if (!matches.length) throw new Error("This result exceeds the report size limit. Use shorter text or narrower capture groups.");
      truncated = true; break;
    }
    matches.push({ text: match[0], start: match.index, end: match.index + match[0].length, groups, namedGroups });
    reportCharacters += entryCharacters;
    if (!regex.global) break;
    if (matches.length >= 500) { truncated = true; break; }
    if (match[0] === "") {
      const codePoint = text.codePointAt(regex.lastIndex);
      regex.lastIndex += regex.unicode && codePoint !== undefined && codePoint > 0xffff ? 2 : 1;
    }
  }
  return { pattern, flags: regex.flags, textLength: text.length, positionUnit: "UTF-16 code units", truncated, matches };
}

if (typeof globalThis.postMessage === "function" && typeof document === "undefined") {
  globalThis.onmessage = event => {
    try { globalThis.postMessage({ result: evaluateRegex(event.data) }); }
    catch (error) { globalThis.postMessage({ error: error instanceof Error ? error.message : "Regex test failed." }); }
  };
}
