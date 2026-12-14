"use client";

import { useMemo, useState } from "react";
import { cleanTextLines, defaultLineOptions, textLinesSample, type LineOptions } from "@/lib/text-lines";

export function TextLinesWorkbench() {
  const [input, setInput] = useState(textLinesSample);
  const [options, setOptions] = useState(defaultLineOptions);
  const [message, setMessage] = useState("");
  const result = useMemo(() => {
    try { return { value: cleanTextLines(input, options), error: "" }; }
    catch (error) { return { value: null, error: error instanceof Error ? error.message : "Could not clean this text." }; }
  }, [input, options]);
  const output = result.value?.text ?? "";
  async function copy() {
    try { await navigator.clipboard.writeText(output); setMessage("Cleaned lines copied."); }
    catch { setMessage("Copy is unavailable. Select the output or download the text file."); }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([output], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "xxf-cleaned-lines.txt"; link.click(); URL.revokeObjectURL(url); setMessage("Text file downloaded.");
  }
  return <section className="practical-workbench" aria-label="Duplicate Line Remover workspace">
    <header><h1>Duplicate Line Remover</h1><p>Remove duplicate lines, trim spaces and sort a text list locally. Keep the first matching line and choose the output order.</p></header>
    <fieldset className="line-options"><legend>Cleanup options</legend>{([
      ["trim", "Trim line edges"], ["removeBlank", "Remove blank and whitespace-only lines"], ["deduplicate", "Remove duplicate lines"], ["ignoreCase", "Ignore case when finding duplicates"],
    ] as const).map(([name, label]) => <label key={name}><input type="checkbox" checked={options[name]} disabled={name === "ignoreCase" && !options.deduplicate} onChange={event => { setOptions({ ...options, [name]: event.target.checked }); setMessage(""); }} />{label}</label>)}
      <label>Output order<select value={options.sort} onChange={event => { setOptions({ ...options, sort: event.target.value as LineOptions["sort"] }); setMessage(""); }}><option value="original">Keep original order</option><option value="asc">A → Z</option><option value="desc">Z → A</option><option value="natural">Natural ascending (item2 before item10)</option></select></label>
    </fieldset>
    <div className="practical-columns"><label className="practical-textarea">Input lines<textarea value={input} onChange={event => { setInput(event.target.value); setMessage(""); }} spellCheck={false} /></label><label className="practical-textarea">Cleaned lines<textarea value={output} readOnly spellCheck={false} /></label></div>
    {result.error && <p className="workbench__error" role="alert">{result.error}</p>}
    <p className="line-summary" role="status">{result.value ? `${result.value.inputLines} input lines → ${result.value.outputLines} output lines · ${result.value.duplicatesRemoved} duplicates removed · ${result.value.blankRemoved} blank lines removed` : "Correct the input to generate a complete result."}</p>
    <div className="practical-actions"><button type="button" onClick={() => { setInput(textLinesSample); setOptions(defaultLineOptions); setMessage(""); }}>Use sample</button><button type="button" onClick={() => { setInput(""); setMessage(""); }}>Clear</button><button type="button" disabled={!output} onClick={() => void copy()}>Copy cleaned lines</button><button type="button" disabled={!output} onClick={download}>Download TXT</button></div>
    <p className="practical-note">Up to 1 MiB and 50,000 lines · LF output · Plain lines only: quoted multiline CSV fields need a CSV parser.</p>
    {message && <p role="status">{message}</p>}
  </section>;
}
