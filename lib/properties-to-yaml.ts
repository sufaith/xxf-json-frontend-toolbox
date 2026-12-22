import { dump } from "js-yaml";

type Mapping = { [name: string]: string | Mapping };
const whitespace = /[ \f\t]/;

function unescapeField(field: string, line: number) {
  return field.replace(/\\(u[0-9a-fA-F]{4}|[\s\S])/g, (_, code: string) => {
    if (code === "u") throw new Error("Line " + line + " needs four hex digits after \\u.");
    if (code.length === 5) return String.fromCharCode(parseInt(code.slice(1), 16));
    switch (code) {
      case "t":
        return "\t";
      case "n":
        return "\n";
      case "r":
        return "\r";
      case "f":
        return "\f";
      default:
        return code;
    }
  });
}

function* entries(source: string) {
  const lines = source.replace(/^\uFEFF/, "").split(/\r\n?|\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = i + 1;
    let text = lines[i].replace(/^[ \f\t]+/, "");
    if (!text || /^[#!]/.test(text)) continue;
    while (text.endsWith("\\")) {
      let end = text.length;
      while (end > 0 && text[end - 1] === "\\") end--;
      if ((text.length - end) % 2 === 0) break;
      if (++i >= lines.length) throw new Error("Unfinished continuation on line " + line + ".");
      text = text.slice(0, -1) + lines[i].replace(/^[ \f\t]+/, "");
    }
    let pos = 0;
    while (pos < text.length && !/[ \t\f=:]/.test(text[pos])) pos += text[pos] === "\\" ? 2 : 1;
    const key = unescapeField(text.slice(0, pos), line);
    while (pos < text.length && whitespace.test(text[pos])) pos++;
    if (text[pos] === "=" || text[pos] === ":") pos++;
    while (pos < text.length && whitespace.test(text[pos])) pos++;
    const value = unescapeField(text.slice(pos), line);
    if (/[\uD800-\uDFFF]/u.test(key + "\n" + value))
      throw new Error("Unpaired Unicode surrogate on line " + line + ".");
    yield { key, value, line };
  }
}

export function propertiesToYaml(input: string, nested = true) {
  if (input.length > 200_000) throw new Error("Use at most 200,000 input characters.");
  const root: Mapping = Object.create(null);
  let count = 0;
  for (const { key, value, line } of entries(input)) {
    if (++count > 5000) throw new Error("Use at most 5,000 properties.");
    const path = nested ? key.split(".") : [key];
    if (path.length > 32 || path.some((part) => !part))
      throw new Error("Line " + line + " has an empty key or too many levels. Check the key or use Flat keys.");
    let parent = root;
    for (const part of path.slice(0, -1)) {
      const child = (parent[part] ??= Object.create(null));
      if (typeof child === "string") throw new Error("Key conflict on line " + line + ". Try Flat keys.");
      parent = child;
    }
    const name = path[path.length - 1];
    if (Object.hasOwn(parent, name))
      throw new Error("Duplicate key or path conflict on line " + line + ". Check earlier entries.");
    parent[name] = value;
  }
  if (!count) throw new Error("Enter at least one key and value.");
  return { output: dump(root, { forceQuotes: true, noRefs: true, lineWidth: -1 }), count };
}
