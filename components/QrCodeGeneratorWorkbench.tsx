"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { defaultQrSettings, generateQr, qrGeneratorSample, type QrSettings } from "@/lib/qr-generator";

export function QrCodeGeneratorWorkbench() {
  const [input, setInput] = useState(qrGeneratorSample);
  const [settings, setSettings] = useState(defaultQrSettings);
  const [result, setResult] = useState<{ key: string; png?: string; svg?: string; bytes?: number; error?: string } | null>(null);
  const key = JSON.stringify([input, settings]);
  const current = result?.key === key ? result : null;
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      try { const generated = await generateQr(input, settings); if (active) setResult({ key, ...generated }); }
      catch (error) { if (active) setResult({ key, error: error instanceof Error ? error.message : "Could not generate this QR code." }); }
    }, 180);
    return () => { active = false; window.clearTimeout(timer); };
  }, [input, key, settings]);
  function download(format: "png" | "svg") {
    if (!current?.png || !current.svg) return;
    const link = document.createElement("a");
    const url = format === "svg" ? URL.createObjectURL(new Blob([current.svg], { type: "image/svg+xml;charset=utf-8" })) : current.png;
    link.href = url; link.download = `xxf-qr-code.${format}`; link.click();
    if (format === "svg") URL.revokeObjectURL(url);
  }
  return <section className="practical-workbench qr-generator" aria-label="QR Code Generator workspace">
    <header><h1>QR Code Generator</h1><p>Create a static QR code from a URL or text locally. Download PNG or SVG, then test the finished code.</p></header>
    <div className="practical-columns">
      <div className="practical-input">
        <label className="practical-textarea">URL or text<textarea value={input} onChange={event => setInput(event.target.value)} spellCheck={false} /></label>
        <div className="practical-actions"><button type="button" onClick={() => setInput(qrGeneratorSample)}>Use URL sample</button><button type="button" onClick={() => setInput("Hello XXF\n你好 🚀")}>Use text sample</button><button type="button" onClick={() => setInput("")}>Clear</button></div>
        <div className="practical-settings">
          <label>PNG size<select value={settings.size} onChange={event => setSettings({ ...settings, size: Number(event.target.value) })}>{[256, 512, 1024].map(size => <option key={size} value={size}>{size} × {size} px</option>)}</select></label>
          <label>Error correction<select value={settings.level} onChange={event => setSettings({ ...settings, level: event.target.value as QrSettings["level"] })}>{["L", "M", "Q", "H"].map(level => <option value={level} key={level}>{level}{level === "M" ? " (default)" : ""}</option>)}</select></label>
          <label>Foreground color<input type="color" value={settings.dark} onChange={event => setSettings({ ...settings, dark: event.target.value })} /></label>
          <label>Background color<input type="color" value={settings.light} onChange={event => setSettings({ ...settings, light: event.target.value })} /></label>
        </div>
        <p className="practical-note">Up to 1,000 UTF-8 bytes · Four-module quiet zone · No URL visit, shortening or scan tracking</p>
        <p className="practical-note">This tool requires a darker foreground and lighter background with at least 3:1 contrast. This does not guarantee scan reliability.</p>
      </div>
      <div className="qr-generator__output">
        {current?.png ? <div className="qr-generator__preview"><Image unoptimized src={current.png} alt="Generated QR code preview" width={settings.size} height={settings.size} /></div> : <div className="qr-generator__placeholder">{input ? "Preview appears after valid settings are applied." : "Add a URL or text to begin."}</div>}
        {current?.error && input && <p className="workbench__error" role="alert">{current.error}</p>}
        <p role="status">{current?.png ? `QR code ready · ${current.bytes} UTF-8 bytes · ${settings.size} × ${settings.size} PNG · Level ${settings.level}` : !input ? "Add a URL or text to begin." : current?.error ? "No downloadable code. Correct the content or settings." : "Generating locally…"}</p>
        <div className="practical-actions"><button type="button" disabled={!current?.png} onClick={() => download("png")}>Download PNG</button><button type="button" disabled={!current?.svg} onClick={() => download("svg")}>Download SVG</button></div>
        <Link href="/tools/qr-code-decoder/">Verify the downloaded image with QR Code Decoder →</Link>
      </div>
    </div>
  </section>;
}
