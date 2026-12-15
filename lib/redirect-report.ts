export type RedirectResult = { url: string; status: number | string };

export function httpAddress(value: string) {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error("Enter the full URL starting with http:// or https://.");
  }
  if (!/^https?:$/.test(url.protocol) || url.username || url.password) {
    throw new Error("Use an HTTP or HTTPS URL without a username or password.");
  }
  url.hash = "";
  return url.href;
}

const types = new Map([
  [301, "Permanent"], [302, "Temporary"], [303, "See Other"],
  [307, "Temporary"], [308, "Permanent"],
]);

export function redirectReport(rows: RedirectResult[], expected = "") {
  const last = rows.at(-1);
  if (!last || !rows.every(row => row && typeof row.url === "string" &&
    (typeof row.status === "string" || (typeof row.status === "number" && Number.isInteger(row.status) && row.status >= 100 && row.status < 600)))) {
    throw new Error("The checker returned no usable chain. Please try again.");
  }
  const first = rows[0].status;
  const count = rows.filter(row => typeof row.status === "number" && types.has(row.status)).length;
  const end = last.status;
  const final = typeof end === "number" && (end >= 400 || (end >= 200 && end < 300)) ? last : null;
  const target = expected.trim() ? httpAddress(expected) : null;
  const matches = final && target ? httpAddress(final.url) === target : null;
  const notes: string[] = [];
  if (!final) notes.push(typeof end === "string" ? `Trace stopped (${end}). No final HTTP response.` : "Trace stopped before a final destination could be confirmed.");
  if (typeof end === "number" && end >= 400) notes.push(`The destination returned HTTP ${end}. Check the page and access rules.`);
  if (count > 1) notes.push("Multiple redirects. Check whether the first URL could point straight to the destination.");
  if (rows.some(row => row.status === 302 || row.status === 307)) notes.push("Temporary redirect detected. For a lasting move, check whether you intended a 301 or 308.");
  if (rows.some((row,i) => i && typeof row.status === "number" && /^https:/i.test(rows[i-1].url) && /^http:/i.test(row.url))) notes.push("A redirect changed HTTPS to HTTP.");
  if (matches === false && target && final) {
    const a = new URL(target), b = new URL(final.url);
    const diff = (["protocol", "host", "pathname", "search"] as const)
      .filter(key => a[key] !== b[key]).map(key => ({ protocol: "scheme", host: "host", pathname: "path", search: "query" })[key]);
    notes.push(`Expected URL differs in ${diff.join(", ") || "URL spelling"}.`);
  }
  const headline = typeof first === "number" && types.has(first)
    ? `${first} ${types.get(first)} redirect`
    : count === 0 && final ? "No HTTP redirect" : "Incomplete trace";
  return { rows, headline, count, final, matches, notes };
}
