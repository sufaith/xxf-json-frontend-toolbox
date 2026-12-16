export const hlsSamples = [
  { id: "adaptive", name: "Adaptive · 180p and 360p", path: "/samples/hls/master.m3u8" },
  { id: "180p", name: "180p · 320 × 180", path: "/samples/hls/playlist.m3u8" },
  { id: "360p", name: "360p · 640 × 360", path: "/samples/hls/360p/playlist.m3u8" },
] as const;

// A shared link may select a bundled example only. Never load a user-supplied
// external stream automatically from a fragment or query parameter.
export function sampleFromHash(hash: string) {
  return hlsSamples.find(sample => hash === "#sample-" + sample.id);
}
