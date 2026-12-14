"use client";

import { useMemo, useState } from "react";
import { countText, textCounterSample } from "@/lib/text-counter";

export function TextCounterWorkbench() {
  const [text, setText] = useState(textCounterSample);
  const [locale, setLocale] = useState<"en" | "zh">("en");
  const [message, setMessage] = useState("");
  const outcome = useMemo(() => {
    try { return { result: countText(text, locale), error: "" }; }
    catch (error) { return { result: null, error: error instanceof Error ? error.message : "Could not count this text." }; }
  }, [text, locale]);
  const report = outcome.result ? JSON.stringify(outcome.result, null, 2) : "";
  async function copy() { try { await navigator.clipboard.writeText(report); setMessage("Count report copied."); } catch { setMessage("Copy is unavailable. Download the report instead."); } }
  function download() {
    const url = URL.createObjectURL(new Blob([report], { type: "application/json;charset=utf-8" })); const link = document.createElement("a"); link.href = url; link.download = "xxf-text-counts.json"; link.click(); URL.revokeObjectURL(url); setMessage("Count report downloaded.");
  }
  const metrics = outcome.result ? [
    ["Words", outcome.result.words], ["Characters (graphemes)", outcome.result.graphemes], ["Characters without whitespace", outcome.result.nonWhitespaceGraphemes], ["Unicode code points", outcome.result.codePoints], ["UTF-16 code units", outcome.result.utf16Units], ["UTF-8 bytes", outcome.result.utf8Bytes], ["Lines", outcome.result.lines], ["Paragraphs", outcome.result.paragraphs],
  ] as const : [];
  return <section className="practical-workbench" aria-label="Word and Character Counter workspace">
    <header><h1>Word &amp; Character Counter</h1><p>Count words, visible text clusters, Unicode code points and UTF-8 bytes. Choose the counting unit that matches your destination.</p></header>
    <label className="counter-locale">Word segmentation language<select value={locale} onChange={event => { setLocale(event.target.value as "en" | "zh"); setMessage(""); }}><option value="en">English</option><option value="zh">Chinese</option></select></label>
    <label className="practical-textarea">Text to count<textarea value={text} onChange={event => { setText(event.target.value); setMessage(""); }} spellCheck={false} /></label>
    {outcome.error && <p className="workbench__error" role="alert">{outcome.error}</p>}
    <dl className="text-metrics" aria-label="Text count results">{metrics.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <div className="practical-actions"><button type="button" onClick={() => { setText(textCounterSample); setLocale("en"); setMessage(""); }}>Use sample</button><button type="button" onClick={() => { setText(""); setMessage(""); }}>Clear</button><button type="button" disabled={!report} onClick={() => void copy()}>Copy count report</button><button type="button" disabled={!report} onClick={download}>Download count report</button></div>
    <p className="practical-note">Local processing · Up to 100,000 UTF-16 units · Word segmentation uses the selected language and your browser’s Intl.Segmenter. Pasted line endings may normalize to LF. Destination platforms may count differently.</p>
    <p role="status">{message || (outcome.error ? "Correct the input to calculate counts." : "Counts updated locally. No text was uploaded.")}</p>
  </section>;
}
