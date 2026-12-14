"use client";

import { useEffect, useRef, useState } from "react";
import { regexSample, type RegexResult } from "@/lib/regex-config";

export function RegexTesterWorkbench() {
  const [pattern, setPattern] = useState(regexSample.pattern);
  const [flags, setFlags] = useState(regexSample.flags);
  const [text, setText] = useState(regexSample.text);
  const [result, setResult] = useState<RegexResult | null>(null);
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("Choose a pattern and select Test regex.");
  const job = useRef<{ worker: Worker; timer: number } | null>(null);
  function stop() { if (job.current) { job.current.worker.terminate(); window.clearTimeout(job.current.timer); job.current = null; } }
  useEffect(() => () => { if (job.current) { job.current.worker.terminate(); window.clearTimeout(job.current.timer); } }, []);
  function resetResult() { stop(); setRunning(false); setResult(null); setError(""); setMessage("Input changed. Select Test regex to run the new test."); }
  function run() {
    stop(); setResult(null); setError(""); setRunning(false);
    if (pattern.length > 2000 || text.length > 100000) { setError("Use at most 2,000 pattern units and 100,000 text units (UTF-16)."); return; }
    try {
      const worker = new Worker("/workers/regex-tester.js", { type: "module" });
      const timer = window.setTimeout(() => { if (job.current?.worker === worker) { stop(); setRunning(false); setError("Stopped after 2 seconds. Shorten the test text or simplify the pattern, then try again."); } }, 2000);
      job.current = { worker, timer }; setRunning(true); setMessage("Testing in a separate worker…");
      worker.onmessage = event => {
        if (job.current?.worker !== worker) return;
        stop(); setRunning(false);
        if (event.data.error) setError(String(event.data.error));
        else { setResult(event.data.result as RegexResult); setMessage(""); }
      };
      worker.onerror = () => { if (job.current?.worker === worker) { stop(); setRunning(false); setError("The regex worker could not run. Reload the page or use a browser with module-worker support."); } };
      worker.postMessage({ pattern, flags, text });
    } catch { stop(); setRunning(false); setError("A separate worker is unavailable in this browser. Use a current browser to run this test."); }
  }
  const report = result ? JSON.stringify(result, null, 2) : "";
  function download() {
    const url = URL.createObjectURL(new Blob([report], { type: "application/json;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "xxf-regex-matches.json"; link.click(); URL.revokeObjectURL(url);
  }
  return <section className="practical-workbench regex-workbench" aria-label="Regex Tester workspace">
    <header><h1>JavaScript Regex Tester</h1><p>Test a JavaScript regular expression, inspect matched text and capture groups, and download the results locally.</p></header>
    <label className="regex-pattern">Pattern without enclosing slashes<input value={pattern} onChange={event => { resetResult(); setPattern(event.target.value); }} spellCheck={false} /></label>
    <fieldset className="line-options"><legend>Regex flags</legend>{(["g", "i", "m", "s", "u", "y"] as const).map(flag => <label key={flag}><input type="checkbox" checked={flags.includes(flag)} onChange={event => { resetResult(); setFlags(event.target.checked ? flags + flag : flags.replace(flag, "")); }} />{flag} · {{ g: "all matches", i: "ignore case", m: "multiline anchors", s: "dot matches newlines", u: "Unicode", y: "sticky" }[flag]}</label>)}</fieldset>
    <label className="practical-textarea">Test text<textarea value={text} onChange={event => { resetResult(); setText(event.target.value); }} spellCheck={false} /></label>
    <div className="practical-actions"><button type="button" onClick={run} disabled={running}>Test regex</button><button type="button" disabled={!running} onClick={() => { stop(); setRunning(false); setMessage("Test cancelled. Change the pattern or run it again."); }}>Stop test</button><button type="button" onClick={() => { resetResult(); setPattern(regexSample.pattern); setFlags(regexSample.flags); setText(regexSample.text); }}>Use sample</button><button type="button" disabled={!result} onClick={download}>Download match report</button></div>
    {error && <p className="workbench__error" role="alert">{error}</p>}
    <p role="status">{error ? "No current report. Correct the input or rerun the test." : result ? `${result.matches.length} match${result.matches.length === 1 ? "" : "es"} shown${result.truncated ? " · Limited report: narrow the pattern or shorten the text." : "."}` : message}</p>
    {result && <div className="json-diff__table"><table className="regex-results"><caption>Match positions use UTF-16 units; end positions are exclusive.</caption><thead><tr><th>Start–end</th><th>Matched text</th><th>Numbered groups</th><th>Named groups</th></tr></thead><tbody>{result.matches.map((match, index) => <tr key={index}><td>{match.start}–{match.end}</td><td><pre>{JSON.stringify(match.text)}</pre></td><td><pre>{JSON.stringify(match.groups, null, 2)}</pre></td><td><pre>{JSON.stringify(match.namedGroups, null, 2)}</pre></td></tr>)}</tbody></table></div>}
    <p className="practical-note">JavaScript engine · Local worker with a 2-second deadline · Up to 500 match rows · Empty matches are advanced safely. Results clear when input changes.</p>
  </section>;
}
