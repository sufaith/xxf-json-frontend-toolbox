import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import QRCode from "qrcode";
import { PNG } from "pngjs";
import { decodeQrPixels, qrScanSizes, validateQrFile, MAX_QR_FILE_BYTES } from "../lib/qr-code.ts";

async function pixels(text, options = {}) {
  return PNG.sync.read(await QRCode.toBuffer(text, { width: 320, margin: 4, ...options }));
}

const decode = (image) => decodeQrPixels(new Uint8ClampedArray(image.data), image.width, image.height);

test("the public sample decodes to the documented XXF URL", async () => {
  const image = PNG.sync.read(await readFile(new URL("../public/samples/qr-code.png", import.meta.url)));
  const result = await decode(image);
  assert.equal(result?.text, "https://xxf.app/");
  assert.equal(result?.bytes, 16);
});

test("QR decoding preserves Unicode, Wi-Fi syntax and untrusted text exactly", async () => {
  for (const text of ["你好，XXF 🚀\n第二行", "WIFI:T:WPA;S:Example;P:pass123;;", '<script>alert("test")</script>', "javascript:alert(1)"]) {
    assert.equal((await decode(await pixels(text)))?.text, text);
  }
});

test("rotated and inverted QR images remain readable", async () => {
  const text = "https://xxf.app/tools/qr-code-decoder/";
  const image = await pixels(text);
  const rotated = { width: image.height, height: image.width, data: new Uint8ClampedArray(image.data.length) };
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      const source = (y * image.width + x) * 4;
      const target = (x * image.height + image.height - 1 - y) * 4;
      rotated.data.set(image.data.subarray(source, source + 4), target);
    }
  }
  assert.equal((await decode(rotated))?.text, text);
  const inverted = await pixels(text, { color: { dark: "#ffffff", light: "#000000" } });
  assert.equal((await decode(inverted))?.text, text);
});

test("a blank image has no QR result", async () => {
  assert.equal(await decode({ data: new Uint8ClampedArray(320 * 320 * 4).fill(255), width: 320, height: 320 }), null);
});

test("file and image bounds reject invalid inputs and cap scan memory", () => {
  for (const type of ["image/png", "image/jpeg", "image/webp", "image/gif", "image/bmp"]) {
    assert.doesNotThrow(() => validateQrFile({ type, size: 100 }));
  }
  assert.throws(() => validateQrFile({ type: "text/plain", size: 10 }), /PNG/);
  assert.throws(() => validateQrFile({ type: "image/png", size: 0 }), /empty/);
  assert.throws(() => validateQrFile({ type: "image/png", size: MAX_QR_FILE_BYTES + 1 }), /20 MB/);
  assert.deepEqual(qrScanSizes(320, 320), [{ width: 320, height: 320 }]);
  assert.deepEqual(qrScanSizes(8000, 4000), [{ width: 1024, height: 512 }, { width: 2048, height: 1024 }, { width: 4096, height: 2048 }]);
  assert.throws(() => qrScanSizes(10000, 10000), /40 million/);
  assert.throws(() => qrScanSizes(0, 10), /40 million/);
});
