"use client";

import { useState, type ChangeEvent } from "react";
import { createM3u } from "@/lib/m3u-playlist";

export function M3uPlaylistBuilder() {
  const [input, setInput] = useState("");
  const [previous, setPrevious] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<ReturnType<typeof createM3u> | null>(null);

  function update(value: string, remember = false) {
    setPrevious(remember ? input : "");
    setInput(value);
    setError("");
    setPreview(null);
    if (!value.trim()) return;
    try {
      setPreview(createM3u(value));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check the entries.");
    }
  }

  function addFiles(event: ChangeEvent<HTMLInputElement>) {
    const names = Array.from(event.target.files ?? [], file => file.name);
    event.target.value = "";
    if (!names.length) return;
    if (names.some(name => /[\r\n]/.test(name) || name.trim() !== name)) {
      setError("Remove line breaks or leading and trailing spaces from filenames first.");
      setPreview(null);
      return;
    }
    update([input.trimEnd(), ...names].filter(Boolean).join("\n"));
  }

  function organize(sort: boolean) {
    if (!preview) return;
    const entries = preview.text.trimEnd().split("\n").slice(1);
    const ordered = sort ? entries.sort((a,b) => a.localeCompare(b, "en", {numeric: true})) : [...new Set(entries)];
    update(ordered.join("\n"), true);
  }

  function download() {
    if (!preview) return;
    const url = URL.createObjectURL(new Blob([preview.text], { type: "audio/x-mpegurl;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "videos.m3u";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  return (
    <section id="m3u-playlist" className="m3u-builder" aria-labelledby="m3u-title">
      <h2 id="m3u-title">Video to M3U playlist maker</h2>
      <p>Already have playable videos? List them in playback order. Save videos.m3u beside your local files and open it in a playlist player. No video encoding is needed.</p>
      <label htmlFor="m3u-files">Add video filenames from the same folder</label>
      <input type="file" id="m3u-files" multiple accept=".mp4,.webm,.mov,.mkv,.avi,.m4v,.mpeg,.mpg,.ts" onChange={addFiles} />
      <label htmlFor="m3u-entries">Filenames or direct HTTPS video URLs, one per line</label>
      <textarea id="m3u-entries" spellCheck={false} value={input} placeholder={"Intro.mp4\nLesson 1.mp4"} onChange={e => update(e.target.value)} />
      <p>Only filenames are read. Links are saved as written and never fetched here. Use public URLs you trust and keep private access links out of shared playlists.</p>
      {error && <p role="alert">{error}</p>}
      <div className="video-converter__actions">
        <button type="button" className="ghost-button" disabled={!preview} onClick={() => organize(true)}>Sort by name (2 before 10)</button>
        <button type="button" className="ghost-button" disabled={!preview} onClick={() => organize(false)}>Remove exact duplicates</button>
        <button type="button" className="ghost-button" disabled={!previous} onClick={() => update(previous)}>Undo</button>
      </div>
      {preview && <pre aria-label="M3U preview">{preview.text}</pre>}
      <div className="video-converter__actions">
        <button type="button" className="primary-button" disabled={!preview} onClick={download}>Download M3U</button>
        <button type="button" className="ghost-button" onClick={() => update("")}>Clear list</button>
        <span role="status">{preview && `${preview.count} video${preview.count === 1 ? "" : "s"} in playlist`}</span>
      </div>
    </section>
  );
}
