"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { decodeImage, encodeImage, imageLimit } from "@/lib/image-base64";

type Preview = ReturnType<typeof encodeImage> & { width: number; height: number };

export function ImageBase64Workbench() {
  const [decode, setDecode] = useState(false);
  const [raw, setRaw] = useState(false);
  const [text, setText] = useState("");
  const [result, setResult] = useState<Preview | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const request = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const output = result ? (raw ? result.raw : result.url) : "";

  function reset() {
    request.current++;
    setResult(null);
    setError("");
    setMessage("");
    if (fileInput.current) fileInput.current.value = "";
  }

  function changeMode(next: boolean) {
    if (next === decode) return;
    setText(next ? output : "");
    setDecode(next);
    reset();
  }

  async function convert(source: File | string | null) {
    reset();
    const id = request.current;
    setMessage("Checking image…");
    try {
      let image: ReturnType<typeof encodeImage>;
      if (typeof source === "string") image = decodeImage(source);
      else {
        let blob: Blob;
        if (source === null) {
          const response = await fetch("/samples/qr-code.png");
          if (!response.ok) throw new Error("Could not load the sample image.");
          blob = await response.blob();
        } else blob = source;
        if (blob.size > imageLimit) throw new Error("The image exceeds the 2 MiB limit.");
        image = encodeImage(new Uint8Array(await blob.arrayBuffer()));
      }
      if (id !== request.current) return;
      const preview = new window.Image();
      preview.src = image.url;
      try {
        await preview.decode();
      } catch {
        throw new Error("The browser could not decode this image. Check that the file is complete.");
      }
      if (id !== request.current) return;
      if (!preview.naturalWidth || !preview.naturalHeight || preview.naturalWidth * preview.naturalHeight > 16000000)
        throw new Error("Choose an image up to 16 megapixels.");
      if (source === null && decode) setText(image.url);
      setResult({ ...image, width: preview.naturalWidth, height: preview.naturalHeight });
      setMessage("");
    } catch (e) {
      if (id === request.current) {
        setMessage("");
        setError(e instanceof Error ? e.message : "Unable to read this image.");
      }
    }
  }

  async function copy() {
    const id = request.current;
    try {
      await navigator.clipboard.writeText(output);
      if (id === request.current) setMessage("Copied");
    } catch {
      if (id === request.current) setMessage("Select the result and copy manually.");
    }
  }

  return (
    <section className="utility-workbench local-converter image64" aria-label="Image Base64 workspace">
      <header className="utility-workbench__hero">
        <div>
          <h1>Image to Base64</h1>
          <p>Convert an image to a data URL or decode Base64 back to an image. Files stay in this tab.</p>
        </div>
        <div className="utility-workbench__hero-actions">
          <button className="ghost-button" type="button" onClick={() => void convert(null)}>
            Use sample PNG
          </button>
          <button
            className="ghost-button"
            type="button"
            onClick={() => {
              reset();
              setText("");
            }}
          >
            Clear
          </button>
        </div>
      </header>
      <div className="local-modes">
        <div role="group" aria-label="Conversion direction">
          <button type="button" aria-pressed={!decode} onClick={() => changeMode(false)}>
            Image to Base64
          </button>
          <button type="button" aria-pressed={decode} onClick={() => changeMode(true)}>
            Base64 to image
          </button>
        </div>
        {!decode && (
          <div role="group" aria-label="Output format">
            <button
              type="button"
              aria-pressed={!raw}
              onClick={() => {
                setRaw(false);
                setMessage("");
              }}
            >
              Data URL
            </button>
            <button
              type="button"
              aria-pressed={raw}
              onClick={() => {
                setRaw(true);
                setMessage("");
              }}
            >
              Raw Base64
            </button>
          </div>
        )}
      </div>
      <div className="utility-workbench__grid">
        <div className="panel-surface image64-preview">
          <strong>{decode ? "Image preview" : "Source image"}</strong>
          {!decode && (
            <>
              <input
                type="file"
                ref={fileInput}
                hidden
                aria-label="Image file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void convert(file);
                }}
              />
              <button type="button" className="primary-button" onClick={() => fileInput.current?.click()}>
                Choose image
              </button>
            </>
          )}
          {result ? (
            <Image
              unoptimized
              src={result.url}
              width={result.width}
              height={result.height}
              alt="Converted image preview"
            />
          ) : (
            <p>
              {decode
                ? "Paste a data URL or raw Base64 and select Decode image."
                : "Choose a file or try the included QR image."}
            </p>
          )}
          <small>
            {result
              ? result.format.toUpperCase() +
                " · " +
                result.width +
                " × " +
                result.height +
                " · " +
                result.size.toLocaleString() +
                " bytes"
              : "PNG, JPEG, WebP or GIF · 2 MiB · 16 MP"}
          </small>
        </div>
        <div className="panel-surface">
          <label htmlFor="base64-image-text">{decode ? "Base64 input" : raw ? "Raw Base64" : "Image data URL"}</label>
          <textarea
            id="base64-image-text"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="none"
            readOnly={!decode}
            value={decode ? text : output}
            onChange={(e) => {
              reset();
              setText(e.target.value);
            }}
            placeholder={decode ? "data:image/png;base64,…" : "Encoded image appears here"}
          />
          <small>{(decode ? text : output).length.toLocaleString()} characters</small>
        </div>
      </div>
      {error && (
        <p className="image64-error" role="alert">
          {error}
        </p>
      )}
      <footer>
        <span role="status">{message || "Original bytes and metadata are preserved."}</span>
        {decode ? (
          <>
            {result && (
              <a className="ghost-button" href={result.url} download={"decoded." + result.format}>
                Download image
              </a>
            )}
            <button type="button" className="primary-button" disabled={!text.trim()} onClick={() => void convert(text)}>
              Decode image
            </button>
          </>
        ) : (
          <button type="button" className="primary-button" disabled={!output} onClick={() => void copy()}>
            Copy result
          </button>
        )}
      </footer>
    </section>
  );
}
