"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { OutputViewer, type JsonValue } from "@/components/OutputViewer";
import { JwtClaimsReview } from "@/components/JwtClaimsReview";
import { prettySource } from "@/lib/json-whitespace";
import { runTool } from "@/lib/transformers";
import { toolMap, tools } from "@/lib/tools";

type Props = {
  initialSlug: string;
  compact?: boolean;
};

export function ToolWorkbench({ initialSlug, compact = false }: Props) {
  const tool = toolMap.get(initialSlug) ?? tools[0];
  const [keepSource, setKeepSource] = useState(false);
  const preserve = tool.slug === "json-formatter" && keepSource;
  const [input, setInput] = useState(tool.sample);
  const [output, setOutput] = useState("");
  const [jwtCheckedAt, setJwtCheckedAt] = useState<number | null>(null);
  const [conversionError, setConversionError] = useState("");
  const [base64Url, setBase64Url] = useState(false);
  const [formValue, setFormValue] = useState(false);
  const [expectedRoot, setExpectedRoot] = useState<"any" | "object" | "array">("any");
  const [direction, setDirection] = useState(0);
  const [indent, setIndent] = useState(2);
  const [mobilePanel, setMobilePanel] = useState<"input" | "output">("input");
  const [message, setMessage] = useState("Ready — your data stays in this tab.");
  const [isMinified, setIsMinified] = useState(false);
  const [showLineNumbers, setShowLineNumbers] = useState(false);
  const [copyConfirmed, setCopyConfirmed] = useState(false);
  const [encodeEscapes, setEncodeEscapes] = useState(false);
  const [rainbowBrackets, setRainbowBrackets] = useState(true);
  const [collapsedPaths, setCollapsedPaths] = useState<Set<string>>(() => new Set());
  const [isOutputFullscreen, setIsOutputFullscreen] = useState(false);
  const outputPanelRef = useRef<HTMLDivElement>(null);
  const copyFeedbackTimerRef = useRef<number | null>(null);

  const execute = useCallback(async () => {
    if ((!input || (!input.trim() && tool.slug !== "url-encoder-decoder" && tool.slug !== "base64-encoder-decoder")) && !["sha256-hash", "json-escape-unescape"].includes(tool.slug)) {
      setOutput("");
      setJwtCheckedAt(null);
      setConversionError("");
      setMessage("Add input to start converting.");
      return;
    }
    try {
      const result = preserve ? prettySource(input, indent) : await runTool(tool.slug, input, { direction, indent, formValue, base64Url, expectedRoot });
      setOutput(result);
      if (tool.slug === "jwt-decoder") setJwtCheckedAt(Date.now());
      setConversionError("");
      setIsMinified(tool.slug === "json-minifier");
      setCollapsedPaths(new Set());
      setMessage("Converted locally — nothing was uploaded.");
    } catch (error) {
      setOutput("");
      setJwtCheckedAt(null);
      setConversionError(error instanceof Error ? error.message : "Conversion failed.");
      setMessage(error instanceof Error ? error.message : "Conversion failed.");
    }
  }, [direction, indent, input, tool.slug, preserve, formValue, base64Url, expectedRoot]);

  useEffect(() => {
    const timer = window.setTimeout(() => void execute(), 220);
    return () => window.clearTimeout(timer);
  }, [execute]);

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        void execute();
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [execute]);

  useEffect(() => {
    const listener = () => setIsOutputFullscreen(document.fullscreenElement === outputPanelRef.current);
    document.addEventListener("fullscreenchange", listener);
    return () => document.removeEventListener("fullscreenchange", listener);
  }, []);

  useEffect(() => () => {
    if (copyFeedbackTimerRef.current !== null) window.clearTimeout(copyFeedbackTimerRef.current);
  }, []);

  const inputBytes = useMemo(() => new Blob([input]).size, [input]);
  const parsedOutput = useMemo(() => {
    if (preserve || !output.trim()) return { isJson: false, value: null as JsonValue | null };
    try {
      return { isJson: true, value: JSON.parse(output) as JsonValue };
    } catch {
      return { isJson: false, value: null as JsonValue | null };
    }
  }, [output, preserve]);
  const displayedOutput = useMemo(() => {
    if (preserve) return isMinified && output ? prettySource(output, 0) : output;
    const displayed = isMinified && parsedOutput.isJson ? JSON.stringify(parsedOutput.value) : output;
    if (!encodeEscapes || !parsedOutput.isJson) return displayed;
    return displayed
      .replaceAll("<", "\\u003c")
      .replaceAll(">", "\\u003e")
      .replaceAll("&", "\\u0026")
      .replaceAll("\u2028", "\\u2028")
      .replaceAll("\u2029", "\\u2029");
  }, [encodeEscapes, isMinified, output, parsedOutput, preserve]);
  const outputBytes = useMemo(() => new Blob([displayedOutput]).size, [displayedOutput]);
  const canFold = parsedOutput.isJson && parsedOutput.value !== null && typeof parsedOutput.value === "object" && !isMinified;

  async function copyOutput() {
    if (!displayedOutput) return;
    try {
      await navigator.clipboard.writeText(displayedOutput);
      setCopyConfirmed(true);
      setMessage("Copied to clipboard.");
      if (copyFeedbackTimerRef.current !== null) window.clearTimeout(copyFeedbackTimerRef.current);
      copyFeedbackTimerRef.current = window.setTimeout(() => setCopyConfirmed(false), 1600);
    } catch {
      setCopyConfirmed(false);
      setMessage("Copy failed. Please select and copy the output manually.");
    }
  }

  function downloadOutput() {
    if (!displayedOutput) return;
    const blob = new Blob([displayedOutput], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${tool.slug}.${tool.fileExtension}`;
    anchor.click();
    URL.revokeObjectURL(url);
    setMessage("Download created.");
  }

  function toggleMinified() {
    if (!parsedOutput.isJson && !(preserve && output)) return;
    setIsMinified((current) => !current);
    setCollapsedPaths(new Set());
    setMessage(isMinified ? "Formatted view restored." : "JSON compressed to one line.");
  }

  function collectContainerPaths(value: JsonValue, path = "$", paths: string[] = []) {
    if (value === null || typeof value !== "object") return paths;
    const entries = Array.isArray(value) ? value.map((item, index) => [String(index), item] as const) : Object.entries(value);
    if (!entries.length) return paths;
    paths.push(path);
    entries.forEach(([name, child]) => collectContainerPaths(child as JsonValue, `${path}/${encodeURIComponent(name)}`, paths));
    return paths;
  }

  function toggleAllObjects() {
    if (!canFold || parsedOutput.value === null) return;
    setCollapsedPaths((current) => current.size ? new Set() : new Set(collectContainerPaths(parsedOutput.value)));
  }

  function toggleObject(path: string) {
    setCollapsedPaths((current) => {
      const next = new Set(current);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  async function loadSample() {
    const sample = ["base64-encoder-decoder", "json-escape-unescape", "url-encoder-decoder"].includes(tool.slug) && direction === 1
      ? await runTool(tool.slug, tool.sample, { direction: 0, formValue, base64Url })
      : tool.sample;
    setInput(sample);
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === outputPanelRef.current) await document.exitFullscreen();
      else await outputPanelRef.current?.requestFullscreen();
    } catch {
      setMessage("Fullscreen is not available in this browser.");
    }
  }

  return (
    <section className={`workbench ${compact ? "workbench--compact" : ""} ${tool.slug === "jwt-decoder" ? "workbench--jwt" : ""}`} aria-label={`${tool.name} workspace`}>
      <div className="mobile-editor-tabs" aria-label="Editor panel">
        <button type="button" className={mobilePanel === "input" ? "is-active" : ""} aria-pressed={mobilePanel === "input"} onClick={() => setMobilePanel("input")}>Input</button>
        <button type="button" className={mobilePanel === "output" ? "is-active" : ""} aria-pressed={mobilePanel === "output"} onClick={() => setMobilePanel("output")}>Output {output ? <span>●</span> : null}</button>
      </div>

      {tool.slug === "jwt-decoder" && <div className="json-format-mode">
        <span>Decode a test JWT or Bearer header locally. Never paste a live credential.</span>
        <button type="button" onClick={() => setInput("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkZW1vIiwiaWF0IjoxNzM1Njg5NjAwLCJleHAiOjE3MzU2OTMyMDB9.signature")}>Try an expired JWT</button>
        <button type="button" onClick={() => setInput("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOlsicmVwb3J0cy1hcGkiLCJmaWxlcy1hcGkiXSwic3ViIjoiZGVtbyIsImV4cCI6MTg5MzQ1NjAwMH0.signature")}>Try an audience example</button>
      </div>}

      {tool.slug === "url-encoder-decoder" && <div className="json-format-mode">
        <label><input type="checkbox" checked={formValue} onChange={event => setFormValue(event.target.checked)} /> Form value</label>
        <span>{formValue ? "Spaces use + and a literal plus uses %2B. Paste one form field value." : "Spaces use %20. Decoding keeps a literal + unchanged."}</span>
        <button type="button" onClick={() => {setInput("C%2B%2B+tips");setDirection(1);}}>Try a plus sign</button>
      </div>}

      {tool.slug === "json-validator" && <div className="json-format-mode">
        <span>Expected root · Check the top-level value after syntax validation.</span>
        {(["any","object","array"] as const).map(root => <button key={root} type="button" aria-pressed={expectedRoot === root} onClick={()=>setExpectedRoot(root)}>
          {root === "any" ? "Any JSON" : root === "object" ? "Object" : "Array"}
        </button>)}
        <button type="button" onClick={()=>setInput('[{"id":1},{"id":2}]')}>Try an array</button>
      </div>}

      {tool.slug === "uuid-generator" && <div className="json-format-mode">
        <span>Already have a UUID or GUID?</span><Link href="/tools/uuid-validator/">Check version and duplicates →</Link>
      </div>}
      {tool.slug === "base64-encoder-decoder" && <div className="json-format-mode">
        <label><input type="checkbox" checked={base64Url} onChange={event => {
          setOutput("");
          setBase64Url(event.target.checked);
        }} /> URL-safe Base64 (Base64URL)</label>
        <span>{base64Url ? "Encode with - and _ without padding. Decode with or without valid padding." : "Standard Base64 uses + and / with = padding when needed."}</span>
        <button type="button" onClick={() => {
          setDirection(0);
          setBase64Url(true);
          setInput("???>>>!");
          setMobilePanel("output");
        }}>Try Base64URL</button>
        <Link href="/tools/image-to-base64/">Open Image to Base64 →</Link>
      </div>}

      {tool.slug === "url-encoder-decoder" && conversionError && <p className="workbench__error" role="alert">Could not convert this value: {conversionError}. Check for incomplete percent escapes or invalid UTF-8 and restore the original input.</p>}

      {tool.slug === "json-formatter" && <>
        <div className="json-format-mode">
          <label><input type="checkbox" checked={keepSource} onChange={event => {
            setOutput("");
            setIsMinified(false);
            setKeepSource(event.target.checked);
          }} /> Whitespace only</label>
          <span>Keep large IDs, duplicate keys and escapes exactly as typed. This mode uses plain text without folding.</span>
          <button type="button" onClick={() => {
            setKeepSource(true);
            setIsMinified(false);
            setInput('{"id":9007199254740993,"tag":"one","tag":"two","price":1.00}');
          }}>Try a large ID</button>
        </div>
        {conversionError && <p className="workbench__error" role="alert">Could not format JSON. {conversionError}</p>}
      </>}

      {tool.slug === "json-validator" && conversionError && <p className="workbench__error" role="alert">Invalid JSON: {conversionError}. Fix the first syntax error and validate again.</p>}
      {tool.slug === "csv-to-json" && conversionError && <p className="workbench__error" role="alert">Could not parse this CSV: {conversionError}. Check the header row, quoted fields and number of columns.</p>}

      {["uuid-generator", "uuid-validator", "sha256-hash"].includes(tool.slug) && conversionError && <p className="workbench__error" role="alert">{conversionError}</p>}

      {tool.slug === "base64-encoder-decoder" && conversionError && <p className="workbench__error" role="alert">Base64 conversion failed: {conversionError}. Use {base64Url ? "URL-safe Base64" : "standard Base64"} containing UTF-8 text, without a data URL prefix.</p>}
      {tool.slug === "json-to-typescript" && conversionError && <p className="workbench__error" role="alert">Could not generate TypeScript: {conversionError}. Paste valid JSON and fix the first syntax error.</p>}
      {tool.slug === "yaml-to-json" && conversionError && <p className="workbench__error" role="alert">Could not convert YAML: {conversionError}</p>}

      {["json-to-yaml", "json-to-markdown-table", "json-to-json-schema"].includes(tool.slug) && conversionError && <p className="workbench__error" role="alert">Could not convert input: {conversionError} {tool.slug === "json-to-markdown-table" ? "Paste an array of JSON objects and fix any syntax errors." : "Paste valid JSON and fix the first syntax error."}</p>}

      {["json-to-xml", "json-key-sorter", "json-to-csv"].includes(tool.slug) && conversionError && <p className="workbench__error" role="alert">Could not convert input: {conversionError} {tool.slug === "json-to-csv" ? "Paste an array of JSON objects." : "Check the input and correct the reported problem."}</p>}

      {tool.slug === "json-minifier" && conversionError && <p className="workbench__error" role="alert">Could not minify JSON: {conversionError} Fix the first syntax error and try again.</p>}
      {tool.slug === "json-escape-unescape" && conversionError && <p className="workbench__error" role="alert">Could not decode this JSON string: {conversionError} Include its surrounding double quotes and check the escape sequences.</p>}

      <div className={`editor-grid editor-grid--mobile-${mobilePanel}`}>
        <div className="editor-panel">
          <div className="editor-panel__head">
            <div className="editor-panel__identity">
              <h1>{tool.name}</h1>
              <p>{tool.description}</p>
              <label className="sr-only" htmlFor={`input-${tool.slug}`}>{tool.inputLabel}</label>
            </div>
            <div className="editor-panel__head-tools">
              <div className="editor-panel__actions">
                <button className="ghost-button" type="button" onClick={() => void loadSample()}>Use sample</button>
                <button className="ghost-button" type="button" onClick={() => setInput("")}>Clear</button>
                {tool.slug === "uuid-generator" && <button className="ghost-button" type="button" onClick={() => void execute()}>Regenerate UUIDs</button>}
                {tool.reverseSlug && <Link className="ghost-button" href={`/tools/${tool.reverseSlug}/`}>Reverse tool ↔</Link>}
              </div>
              <span className="editor-panel__stats">{input.length.toLocaleString()} chars · {inputBytes.toLocaleString()} B</span>
            </div>
          </div>
          <textarea
            id={`input-${tool.slug}`}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            autoComplete={tool.slug === "jwt-decoder" ? "off" : undefined}
            autoCapitalize={tool.slug === "jwt-decoder" ? "none" : undefined}
            spellCheck={false}
            aria-describedby={`status-${tool.slug}`}
          />
        </div>

        <div className="editor-panel editor-panel--output" ref={outputPanelRef}>
          <div className="editor-panel__head">
            <span className="editor-panel__label">{tool.outputLabel}</span>
            <div className="editor-panel__head-tools">
              <div className="editor-panel__options">
                {tool.directions && (
                  <div className="segmented" aria-label="Conversion direction">
                    {tool.directions.map((label, index) => (
                      <button key={label} className={direction === index ? "is-active" : ""} onClick={() => setDirection(index)} type="button">{label}</button>
                    ))}
                  </div>
                )}
                {tool.slug.includes("json") && !tool.slug.includes("minifier") && !["json-validator", "json-escape-unescape"].includes(tool.slug) && (
                  <div className="segmented segmented--small" aria-label="Indentation">
                    {[2, 4].map((size) => (
                      <button key={size} className={indent === size ? "is-active" : ""} onClick={() => setIndent(size)} type="button">{size} spaces</button>
                    ))}
                  </div>
                )}
              </div>
              <div className="editor-toolbar" role="toolbar" aria-label="Output actions">
                <button className={`icon-button ${showLineNumbers ? "is-active" : ""}`} type="button" aria-label={showLineNumbers ? "隐藏行号" : "显示行号"} data-tooltip={showLineNumbers ? "隐藏行号" : "显示行号"} onClick={() => setShowLineNumbers((current) => !current)}><span aria-hidden="true">#</span></button>
                <button className={`icon-button ${isMinified ? "is-active" : ""}`} type="button" aria-label={isMinified ? "恢复格式化" : "压缩 JSON"} data-tooltip={isMinified ? "恢复格式化" : "压缩 JSON"} onClick={toggleMinified} disabled={!parsedOutput.isJson && !(preserve && output)}><span className={`tool-icon tool-icon--minify ${isMinified ? "tool-icon--restore" : ""}`} aria-hidden="true" /></button>
                <button className={`icon-button ${copyConfirmed ? "is-active" : ""}`} type="button" aria-label={copyConfirmed ? "复制成功" : "复制"} data-tooltip={copyConfirmed ? "复制成功" : "复制"} onClick={() => void copyOutput()} disabled={!displayedOutput}><span className="tool-icon tool-icon--copy" aria-hidden="true" /></button>
                <button className="icon-button" type="button" aria-label="下载" data-tooltip="下载" onClick={downloadOutput} disabled={!displayedOutput}><span aria-hidden="true">⇩</span></button>
                <span className="editor-toolbar__separator" aria-hidden="true" />
                <button className={`icon-button ${collapsedPaths.size ? "is-active" : ""}`} type="button" aria-label={collapsedPaths.size ? "展开全部对象" : "折叠全部对象"} data-tooltip={collapsedPaths.size ? "展开全部对象" : "折叠全部对象"} onClick={toggleAllObjects} disabled={!canFold}><span className={`tool-icon fold-icon ${collapsedPaths.size ? "fold-icon--expand" : "fold-icon--collapse"}`} aria-hidden="true" /></button>
                <button className={`icon-button ${encodeEscapes ? "is-active" : ""}`} type="button" aria-label={encodeEscapes ? "显示字符（Decode）" : "保留转义（Encode）"} data-tooltip={encodeEscapes ? "显示字符（Decode）" : "保留转义（Encode）"} onClick={() => setEncodeEscapes((current) => !current)} disabled={!parsedOutput.isJson}><span aria-hidden="true" className="escape-icon">{"\\"}</span></button>
                <button className={`icon-button icon-button--rainbow ${rainbowBrackets ? "is-active" : ""}`} type="button" aria-label={rainbowBrackets ? "关闭彩虹括号" : "开启彩虹括号"} data-tooltip={rainbowBrackets ? "关闭彩虹括号" : "开启彩虹括号"} onClick={() => setRainbowBrackets((current) => !current)} disabled={!parsedOutput.isJson || isMinified}><span aria-hidden="true">{`{}`}</span></button>
                <button className={`icon-button ${isOutputFullscreen ? "is-active" : ""}`} type="button" aria-label={isOutputFullscreen ? "退出全屏" : "全屏"} data-tooltip={isOutputFullscreen ? "退出全屏" : "全屏"} onClick={() => void toggleFullscreen()}><span aria-hidden="true">⛶</span></button>
                {copyConfirmed ? <span className="copy-feedback" role="status">✓ 复制成功</span> : null}
              </div>
              <span className="editor-panel__stats">{displayedOutput.length.toLocaleString()} chars · {outputBytes.toLocaleString()} B</span>
            </div>
          </div>
          <OutputViewer
            output={displayedOutput}
            jsonValue={parsedOutput.value}
            isJson={parsedOutput.isJson}
            isMinified={isMinified}
            indentSize={indent}
            showLineNumbers={showLineNumbers}
            encodeEscapes={encodeEscapes}
            rainbowBrackets={rainbowBrackets}
            collapsedPaths={collapsedPaths}
            onTogglePath={toggleObject}
          />
        </div>
      </div>

      {tool.slug === "jwt-decoder" && <JwtClaimsReview value={parsedOutput.isJson ? parsedOutput.value : null} checkedAt={jwtCheckedAt} error={conversionError} onRefresh={() => void execute()} />}
      <div id={`status-${tool.slug}`} className="sr-only" role="status" aria-live="polite">{message}</div>
    </section>
  );
}
