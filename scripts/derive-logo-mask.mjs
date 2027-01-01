/**
 * Zeno Interactive — derived logo edge mask (ZENO-WEB-001-REV04)
 * ---------------------------------------------------------------
 * Reads the original transparent logo (`public/assets/brand/logos/zeno-logo-white.png`, never
 * modified) and derives `zeno-logo-edge-mask.png`: a white RGBA mask whose alpha is non-zero
 * only in a thin band just *inside* the glyph edges. The band comes from a chamfer distance
 * transform of the original alpha channel, so it is pixel-aligned with the original Zeno
 * geometry — nothing is redrawn, re-typed or scaled.
 *
 * The metallic reflection uses it on the "Geometric Edge Reflection" layer (the specular light
 * catches the sharp edges of the Z symbol only while the light passes them).
 *
 *   node scripts/derive-logo-mask.mjs      (also runs via `npm run assets:mask`)
 */
import sharp from 'sharp';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const abs = (p) => path.join(ROOT, p);

const SOURCE = 'public/assets/brand/logos/zeno-logo-white.png';
const TARGET = 'public/assets/brand/logos/zeno-logo-edge-mask.png';

/** Width of the edge band in source pixels (≈ 1.6 px at the 172 px header display width). */
const BAND_PX = 9;
/** >1 keeps the highlight closer to the outline and softer towards the glyph interior. */
const FALLOFF = 1.35;
/** Alpha threshold (0–255) that separates glyph from background for the distance transform. */
const SOLID = 128;

const { data, info } = await sharp(abs(SOURCE))
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;
const C = info.channels;
const count = W * H;

const alpha = new Uint8Array(count);
for (let i = 0; i < count; i++) alpha[i] = data[i * C + 3];

// Chamfer 3-4 distance transform (in pixels) from every glyph pixel to the nearest background.
const INF = 1e6;
const SQRT2 = Math.SQRT2;
const dist = new Float32Array(count);
for (let i = 0; i < count; i++) dist[i] = alpha[i] >= SOLID ? INF : 0;

const relax = (x, y, nx, ny, cost) => {
  if (nx < 0 || ny < 0 || nx >= W || ny >= H) return;
  const d = dist[ny * W + nx] + cost;
  const i = y * W + x;
  if (d < dist[i]) dist[i] = d;
};
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    if (dist[y * W + x] === 0) continue;
    relax(x, y, x - 1, y, 1);
    relax(x, y, x, y - 1, 1);
    relax(x, y, x - 1, y - 1, SQRT2);
    relax(x, y, x + 1, y - 1, SQRT2);
  }
}
for (let y = H - 1; y >= 0; y--) {
  for (let x = W - 1; x >= 0; x--) {
    if (dist[y * W + x] === 0) continue;
    relax(x, y, x + 1, y, 1);
    relax(x, y, x, y + 1, 1);
    relax(x, y, x + 1, y + 1, SQRT2);
    relax(x, y, x - 1, y + 1, SQRT2);
  }
}

const out = Buffer.alloc(count * 4);
let edgePixels = 0;
for (let i = 0; i < count; i++) {
  const a = alpha[i];
  let e = 0;
  if (a > 0) {
    // d = 1 on the outline itself → full strength; fades to 0 at the inner edge of the band.
    const band = Math.max(0, 1 - (dist[i] - 1) / (BAND_PX - 1));
    e = Math.pow(band, FALLOFF) * (a / 255);
  }
  const v = Math.round(e * 255);
  if (v > 0) edgePixels++;
  out[i * 4] = 255;
  out[i * 4 + 1] = 255;
  out[i * 4 + 2] = 255;
  out[i * 4 + 3] = v;
}

// Palette PNG (white + 64 alpha levels) keeps the mask tiny (~15 KB) with no visible banding.
await sharp(out, { raw: { width: W, height: H, channels: 4 } })
  .png({ palette: true, colours: 64, quality: 90, compressionLevel: 9, effort: 10 })
  .toFile(abs(TARGET));

const { size } = await stat(abs(TARGET));
console.log(
  `[logo-mask] ${TARGET}: ${W}×${H}, ${edgePixels} edge pixels, ${(size / 1024).toFixed(1)} KB`,
);
