// For the converter's own VOD output only. Never interpret external playlist URIs as files.
export function inspectVod(playlist: string, files: string[]) {
  const lines = playlist.trim().split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines[0] !== "#EXTM3U" || lines.at(-1) !== "#EXT-X-ENDLIST") {
    throw new Error("The generated VOD playlist is incomplete.");
  }
  const remaining = new Set(files);
  const durations: number[] = [];
  let pending: number | undefined;
  for (const line of lines) {
    if (line.startsWith("#EXTINF:")) {
      const value = Number(line.slice(8).split(",")[0]);
      if (pending !== undefined || !Number.isFinite(value) || value <= 0) {
        throw new Error("Invalid segment duration in the generated playlist.");
      }
      pending = value;
    } else if (!line.startsWith("#")) {
      if (pending === undefined || !/^segment-\d+\.ts$/.test(line) || !remaining.delete(line)) {
        throw new Error("The playlist and generated TS files do not match.");
      }
      durations.push(pending);
      pending = undefined;
    }
  }
  if (remaining.size || pending !== undefined || !durations.length || files.length !== durations.length) {
    throw new Error("The generated HLS package is incomplete.");
  }
  return {
    duration: durations.reduce((sum, value) => sum + value, 0),
    shortest: durations.reduce((a,b) => Math.min(a,b)),
    longest: durations.reduce((a,b) => Math.max(a,b)),
  };
}

export function playbackError(detail: string, status?: number) {
  const part = /key/i.test(detail) ? "Encryption key" :
    /frag/i.test(detail) ? "Media segment" :
    /level|audioTrack/i.test(detail) ? "Variant playlist" : "M3U8 playlist";
  const reason = status === 404 ? "Check the file name and relative path." :
    status === 401 || status === 403 ? "Check access permissions or an expired link." :
    /pars/i.test(detail) ? "Check the response body and format." :
    "Check the HTTPS URL, network and CORS headers.";
  return [part, status ? " (HTTP " + status + ")" : "", " failed. ", reason].join("");
}

// Only count the continuous range at the playhead. A later range may follow a gap.
export function bufferedAhead(ranges: TimeRanges, time: number) {
  for (let index = 0; index < ranges.length; index++) {
    if (ranges.start(index) <= time && time < ranges.end(index)) {
      return ranges.end(index) - time;
    }
  }
  return 0;
}

export function liveTarget(ranges: TimeRanges, sync: number | null | undefined) {
  if (!ranges.length) return null;
  const start = ranges.start(ranges.length - 1);
  const end = ranges.end(ranges.length - 1);
  if (!Number.isFinite(end) || end <= start) return null;
  return sync != null && sync >= start && sync < end ? sync : Math.max(start, end - 3);
}
