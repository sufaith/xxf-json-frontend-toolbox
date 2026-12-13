"use client";

import { useMemo, useState } from "react";
import { compareJson, jsonDiffMaxBytes, jsonDiffSamples } from "@/lib/json-diff";

export function JsonDiffWorkbench() {
  const [before, setBefore] = useState(jsonDiffSamples.before);
  const [after, setAfter] = useState(jsonDiffSamples.after);
  const [ignoreArrayOrder, setIgnoreArrayOrder] = useState(false);
  const [message, setMessage] = useState("");
  const result = useMemo(() => {
    if (!before.trim() || !after.trim()) return { report: null, error: "" };
    try { return { report: compareJson(before, after, ignoreArrayOrder), error: "" }; }
    catch (error) { return { report: null, error: error instanceof Error ? error.message : "Could not compare JSON." }; }
  }, [before, after, ignoreArrayOrder]);
  const reportText = result.report ? JSON.stringify(result.report, null, 2) : "";
  async function loadFile(file: File | undefined, update: (value: string) => void) {
    if (!file) return;
    if (file.size > jsonDiffMaxBytes) { setMessage("File not loaded: keep each document under 2 MiB."); return; }
    try { update(await file.text()); setMessage("File loaded locally. Nothing was uploaded."); }
    catch { setMessage("Could not read this file. Paste its JSON text instead."); }
  }
  async function copyReport() {
    try { await navigator.clipboard.writeText(reportText); setMessage("Comparison report copied."); }
    catch { setMessage("Copy is unavailable. Download the report instead."); }
  }
  function downloadReport() {
    const url = URL.createObjectURL(new Blob([reportText], { type: "application/json;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "xxf-json-diff.json"; link.click(); URL.revokeObjectURL(url);
    setMessage("Comparison report downloaded.");
  }
  return (
    <section className="json-diff" aria-label="JSON Diff workspace">
      <header className="json-diff__head"><div><h1>JSON Diff</h1><p>Compare JSON objects and arrays by value. Formatting and object key order are ignored.</p></div><div className="json-diff__actions"><button type="button" onClick={() => { setBefore(jsonDiffSamples.before); setAfter(jsonDiffSamples.after); setIgnoreArrayOrder(false); setMessage(""); }}>Use sample</button><button type="button" onClick={() => { setBefore(after); setAfter(before); setMessage(""); }}>Swap sides</button><button type="button" onClick={() => { setBefore(""); setAfter(""); setMessage(""); }}>Clear</button></div></header>
      <div className="json-diff__editors">
        {([{ label: "Original JSON", value: before, update: setBefore }, { label: "Updated JSON", value: after, update: setAfter }]).map(side => <div className="json-diff__editor" key={side.label}><label>{side.label}<textarea value={side.value} onChange={event => { side.update(event.target.value); setMessage(""); }} spellCheck={false} /></label><label className="json-diff__file">Choose {side.label.toLowerCase()} file<input type="file" accept=".json,application/json,text/plain" onChange={event => { void loadFile(event.target.files?.[0], side.update); event.target.value = ""; }} /></label></div>)}
      </div>
      <div className="json-diff__options"><label><input type="checkbox" checked={ignoreArrayOrder} onChange={event => { setIgnoreArrayOrder(event.target.checked); setMessage(""); }} /> Ignore array order at all levels</label><p>Array duplicates still count. In this mode, an unequal array is reported as one changed value.</p></div>
      <p className="json-diff__boundary">Local processing · Up to 2 MiB per document · Duplicate object keys use the last value; keep original files. Unsafe large integers are rejected.</p>
      {result.error && <p className="workbench__error" role="alert">{result.error}</p>}
      <div className="json-diff__results" aria-label="Comparison results">
        <div className="json-diff__result-head"><p role="status">{result.report ? result.report.equal ? "No differences under the selected comparison rules." : `${result.report.changes.length} differences: ${result.report.summary.added} added, ${result.report.summary.removed} removed, ${result.report.summary.changed} changed.` : "Add valid JSON on both sides to compare."}</p><div className="json-diff__actions"><button type="button" disabled={!reportText} onClick={() => void copyReport()}>Copy report</button><button type="button" disabled={!reportText} onClick={downloadReport}>Download report</button></div></div>
        {Boolean(result.report?.changes.length) && <div className="json-diff__table"><table><thead><tr><th>Change</th><th>JSON Pointer</th><th>Before</th><th>After</th></tr></thead><tbody>{result.report!.changes.map(change => <tr key={`${change.kind}:${change.path}`}><td><span className={`json-diff__badge json-diff__badge--${change.kind}`}>{change.kind}</span></td><td><code>{change.path || "(root)"}</code></td><td><pre>{change.kind === "added" ? "—" : JSON.stringify(change.before, null, 2)}</pre></td><td><pre>{change.kind === "removed" ? "—" : JSON.stringify(change.after, null, 2)}</pre></td></tr>)}</tbody></table></div>}
      </div>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
