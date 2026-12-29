export type JwtTimeClaim = {
  claim: "exp" | "nbf" | "iat";
  name: string;
  raw: string;
  iso: string | null;
  result: string;
};

function duration(delta: number) {
  const seconds = Math.floor(Math.abs(delta));
  const units = [
    [Math.floor(seconds / 86400), "d"], [Math.floor(seconds / 3600) % 24, "h"],
    [Math.floor(seconds / 60) % 60, "m"], [seconds % 60, "s"],
  ] as const;
  return units.filter(([n]) => n > 0).map(([n, unit]) => n + unit).join(" ") || "under 1s";
}

export function describeLifetime(claims: JwtTimeClaim[]) {
  const issued = claims.find(item => item.claim === "iat");
  const expires = claims.find(item => item.claim === "exp");
  if (!issued?.iso || !expires?.iso) return "Add numeric iat and exp claims to compare their dates.";
  const seconds = Number(expires.raw) - Number(issued.raw);
  if (seconds < 0) return "Expiry precedes the issue date. Check the timestamps and their units.";
  return seconds === 0 ? "0s · issue and expiry times coincide" : duration(seconds);
}

export function describeExpiry(exp: number, nowSeconds: number) {
  const delta = exp - nowSeconds;
  if (delta === 0) return "Expired at check time";
  const elapsed = duration(delta);
  return delta > 0 ? elapsed + " until expiry" : "Expired " + elapsed + " ago";
}

// These are clock comparisons of untrusted claims, never signature validation.
export function inspectJwtTimeClaims(payload: unknown, nowSeconds: number): JwtTimeClaim[] {
  const record = payload !== null && typeof payload === "object" && !Array.isArray(payload)
    ? payload as Record<string, unknown> : {};
  return ([
    ["exp", "Expiration"], ["nbf", "Not before"], ["iat", "Issued at"],
  ] as const).map(([claim, name]) => {
    const value = record[claim];
    const base = { claim, name, raw: "Not present", iso: null };
    if (!Object.hasOwn(record, claim)) return { ...base, result: "No time claim supplied" };
    if (typeof value !== "number" || !Number.isFinite(value)) {
      return { ...base, raw: "Not a NumericDate", result: "Expected a finite number of seconds" };
    }
    const date = new Date(value * 1000);
    if (!Number.isFinite(date.getTime())) {
      return { ...base, raw: String(value), result: "Outside the supported date display range" };
    }
    const result = claim === "exp" ? (nowSeconds >= value ? "Expiry has passed" : "Expiry is in the future")
      : claim === "nbf" ? (nowSeconds < value ? "Not-before is in the future" : "Not-before time has passed")
      : value > nowSeconds ? "Issued-at is in the future" : "Issued-at time has passed";
    return { claim, name, raw: String(value), iso: date.toISOString(), result };
  });
}

export function compareAudience(payload: unknown, expected: string) {
  if (!payload || typeof payload !== "object" || !Object.hasOwn(payload, "aud")) return "No aud claim";
  const { aud } = payload as { aud: unknown };
  const list = Array.isArray(aud) ? aud : [aud];
  if (!list.length || !list.every(value => typeof value === "string" && value.length)) return "Expected a nonempty string or list of strings";
  if (!expected) return "Enter an expected audience to compare";
  return list.includes(expected) ? "Exact text match · unverified" : "No exact text match";
}
