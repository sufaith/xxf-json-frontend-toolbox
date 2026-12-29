import { useState } from "react";
import { compareAudience, describeExpiry, describeLifetime, inspectJwtTimeClaims } from "@/lib/jwt-time-claims";

type Props = { value: unknown; checkedAt: number | null; error: string; onRefresh: () => void };

export function JwtClaimsReview({ value, checkedAt, error, onRefresh }: Props) {
  const [audience, setAudience] = useState("");
  const decoded = value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : null;
  const ready = decoded && checkedAt !== null;
  const claims = ready ? inspectJwtTimeClaims(decoded.payload, checkedAt / 1000) : [];
  return (
    <section className="jwt-claims-review" aria-labelledby="jwt-claims-title">
      <header><div><h2 id="jwt-claims-title">JWT expiry and time claims</h2><p>Read exp, nbf and iat as UTC dates. NumericDate values use seconds, including fractional seconds.</p></div><strong className="jwt-claims-review__unverified">Signature not verified</strong></header>
      <p>These values come from an untrusted payload. Time comparisons use your device clock at decode time, with no clock-skew allowance. They do not establish token validity or permission to access a resource.</p>
      {error && <p className="jwt-claims-review__error" role="alert">{error}</p>}
      {ready ? <>
        <p><strong>Token lifetime (exp − iat)</strong> · {describeLifetime(claims)}</p>
        <div className="audience-check">
          <label htmlFor="jwt-aud">Expected audience (aud)</label>
          <input id="jwt-aud" type="text" value={audience} onChange={event => setAudience(event.target.value)}
            autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="e.g. reports-api" />
          <output htmlFor="jwt-aud">{compareAudience(decoded.payload, audience)}</output>
        </div>
        <dl>{claims.map((item) => <div key={item.claim}><dt>{item.claim} · {item.name}</dt><dd><strong>{item.result}</strong>{item.iso && <time dateTime={item.iso}>{item.iso}</time>}{item.claim === "exp" && item.iso && checkedAt !== null && <span>{describeExpiry(Number(item.raw), checkedAt / 1000)}</span>}<span>{item.raw}</span></dd></div>)}</dl>
        <div className="jwt-claims-review__refresh"><span>Checked at <time dateTime={new Date(checkedAt).toISOString()}>{new Date(checkedAt).toISOString()}</time></span><button type="button" onClick={onRefresh}>Recheck time claims</button></div>
      </> : <p>Decode a token to inspect its time claims. The included sample is synthetic and has a placeholder signature.</p>}
    </section>
  );
}
