// Preserve worker files with native dynamic imports so Next.js/Turbopack
// does not rewrite them into missing bundle chunks.
import { copyFile, mkdir } from "node:fs/promises";

const ffmpegEntry = import.meta.resolve("@ffmpeg/ffmpeg/worker");
const ffmpegDest = new URL("../public/workers/ffmpeg/", import.meta.url);
await mkdir(ffmpegDest, { recursive: true });
for (const file of ["worker.js", "const.js", "errors.js"]) {
  await copyFile(new URL(file, ffmpegEntry), new URL(file, ffmpegDest));
}

const pdfWorkerEntry = import.meta.resolve("pdfjs-dist/build/pdf.worker.min.mjs");
const pdfDest = new URL("../public/workers/pdfjs/", import.meta.url);
await mkdir(pdfDest, { recursive: true });
await copyFile(new URL(pdfWorkerEntry), new URL("pdf.worker.min.mjs", pdfDest));
