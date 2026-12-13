export type JwtTimeClaim = {
  claim: "exp" | "nbf" | "iat";
  name: string;
  raw: string;
  iso: string | null;
  result: string;
};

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
