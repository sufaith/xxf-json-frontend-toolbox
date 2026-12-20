"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { qrDetails, QR_IMAGE_ACCEPT, validateQrFile } from "@/lib/qr-code";

type QrResult = { text: string; bytes: number; version: number };

export function QrCodeDecoderWorkbench() {
  const inputRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef(0);
  const [preview, setPreview] = useState<{ src: string; name: string } | null>(null);
  const [result, setResult] = useState<QrResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [dragging, setDragging] = useState(false);

  useEffect(() => () => { requestRef.current += 1; }, []);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.src); }, [preview]);

  const decodeFile = useCallback(async (file: File) => {
    const request = ++requestRef.current;
    setResult(null);
    setError("");
    setNotice("");
    setPreview(null);
    setBusy(true);
    try {
      validateQrFile(file);
      const src = URL.createObjectURL(file);
      setPreview({ src, name: file.name || "Pasted image" });
      const { decodeQrImage } = await import("@/lib/qr-code");
      const decoded = await decodeQrImage(src, () => request === requestRef.current);
      if (request === requestRef.current) setResult(decoded);
    } catch (cause) {
      if (request === requestRef.current) setError(cause instanceof Error ? cause.message : "Could not decode this image. Try another file.");
    } finally {
      if (request === requestRef.current) setBusy(false);
    }
  }, []);

  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const file = Array.from(event.clipboardData?.items ?? []).find((item) => item.kind === "file" && item.type.startsWith("image/"))?.getAsFile();
      if (file) {
        event.preventDefault();
        void decodeFile(file);
      }
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [decodeFile]);

  function clear() {
    requestRef.current += 1;
    setPreview(null);
    setResult(null);
    setError("");
    setNotice("");
    setBusy(false);
    setDragging(false);
  }

  async function loadSample(location = false) {
    const request = ++requestRef.current;
    setBusy(true);
    setResult(null);
    setPreview(null);
    setError("");
    setNotice("");
    try {
      const response = await fetch(location ? "/samples/qr-location.png" : "/samples/qr-code.png");
      if (!response.ok) throw new Error("The sample could not be loaded. Choose an image instead.");
      const blob = await response.blob();
      if (request === requestRef.current) await decodeFile(new File([blob], location ? "xxf-location.png" : "xxf-qr-sample.png", { type: "image/png" }));
    } catch (cause) {
      if (request === requestRef.current) {
        setError(cause instanceof Error ? cause.message : "The sample could not be loaded.");
        setBusy(false);
      }
    }
  }

  const details = result ? qrDetails(result.text) : null;

  async function copyResult(text = result?.text ?? "") {
    if (!result) return;
    const request = requestRef.current;
    try {
      await navigator.clipboard.writeText(text);
      if (request === requestRef.current) setNotice("Copied to clipboard");
    } catch {
      if (request === requestRef.current) setNotice("Copy unavailable. Select the decoded text and copy it manually.");
    }
  }

  function downloadResult() {
    if (!result) return;
    const src = URL.createObjectURL(new Blob([result.text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = src;
    link.download = "qr-code-result.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(src), 1000);
  }

  return (
    <section className="utility-workbench qr-workbench" aria-label="QR Code Decoder workspace">
      <header className="utility-workbench__hero">
        <div><h1>QR Code Decoder</h1><p>Extract a link, location or Wi-Fi text from a QR image or screenshot. Review the result without opening the link.</p></div>
        <div className="utility-workbench__hero-actions">
          <button type="button" className="ghost-button" onClick={() => void loadSample()}>Use sample</button>
          <button type="button" className="ghost-button" onClick={() => void loadSample(true)}>Location sample</button>
          <button type="button" className="ghost-button" onClick={clear}>Clear</button>
        </div>
      </header>
      <div className="utility-workbench__grid">
        <div className="panel-surface qr-input">
          <div className="utility-workbench__output-head"><span>QR code image</span><small>Local processing</small></div>
          <div
            className={`qr-dropzone${dragging ? " is-dragging" : ""}`}
            onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
            onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              const file = event.dataTransfer.files[0];
              if (file) void decodeFile(file);
            }}
          >
            {preview ? (
              <>
                {/* Object URLs are local file previews, not remote optimized assets. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="qr-preview" src={preview.src} alt="Selected QR code image" />
                <p className="qr-filename">{preview.name}</p>
              </>
            ) : <><span className="qr-dropzone__icon" aria-hidden="true">▦</span><h2>Drop a QR code image here</h2><p>or paste a screenshot with Ctrl / ⌘ + V</p></>}
            <button type="button" className="primary-button" onClick={() => inputRef.current?.click()}>{preview ? "Choose another image" : "Choose image"}</button>
            <input ref={inputRef} type="file" accept={QR_IMAGE_ACCEPT} aria-label="Choose QR code image" className="sr-only" onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void decodeFile(file);
            }} />
            <small>PNG, JPEG, WebP, GIF or BMP · up to 20 MB</small>
          </div>
          <div className="utility-workbench__hint">Nothing is uploaded · one QR code per image · no camera access needed</div>
        </div>
        <div className="utility-workbench__output panel-surface qr-output" aria-busy={busy}>
          <div className="utility-workbench__output-head"><label htmlFor="qr-decoded-text">Decoded text</label>{result && <small>{result.bytes} bytes · QR v{result.version}</small>}</div>
          <p className={`qr-status${error ? " qr-status--error" : ""}`} role="status">{busy ? "Decoding image…" : error || (result ? "QR code decoded" : "Choose an image to see its decoded content")}</p>
          {details?.kind === "link" && <div className="qr-details">
            <strong>QR link · {details.protocol}</strong>
            <p>Host <bdi>{details.host}</bdi></p>
            <p>Path <bdi>{details.path}</bdi></p>
            <small>Parsed locally. Redirects have not been followed.</small>
          </div>}
          {details?.kind === "location" && <div className="qr-details">
            <strong>QR location</strong>
            <p>Latitude {details.latitude} · Longitude {details.longitude}</p>
            <button type="button" onClick={() => void copyResult(details.latitude + ", " + details.longitude)}>Copy coordinates</button>
          </div>}
          <textarea id="qr-decoded-text" readOnly value={result?.text ?? ""} spellCheck={false} placeholder="Decoded URLs, text, Wi-Fi details and other content appear here" />
          <div className="qr-output__actions">
            <button type="button" className="primary-button" disabled={!result || busy} onClick={() => void copyResult()}>Copy result</button>
            <button type="button" className="ghost-button" disabled={!result || busy} onClick={downloadResult}>Download text</button>
          </div>
          <p className="qr-notice" role="status">{notice}</p>
          <div className="utility-workbench__hint">Decoded content is displayed as text. Links never open automatically.</div>
        </div>
      </div>
    </section>
  );
}
