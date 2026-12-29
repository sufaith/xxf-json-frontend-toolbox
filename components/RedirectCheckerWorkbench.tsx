"use client";

import { useState } from "react";
import { hopChanges, httpAddress, redirectReport, type RedirectResult } from "@/lib/redirect-report";

const userAgents = [
  ["default", "Default"],
  ["mac-chrome", "Mac Chrome"],
  ["windows-chrome", "Win Chrome"],
  ["iphone", "iPhone"],
  ["android", "Android"],
] as const;

export function RedirectCheckerWorkbench() {
  const [input, setInput] = useState("");
  const [expected, setExpected] = useState("");
  const [userAgent, setUserAgent] = useState("default");
  const [report, setReport] = useState<ReturnType<typeof redirectReport> | null>(null);
  const [error, setError] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);

  function resetTrace() {
    setReport(null);
    setError("");
    setCopied(null);
  }

  const results = report?.rows ?? [];
  const changes = hopChanges(results);

  async function checkRedirects(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!input.trim()) return;
    setIsChecking(true);
    resetTrace();
    try {
      const url = httpAddress(input);
      if (expected.trim()) httpAddress(expected);
      const response = await fetch("/api/check-redirects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, userAgent }) });
      const payload = await response.json() as { results?: RedirectResult[]; error?: string };
      if (!response.ok) throw new Error(payload.error || "Redirect check failed.");
      if (!Array.isArray(payload.results)) throw new Error("No redirect data received.");
      setReport(redirectReport(payload.results, expected));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Redirect check failed.");
    } finally {
      setIsChecking(false);
    }
  }

  async function copyUrl(index: number, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(index);
      window.setTimeout(() => setCopied((current) => current === index ? null : current), 1600);
    } catch {
      setCopied(null);
    }
  }

  return (
    <section className="utility-workbench utility-workbench--redirect-checker" aria-label="Redirect Checker workspace">
      <header className="utility-workbench__hero">
        <div><h1>Redirect Chain Checker</h1><p>Test a URL for 301 or 302 redirects. See each hop, check the HTTP to HTTPS upgrade and find lost query parameters.</p></div>
      </header>
      <form className="redirect-checker__form" onSubmit={checkRedirects}>
        <label htmlFor="redirect-checker-input">URL to check</label>
        <div className="redirect-checker__input-row">
          <input id="redirect-checker-input" value={input} disabled={isChecking} onChange={(event) => { resetTrace(); setInput(event.target.value); }} placeholder="https://example.com/old" spellCheck={false} />
          <button className="primary-button" type="submit" disabled={!input.trim() || isChecking}>{isChecking ? "Checking…" : "Check redirects"}</button>
        </div>
        <label htmlFor="redirect-expected">Expected final URL (optional)</label>
        <div className="redirect-checker__input-row">
          <input id="redirect-expected" value={expected} disabled={isChecking} onChange={(event) => { resetTrace(); setExpected(event.target.value); }} placeholder="https://example.com/new" spellCheck={false} />
          <button className="redirect-example" type="button" disabled={isChecking} onClick={() => {
            resetTrace();
            setInput("https://www.xxf.app/tools/url-parser/?ref=demo");
            setExpected("https://xxf.app/tools/url-parser/?ref=demo");
            setUserAgent("default");
          }}>Load 301 example</button>
        </div>
        <div>
          <button className="redirect-example" type="button" disabled={isChecking} onClick={() => {
            resetTrace();
            setInput("http://www.xxf.app/tools/url-parser/?ref=demo");
            setExpected("https://xxf.app/tools/url-parser/?ref=demo");
            setUserAgent("default");
          }}>Load HTTP to HTTPS example</button>
        </div>
        <div className="redirect-checker__agents" aria-label="Browser user agent">
          {userAgents.map(([value, label]) => <label key={value} className={userAgent === value ? "is-active" : ""}><input type="radio" name="redirect-user-agent" value={value} checked={userAgent === value} onChange={() => { resetTrace(); setUserAgent(value); }} disabled={isChecking} /><span>{label}</span></label>)}
        </div>
        <p className="redirect-privacy">XXF requests the public URL using the selected profile. Omit tokens and private links. The expected URL stays in this tab. Comparison includes the query and ignores #fragments.</p>
      </form>
      {error ? <p className="utility-workbench__error" role="alert">{error}</p> : null}
      {report ? (
        <div className="redirect-checker__results" aria-live="polite">
          <div className="redirect-summary">
            <h2>{report.headline}</h2>
            {report.upgrade && <p>{report.upgrade}</p>}
            <p>{report.count} {report.count === 1 ? "redirect" : "redirects"}{report.final && <> · Final HTTP {report.final.status}</>}</p>
            {report.final && <p>Final URL <code>{report.final.url}</code></p>}
            {report.matches !== null && <strong>{report.matches ? "Expected URL matches" : "URL mismatch"}</strong>}
            {report.notes.map(note => <p key={note} className="redirect-warning">{note}</p>)}
          </div>
          {changes.length > 0 && <section className="hop-changes" aria-labelledby="hop-changes-heading">
            <h3 id="hop-changes-heading">What changed at each hop</h3>
            <ol>{changes.map(({ hop, status, details }) => <li key={hop}>
              <strong>Hop {hop} · {status}</strong>
              <span>{details.join(" · ")}</span>
            </li>)}</ol>
          </section>}
          <div className="utility-workbench__output-head"><span>Redirect chain</span><button type="button" className="redirect-example" onClick={() => void copyUrl(-1, results.map(row => row.status + " " + row.url).join("\n"))}>{copied === -1 ? "Copied" : "Copy chain"}</button></div>
          <ol className="redirect-checker__chain">
            {results.map((result, index) => <li key={`${result.url}-${index}`}><span className="redirect-checker__number">{String(index + 1).padStart(2, "0")}</span><span className="redirect-checker__status">{result.status}</span><span className="redirect-checker__url" title={result.url}>{result.url}</span><button type="button" onClick={() => void copyUrl(index, result.url)}>{copied === index ? "Copied" : "Copy"}</button></li>)}
          </ol>
          <p className="redirect-checker__note">A matching URL does not verify page content. Open the destination separately to check it.</p>
        </div>
      ) : <div className="redirect-checker__empty">{isChecking ? "Following HTTP redirects…" : "Try the 301 example, then select Check redirects. Look for one host change, a final 200 and a matching query string."}</div>}
    </section>
  );
}
