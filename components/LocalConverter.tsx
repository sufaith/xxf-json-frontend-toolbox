"use client";

import { useMemo, useState } from "react";
import { convertUtf8, type ByteFormat } from "@/lib/utf8";
import { propertiesToYaml } from "@/lib/properties-to-yaml";
import type { ToolDefinition } from "@/lib/tools";

const formats: [ByteFormat, string][] = [
  ["hex", "Hex"],
  ["decimal", "Decimal"],
  ["percent", "%HH"],
];
const sampleText = "Aé中🚀";

export function LocalConverter({ tool }: { tool: ToolDefinition }) {
  const utf = tool.slug === "utf-8-decoder";
  const [encode, setEncode] = useState(false);
  const [format, setFormat] = useState<ByteFormat>("hex");
  const [nested, setNested] = useState(true);
  const [input, setInput] = useState("");
  const [notice, setNotice] = useState("");
  const result = useMemo(() => {
    if (!input) return { output: "", summary: "", error: "" };
    try {
      if (utf) {
        const { output, bytes, points } = convertUtf8(input, encode, format);
        return {
          output,
          summary:
            bytes +
            " bytes · " +
            points +
            " code points" +
            (encode ? "" : output.startsWith("\uFEFF") ? " · BOM preserved" : ""),
          error: "",
        };
      }
      const { output, count } = propertiesToYaml(input, nested);
      return { output, summary: count + (count === 1 ? " entry" : " entries") + " · string values", error: "" };
    } catch (error) {
      return { output: "", summary: "", error: error instanceof Error ? error.message : "Check your input." };
    }
  }, [utf, encode, format, nested, input]);
  const sample = !utf ? tool.sample : encode ? sampleText : convertUtf8(sampleText, true, format).output;

  function update(text: string) {
    setNotice("");
    setInput(text);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(result.output);
      setNotice("Copied");
    } catch {
      setNotice("Select the result and copy it manually.");
    }
  }

  function save() {
    const url = URL.createObjectURL(new Blob([result.output], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.download = utf ? (encode ? "utf8-bytes.txt" : "decoded.txt") : "application.yaml";
    link.href = url;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="utility-workbench local-converter" aria-label={tool.name + " workspace"}>
      <header className="utility-workbench__hero">
        <div>
          <h1>{tool.name}</h1>
          <p>{tool.description}</p>
        </div>
        <div className="utility-workbench__hero-actions">
          <button type="button" className="ghost-button" onClick={() => update(sample)}>
            Use sample
          </button>
          <button type="button" className="ghost-button" onClick={() => update("")}>
            Clear
          </button>
        </div>
      </header>
      <div className="local-modes">
        {utf ? (
          <>
            <div role="group" aria-label="Direction">
              {[false, true].map((mode) => (
                <button
                  type="button"
                  key={String(mode)}
                  aria-pressed={encode === mode}
                  onClick={() => {
                    if (mode !== encode) {
                      setEncode(mode);
                      update(input);
                    }
                  }}
                >
                  {mode ? "Encode text" : "Decode bytes"}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Byte format">
              {formats.map(([key, label]) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={format === key}
                  onClick={() => {
                    if (!encode && input === sample) update(convertUtf8(sampleText, true, key).output);
                    setNotice("");
                    setFormat(key);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="ghost-button"
              disabled={!result.output}
              onClick={() => {
                update(result.output);
                setEncode(!encode);
              }}
            >
              Swap input and result
            </button>
          </>
        ) : (
          <div role="group" aria-label="YAML key layout">
            {[true, false].map((mode) => (
              <button
                type="button"
                key={String(mode)}
                aria-pressed={nested === mode}
                onClick={() => {
                  setNotice("");
                  setNested(mode);
                }}
              >
                {mode ? "Nested keys" : "Flat keys"}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="utility-workbench__grid">
        <div className="panel-surface">
          <label htmlFor="converter-input">
            {utf ? (encode ? "Original text" : "UTF-8 bytes") : "Java .properties"}
          </label>
          <textarea
            id="converter-input"
            value={input}
            placeholder={sample}
            onChange={(event) => update(event.target.value)}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="none"
          />
          <small>
            {utf
              ? encode
                ? "Spaces and line breaks count."
                : "Choose the format of your byte list above."
              : nested
                ? "Dots create nested YAML mappings."
                : "Keep dots inside each YAML key."}
          </small>
        </div>
        <div className="panel-surface">
          <label htmlFor="converter-output">{utf ? (encode ? "UTF-8 bytes" : "Decoded text") : "YAML output"}</label>
          {result.error ? <p role="alert">{result.error}</p> : null}
          <textarea
            id="converter-output"
            readOnly
            value={result.output}
            placeholder={result.error ? "" : "Your result appears here"}
            spellCheck={false}
          />
          <small role="status">{notice || result.summary}</small>
        </div>
      </div>
      <footer>
        <span>Runs locally in this tab · Use sample data without secrets.</span>
        <button type="button" className="ghost-button" disabled={!result.output} onClick={save}>
          Download {utf ? "TXT" : "YAML"}
        </button>
        <button type="button" className="primary-button" disabled={!result.output} onClick={() => void copy()}>
          Copy result
        </button>
      </footer>
    </section>
  );
}
