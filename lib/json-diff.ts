export type JsonData = null | boolean | number | string | JsonData[] | { [key: string]: JsonData };
export type JsonChange = { kind: "added" | "removed" | "changed"; path: string; before?: JsonData; after?: JsonData };
export const jsonDiffSamples = {
  before: '{\n  "service": "api",\n  "replicas": 2,\n  "tags": ["stable", "public"],\n  "legacy": true\n}',
  after: '{\n  "tags": ["stable", "public"],\n  "service": "api",\n  "replicas": 3,\n  "region": "eu"\n}',
};
export const jsonDiffMaxBytes = 2 * 1024 * 1024;

function parseDocument(source: string, side: string): JsonData {
  if (new TextEncoder().encode(source).length > jsonDiffMaxBytes) throw new Error(`${side}: keep each document under 2 MiB.`);
  let result: JsonData;
  try { result = JSON.parse(source) as JsonData; }
  catch (error) { throw new Error(`${side}: ${error instanceof Error ? error.message : "invalid JSON"}`); }
  let nodes = 0;
  function check(value: JsonData, depth: number) {
    if (depth > 100 || ++nodes > 50000) throw new Error(`${side}: use at most 100 nesting levels and 50,000 values.`);
    if (typeof value === "number" && (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value)))) {
      throw new Error(`${side}: a number exceeds safe JavaScript precision. Keep exact large identifiers as quoted strings.`);
    }
    if (value !== null && typeof value === "object") Object.values(value).forEach(child => check(child, depth + 1));
  }
  check(result, 0);
  return result;
}

// Tagged signatures avoid property-order differences and keep duplicate array values.
function signature(value: JsonData, ignoreArrayOrder: boolean): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) {
    const entries = value.map(child => signature(child, ignoreArrayOrder));
    return `[${(ignoreArrayOrder ? entries.sort() : entries).join(",")}]`;
  }
  return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${signature(value[key], ignoreArrayOrder)}`).join(",")}}`;
}

export function compareJson(beforeSource: string, afterSource: string, ignoreArrayOrder = false) {
  const before = parseDocument(beforeSource, "Original JSON");
  const after = parseDocument(afterSource, "Updated JSON");
  const changes: JsonChange[] = [];
  const add = (change: JsonChange) => {
    if (changes.length >= 2000) throw new Error("More than 2,000 differences. Compare smaller sections to get a complete report.");
    changes.push(change);
  };
  const childPath = (path: string, key: string) => `${path}/${key.replaceAll("~", "~0").replaceAll("/", "~1")}`;
  function visit(left: JsonData, right: JsonData, path: string) {
    if (left === right) return;
    if (Array.isArray(left) && Array.isArray(right)) {
      if (ignoreArrayOrder) {
        if (signature(left, true) !== signature(right, true)) add({ kind: "changed", path, before: left, after: right });
        return;
      }
      for (let i = 0; i < Math.max(left.length, right.length); i++) {
        if (i >= left.length) add({ kind: "added", path: childPath(path, String(i)), after: right[i] });
        else if (i >= right.length) add({ kind: "removed", path: childPath(path, String(i)), before: left[i] });
        else visit(left[i], right[i], childPath(path, String(i)));
      }
    } else if (left !== null && right !== null && typeof left === "object" && typeof right === "object" && !Array.isArray(left) && !Array.isArray(right)) {
      for (const key of [...new Set([...Object.keys(left), ...Object.keys(right)])].sort()) {
        if (!Object.prototype.hasOwnProperty.call(left, key)) add({ kind: "added", path: childPath(path, key), after: right[key] });
        else if (!Object.prototype.hasOwnProperty.call(right, key)) add({ kind: "removed", path: childPath(path, key), before: left[key] });
        else visit(left[key], right[key], childPath(path, key));
      }
    } else add({ kind: "changed", path, before: left, after: right });
  }
  visit(before, after, "");
  const summary = { added: 0, removed: 0, changed: 0 };
  changes.forEach(change => summary[change.kind]++);
  return { equal: changes.length === 0, ignoreArrayOrder, summary, changes };
}
