const shape = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

export function uuidInfo(source: string) {
  const value = source.trim().toLowerCase();
  if (!shape.test(value)) return { ok: false, detail: "Invalid format · expected 8-4-4-4-12 hex digits" };
  if (/^[0-]+$/.test(value)) return { ok: true, detail: "Nil UUID · special value" };
  if (/^[f-]+$/.test(value)) return { ok: true, detail: "Max UUID · special value" };
  if (!/[89ab]/.test(value[19])) return { ok: false, detail: "Outside the RFC 9562 variant" };
  const version = parseInt(value[14], 16);
  if (version < 1 || version > 8) return { ok: false, detail: "Reserved version nibble " + value[14] };
  const parts = ["UUID v" + version, "RFC variant"];
  if (version === 2) parts.push("DCE security layout not checked");
  if (version === 7) {
    const ms = parseInt(value.slice(0, 8) + value.slice(9, 13), 16);
    parts.push(new Date(ms).toISOString());
  }
  return { ok: true, detail: parts.join(" · ") };
}

export function uuidReport(input: string) {
  if (input.length > 100000) throw new Error("Paste at most 100,000 characters.");
  const seen = new Map<string, number>();
  const rows: string[] = [];
  let valid = 0,
    duplicates = 0;
  for (const [i, line] of input.split(/\r\n?|\n/).entries()) {
    const id = line.trim().toLowerCase();
    if (!id) continue;
    if (rows.length >= 1000) throw new Error("Check up to 1,000 nonempty lines at once.");
    const { ok, detail } = uuidInfo(id);
    const first = ok ? seen.get(id) : undefined;
    if (ok) {
      valid++;
      if (first) duplicates++;
      else seen.set(id, i + 1);
    }
    rows.push("Line " + (i + 1) + " · " + detail + (first ? " · duplicate of line " + first : "") + "\n" + id);
  }
  if (!rows.length) throw new Error("Enter one UUID per line.");
  return [
    valid +
      " passed · " +
      (rows.length - valid) +
      " flagged · " +
      duplicates +
      (duplicates === 1 ? " duplicate" : " duplicates"),
    ...rows,
  ].join("\n\n");
}
