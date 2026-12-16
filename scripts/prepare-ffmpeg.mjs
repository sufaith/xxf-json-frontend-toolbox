// Preserve the worker's native dynamic import. Turbopack replaces import(coreURL)
// with a missing-module error when the worker passes through the app bundle.
import { copyFile, mkdir } from "node:fs/promises";

const entry = import.meta.resolve("@ffmpeg/ffmpeg/worker");
const dest = new URL("../public/workers/ffmpeg/", import.meta.url);
await mkdir(dest, { recursive: true });
for (const file of ["worker.js", "const.js", "errors.js"]) {
  await copyFile(new URL(file, entry), new URL(file, dest));
}
