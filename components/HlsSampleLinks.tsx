"use client";

import Link from "next/link";
import { useState } from "react";
import { hlsSamples } from "@/lib/hls-samples";

function SampleRow({ sample }: { sample: typeof hlsSamples[number] }) {
  const url = "https://xxf.app" + sample.path;
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Copied");
    } catch {
      setMessage("Select the URL above to copy it manually.");
    }
    window.setTimeout(() => setMessage(""), 3000);
  }

  return (
    <li>
      <strong>{sample.name}</strong>
      <code>{url}</code>
      <div>
        <button type="button" aria-label={`Copy ${sample.id} URL`} onClick={copy}>Copy URL</button>
        <Link prefetch={false} href={`/tools/m3u8-player/#sample-${sample.id}`} aria-label={`Play ${sample.id} sample`}>Try in player →</Link>
        <span role="status">{message}</span>
      </div>
    </li>
  );
}

export function HlsSampleLinks() {
  return (
    <ul className="hls-samples" aria-label="HLS test stream URLs">
      {hlsSamples.map(sample => <SampleRow key={sample.id} sample={sample} />)}
    </ul>
  );
}
