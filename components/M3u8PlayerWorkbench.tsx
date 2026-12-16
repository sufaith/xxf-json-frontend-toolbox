"use client";

import { useEffect, useRef, useState } from "react";
import { playbackError } from "@/lib/hls-report";

export function M3u8PlayerWorkbench() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<{ destroy: () => void } | null>(null);
  const [input, setInput] = useState("");
  const [stream, setStream] = useState<{ url: string; id: number } | null>(null);
  const serial = useRef(0);
  const [engine, setEngine] = useState("");
  const [playlist, setPlaylist] = useState("");
  const [picture, setPicture] = useState("");
  const [status, setStatus] = useState("Paste an M3U8 URL to start.");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !stream) return;
    const streamUrl = stream.url;
    const media = video;
    let cancelled = false;
    const clearPlayer = () => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
      media.removeAttribute("src");
      media.load();
    };

    async function attachStream() {
      try {
        const { default: Hls } = await import("hls.js");
        if (cancelled) return;
        media.crossOrigin = "anonymous";

        // Chromium can report "maybe" for HLS even though it cannot play an
        // M3U8 URL directly. Use MSE/Hls.js first, then fall back to native
        // HLS for Safari and other browsers that genuinely support it.
        if (Hls.isSupported()) {
          setEngine("Hls.js · MSE");
          const player = new Hls({ enableWorker: true, lowLatencyMode: false, backBufferLength: 90 });
          hlsRef.current = player;
          player.on(Hls.Events.MANIFEST_PARSED, () => {
            if (!cancelled) {
              setIsLoading(false);
              setStatus("Playlist parsed · loading media");
            }
          });
          player.on(Hls.Events.LEVEL_LOADED, (_event, { details }) => {
            if (cancelled) return;
            const parts = details.fragments.length;
            setPlaylist((details.live ? "Open playlist" : "Finalized playlist") + " · " +
              parts + (parts === 1 ? " segment" : " segments") + " · " +
              details.totalduration.toFixed(2) + " s listed");
          });
          player.on(Hls.Events.ERROR, (_event, data) => {
            if (!data.fatal || cancelled) return;
            setIsLoading(false);
            setError(data.type === Hls.ErrorTypes.NETWORK_ERROR ? playbackError(data.details, data.response?.code) : "This HLS stream could not be decoded. Check codec support and the media files.");
            player.destroy();
            hlsRef.current = null;
          });
          player.loadSource(streamUrl);
          player.attachMedia(media);
          return;
        }

        if (media.canPlayType("application/vnd.apple.mpegurl")) {
          setEngine("Native HLS");
          media.src = streamUrl;
          media.load();
          if (!cancelled) setStatus("Waiting for native HLS…");
          return;
        }

        throw new Error("This browser cannot play HLS streams.");
      } catch (loadError) {
        if (!cancelled) {
          setIsLoading(false);
          setError(loadError instanceof Error ? loadError.message : "HLS playback is not available in this browser.");
        }
      }
    }

    void attachStream();
    return () => {
      cancelled = true;
      clearPlayer();
    };
  }, [stream]);

  function resetPlayer() {
    setStream(null);
    setError("");
    setIsLoading(false);
    setStatus("Paste an M3U8 URL to start.");
    setEngine("");
    setPlaylist("");
    setPicture("");
  }

  function startStream(value: string) {
    resetPlayer();
    try {
      const parsed = new URL(value.trim());
      if (!/^https?:$/.test(parsed.protocol) || parsed.username || parsed.password) throw new Error();
      setStream({ url: parsed.href, id: ++serial.current });
      setIsLoading(true);
      setStatus("Preparing stream…");
    } catch {
      setError("Enter a complete public HTTP or HTTPS playlist URL without credentials.");
    }
  }

  function loadStream(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startStream(input);
  }

  function useSample() {
    const url = new URL("/samples/hls/playlist.m3u8", window.location.origin).href;
    setInput(url);
    startStream(url);
  }

  function readPicture(video: HTMLVideoElement) {
    if (video.videoWidth) setPicture(video.videoWidth + " × " + video.videoHeight);
  }

  return (
    <section className="video-player-workbench" aria-label="M3U8 Video Player workspace">
      <header className="utility-workbench__hero video-player__hero">
        <div><h1>M3U8 Player Online</h1><p>Test an HLS stream URL, check video resolution and trace playlist or segment errors in your browser.</p></div>
      </header>
      <form className="video-player__form" onSubmit={loadStream}>
        <label htmlFor="m3u8-url">M3U8 stream URL</label>
        <div className="video-player__input-row"><input id="m3u8-url" value={input} onChange={(event) => { resetPlayer(); setInput(event.target.value); }} placeholder="https://example.com/playlist.m3u8" spellCheck={false} /><button type="submit" className="primary-button" disabled={!input.trim() || isLoading}>{isLoading ? "Loading…" : "Load stream"}</button></div>
        <div className="video-player__actions"><button type="button" className="ghost-button" onClick={useSample}>Load 13s HLS sample</button><button type="button" className="ghost-button" onClick={() => { setInput(""); resetPlayer(); }}>Clear</button><span>Playback stays in your browser · no upload</span></div>
      </form>
      <div className="video-player__stage">
        {stream ? <video key={stream.id} ref={videoRef} controls playsInline preload="metadata" crossOrigin="anonymous"
          onError={(event) => {
            setIsLoading(false);
            const code = event.currentTarget.error?.code;
            setError(previous => previous || (code === 4 ? "The browser could not decode this HLS stream." : "The video element could not load this stream."));
          }}
          onResize={event => readPicture(event.currentTarget)}
          onLoadedMetadata={event => {
            readPicture(event.currentTarget);
            setIsLoading(false);
            setStatus("Ready · press play");
          }}
          onPlaying={() => setStatus("Playing")}
          onPause={() => setStatus("Paused")}
          onEnded={() => setStatus("Playback complete")}
        /> : <div className="video-player__placeholder"><span aria-hidden="true">▶</span><b>Your stream will appear here</b><small>Paste a public .m3u8 URL above to begin.</small></div>}
      </div>
      <div className="video-player__status" role="status" aria-live="polite"><span className={error ? "is-error" : ""}>{error || status}</span><span>{engine || "Hls.js + Native HLS fallback"}</span></div>
      {(picture || playlist) && <div className="hls-readout" aria-label="HLS stream details">
        {picture && <strong>{picture}</strong>}
        {playlist && <span>{playlist}</span>}
      </div>}
      <p className="video-player__note">The sample is a silent 320 × 180 test pattern. Hls.js shows the current media playlist. Native HLS exposes fewer details. The stream host must allow browser playback with CORS headers. DRM-protected, private or region-locked streams may not work.</p>
    </section>
  );
}
