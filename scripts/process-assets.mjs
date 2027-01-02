/**
 * Zeno Interactive — asset pipeline
 * --------------------------------
 * Reproducible generation of every derived web asset from the master sources in
 * `docs/references/source-assets/` and `docs/references/homepage-reference.png`.
 *
 *   npm run assets
 *
 * The hero background is the user-approved final artwork (REV02) — the untouched
 * original is archived at `public/assets/homepage/hero/hero-zeno-original.png` and only
 * its 2K WebP derivative is generated here. The Magic Card: Aetherion cover is the
 * official Steam main capsule (REV07) — its untouched original is archived at
 * `public/assets/games/aetherion/aetherion-main-capsule-original.png` and only the 2K
 * WebP derivative is generated here. The neutral fallback cover and the studio visual
 * remain PLACEHOLDERS in `docs/asset-manifest.md` and can be swapped without touching
 * component code (paths live in `site.config.ts` / `data/games.ts`).
 *
 * Quality standard (ZENO-WEB-001-REV01, permanent rule — see docs/asset-manifest.md):
 *   hero ≥ 2560×1440 · game covers ≥ 2560 px wide (original aspect) · studio/culture ≥ 2K
 * Placeholders are authored as vector art and rasterised natively at that resolution.
 * Intentional upscales (never redrawn, never 4K): the approved hero original (1672×941 →
 * 2560×1440) and the official Aetherion Steam capsule (1232×706 → 2560×1467), both
 * Lanczos3 + mild sharpen with no redraw/colour change.
 */
import sharp from 'sharp';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const abs = (p) => path.join(ROOT, p);
const SRC = abs('docs/references/source-assets');

const report = [];
async function track(file, meta) {
  const { size } = await stat(abs(file));
  report.push({ file, width: meta.width, height: meta.height, format: meta.format, bytes: size });
}

async function ensureDirs() {
  const dirs = [
    'public/assets/brand/symbols',
    'public/assets/homepage/hero',
    'public/assets/homepage/backgrounds',
    'public/assets/homepage/decorative',
    'public/assets/games/aetherion',
    'public/assets/studio',
    'public/assets/icons',
    'public/assets/social',
    'public/assets/placeholders',
    'public/favicon',
    'src/app',
  ];
  await Promise.all(dirs.map((d) => mkdir(abs(d), { recursive: true })));
}

/* ------------------------------------------------------------------ */
/* 1. Magic Card: Aetherion — official Steam main capsule (REV07)       */
/*    The untouched 1232×706 official key art is archived at           */
/*    public/assets/games/aetherion/aetherion-main-capsule-original.png */
/*    (never rewritten here); this step only upscales it to the 2K      */
/*    standard (Lanczos3 ≈2.08× + mild unsharp mask, no redraw, no     */
/*    colour/composition/logo change) and encodes WebP 2560×1467.      */
/*    Replaces the former placeholder cover (removed in REV07).        */
/* ------------------------------------------------------------------ */
async function aetherionCapsule() {
  const src = 'public/assets/games/aetherion/aetherion-main-capsule-original.png';
  const out = 'public/assets/games/aetherion/aetherion-main-capsule-2k.webp';
  const meta = await sharp(abs(src))
    .resize({ width: 2560, kernel: 'lanczos3' })
    // Very mild recovery of edge softness introduced by the upscale — no halo / crunch.
    .sharpen({ sigma: 0.8, m1: 0.5, m2: 1.3 })
    .webp({ quality: 90, effort: 6, smartSubsample: true })
    .toFile(abs(out));
  await track(out, meta);
}

/* ------------------------------------------------------------------ */
/* 2. Neutral game-cover placeholder (2560×1440, 16:9 — 2K standard)   */
/* ------------------------------------------------------------------ */
async function neutralCover() {
  const W = 1280;
  const H = 720;
  const OUT_W = 2560;
  const OUT_H = 1440;
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${OUT_W}" height="${OUT_H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#14181f"/>
        <stop offset="0.6" stop-color="#0d1015"/>
        <stop offset="1" stop-color="#080a0d"/>
      </linearGradient>
      <radialGradient id="glow" cx="0.78" cy="0.22" r="0.6">
        <stop offset="0" stop-color="#e52330" stop-opacity="0.35"/>
        <stop offset="1" stop-color="#e52330" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="line" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#e52330" stop-opacity="0"/>
        <stop offset="0.5" stop-color="#e52330" stop-opacity="0.8"/>
        <stop offset="1" stop-color="#e52330" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <rect width="${W}" height="${H}" fill="url(#glow)"/>
    <g stroke="#292e36" stroke-width="1" opacity="0.7">
      ${Array.from({ length: 13 }, (_, i) => `<line x1="${(i + 1) * 92}" y1="0" x2="${(i + 1) * 92 - 180}" y2="${H}"/>`).join('')}
    </g>
    <g transform="translate(640 360)">
      <path d="M-150 -130 H150 L-60 130 H60 L-150 130" fill="none" stroke="#3a4049" stroke-width="2" opacity="0.6"/>
      <path d="M-90 -80 H90 L-36 80" fill="none" stroke="#4a515c" stroke-width="3"/>
    </g>
    <rect x="0" y="358" width="${W}" height="2" fill="url(#line)"/>
    <rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="#292e36" stroke-width="4"/>
  </svg>`;
  const out = 'public/assets/placeholders/game-cover.webp';
  const meta = await sharp(Buffer.from(svg)).webp({ quality: 84, effort: 6 }).toFile(abs(out));
  await track(out, meta);
}

/* ------------------------------------------------------------------ */
/* 3. Studio culture placeholder visual (2000×2400, 5:6 — 2K standard) */
/*    Abstract, brand-geometric composition (layered horizons + red    */
/*    beam + original mark emblem). Deliberately NOT a fake office or  */
/*    team photo; swap for a real studio visual when available.        */
/* ------------------------------------------------------------------ */
async function culturePlaceholder() {
  const W = 2000;
  const H = 2400;
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#171b21"/>
        <stop offset="0.55" stop-color="#101318"/>
        <stop offset="1" stop-color="#080a0d"/>
      </linearGradient>
      <radialGradient id="glowRed" cx="0.12" cy="0.86" r="0.62">
        <stop offset="0" stop-color="#e52330" stop-opacity="0.38"/>
        <stop offset="0.5" stop-color="#e52330" stop-opacity="0.08"/>
        <stop offset="1" stop-color="#e52330" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="glowBlue" cx="0.86" cy="0.12" r="0.6">
        <stop offset="0" stop-color="#3d5a80" stop-opacity="0.5"/>
        <stop offset="0.55" stop-color="#2b4266" stop-opacity="0.16"/>
        <stop offset="1" stop-color="#3d5a80" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ridgeFar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#232a3a"/>
        <stop offset="1" stop-color="#0d1016"/>
      </linearGradient>
      <linearGradient id="ridgeMid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#161b25"/>
        <stop offset="1" stop-color="#090b10"/>
      </linearGradient>
      <linearGradient id="ridgeNear" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0e1118"/>
        <stop offset="1" stop-color="#06080c"/>
      </linearGradient>
      <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ff3945"/>
        <stop offset="0.55" stop-color="#e52330"/>
        <stop offset="1" stop-color="#7a0f17"/>
      </linearGradient>
      <linearGradient id="beamLight" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff" stop-opacity="0.16"/>
        <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="fadeBottom" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#080a0d" stop-opacity="0"/>
        <stop offset="1" stop-color="#080a0d" stop-opacity="0.72"/>
      </linearGradient>
    </defs>

    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <rect width="${W}" height="${H}" fill="url(#glowBlue)"/>
    <rect width="${W}" height="${H}" fill="url(#glowRed)"/>

    <!-- fine grid -->
    <g stroke="#ffffff" stroke-opacity="0.045" stroke-width="1.5">
      ${Array.from({ length: 19 }, (_, i) => `<line x1="${(i + 1) * 100}" y1="0" x2="${(i + 1) * 100}" y2="${H}"/>`).join('')}
      ${Array.from({ length: 23 }, (_, i) => `<line x1="0" y1="${(i + 1) * 100}" x2="${W}" y2="${(i + 1) * 100}"/>`).join('')}
    </g>

    <!-- orbit arcs -->
    <g fill="none" stroke="#ffffff" stroke-width="2">
      <circle cx="1700" cy="440" r="230" stroke-opacity="0.1"/>
      <circle cx="1700" cy="440" r="390" stroke-opacity="0.07"/>
      <circle cx="1700" cy="440" r="560" stroke-opacity="0.05"/>
      <path d="M1440 560 A 300 300 0 0 1 1860 220" stroke="#e52330" stroke-opacity="0.5" stroke-width="4"/>
    </g>

    <!-- crimson beam + light shaft -->
    <polygon points="1120,2400 1500,1180 1594,1180 1240,2400" fill="url(#beam)" opacity="0.9"/>
    <polygon points="1050,2400 1462,1120 1484,1120 1080,2400" fill="url(#beamLight)"/>
    <polygon points="1594,1180 1690,1180 1400,2400 1310,2400" fill="url(#beamLight)" opacity="0.6"/>

    <!-- layered horizons ("new worlds") -->
    <path d="M0 1560 L300 1420 L560 1500 L820 1340 L1080 1470 L1380 1300 L1660 1430 L2000 1330 L2000 2400 L0 2400 Z" fill="url(#ridgeFar)"/>
    <g fill="none" stroke="#ffffff" stroke-width="2.5">
      <path d="M0 1560 L300 1420 L560 1500 L820 1340 L1080 1470 L1380 1300 L1660 1430 L2000 1330" stroke-opacity="0.16"/>
    </g>
    <path d="M0 1710 L260 1610 L540 1700 L860 1550 L1180 1670 L1480 1530 L1780 1640 L2000 1580 L2000 2400 L0 2400 Z" fill="url(#ridgeMid)"/>
    <g fill="none" stroke="#ffffff" stroke-width="2.5">
      <path d="M0 1710 L260 1610 L540 1700 L860 1550 L1180 1670 L1480 1530 L1780 1640 L2000 1580" stroke-opacity="0.12"/>
    </g>
    <g fill="none" stroke="#ff3945" stroke-width="3" stroke-opacity="0.55">
      <path d="M860 1550 L1010 1612"/>
      <path d="M1480 1530 L1660 1604"/>
    </g>
    <path d="M0 1900 L340 1800 L660 1880 L1020 1740 L1400 1850 L1760 1720 L2000 1790 L2000 2400 L0 2400 Z" fill="url(#ridgeNear)"/>
    <g fill="none" stroke="#ffffff" stroke-width="2.5">
      <path d="M0 1900 L340 1800 L660 1880 L1020 1740 L1400 1850 L1760 1720 L2000 1790" stroke-opacity="0.09"/>
    </g>

    <!-- bottom fade -->
    <rect x="0" y="1950" width="${W}" height="450" fill="url(#fadeBottom)"/>

    <!-- emblem -->
    <rect x="150" y="2056" width="76" height="8" fill="#e52330"/>
    <rect x="150" y="2086" width="420" height="2" fill="#ffffff" opacity="0.14"/>
  </svg>`;

  // Small original mark emblem (never redrawn), bottom-left.
  const markSrc = await sharp(path.join(SRC, 'zeno-mark-extracted.png'))
    .trim({ threshold: 8 })
    .resize({ width: 168 })
    .png()
    .toBuffer();
  const layer = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}">
       <image xlink:href="data:image/png;base64,${markSrc.toString('base64')}" x="150" y="2114" width="168" height="147" opacity="0.94"/>
     </svg>`;

  const out = 'public/assets/studio/culture-placeholder.webp';
  const meta = await sharp(Buffer.from(svg))
    .composite([{ input: Buffer.from(layer) }])
    .webp({ quality: 84, effort: 6 })
    .toFile(abs(out));
  await track(out, meta);
}

/* ------------------------------------------------------------------ */
/* 4. Brand logos / symbol / favicons                                  */
/* ------------------------------------------------------------------ */
async function brand() {
  // NOTE: the untouched originals live in `docs/references/source-assets/` only — they are
  // archived with the repository, never duplicated into /public and never served.

  // Horizontal white lockup for header/footer — trimmed, web-sized PNG (keeps alpha).
  const logo = await sharp(path.join(SRC, 'zeno-logo-white-extracted.png'))
    .trim({ threshold: 8 })
    .resize({ width: 960, withoutEnlargement: false, kernel: 'lanczos3' })
    .png({ compressionLevel: 9, palette: false })
    .toFile(abs('public/assets/brand/logos/zeno-logo-white.png'));
  await track('public/assets/brand/logos/zeno-logo-white.png', logo);

  // Standalone Z mark for the hero geometry / decorative use.
  const mark = await sharp(path.join(SRC, 'zeno-mark-extracted.png'))
    .trim({ threshold: 8 })
    .png({ compressionLevel: 9, palette: false })
    .toFile(abs('public/assets/brand/symbols/zeno-mark-white.png'));
  await track('public/assets/brand/symbols/zeno-mark-white.png', mark);

  // NOTE (ZENO-WEB-001-REV02): the hero no longer uses Z silhouette masks / rims — the approved
  // hero artwork carries its own Z composition, so no second Z is layered over it.

  // Favicons / app icons from the original mark.
  for (const [size, file] of [
    [256, 'src/app/icon.png'],
    [180, 'src/app/apple-icon.png'],
    [512, 'public/favicon/zeno-mark-512.png'],
    [32, 'public/favicon/favicon-32x32.png'],
  ]) {
    const padded = Math.round(size * 0.74);
    const inner = await sharp(path.join(SRC, 'zeno-mark-extracted.png'))
      .trim({ threshold: 8 })
      .resize({ width: padded, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    const meta = await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: { r: 8, g: 10, b: 13, alpha: 1 },
      },
    })
      .composite([{ input: inner, gravity: 'centre' }])
      .png({ compressionLevel: 9 })
      .toFile(abs(file));
    await track(file, meta);
  }
}

/* ------------------------------------------------------------------ */
/* 5. Approved hero artwork (2560×1440, 16:9 — 2K standard)            */
/*    ZENO-WEB-001-REV02: the user-approved final hero image is the    */
/*    single integrated hero background. The untouched source lives in  */
/*    public/assets/homepage/hero/hero-zeno-original.png (1672×941,     */
/*    never rewritten here); this step only upscales it to the 2K       */
/*    standard (Lanczos3 ≈1.53× + mild unsharp mask, no redraw, no      */
/*    colour/perspective/composition change) and encodes WebP.          */
/* ------------------------------------------------------------------ */
async function heroArtwork() {
  const src = 'public/assets/homepage/hero/hero-zeno-original.png';
  const out = 'public/assets/homepage/hero/hero-zeno-2k.webp';
  const meta = await sharp(abs(src))
    // 1672×941 is 16:9 within a rounding pixel; the centre cover fit trims <1px.
    .resize({ width: 2560, height: 1440, fit: 'cover', position: 'centre', kernel: 'lanczos3' })
    // Very mild recovery of edge softness introduced by the upscale — no halo / crunch.
    .sharpen({ sigma: 0.7, m1: 0.5, m2: 1.3 })
    .webp({ quality: 90, effort: 6, smartSubsample: true })
    .toFile(abs(out));
  await track(out, meta);
}

/* ------------------------------------------------------------------ */
/* 6. Open Graph / social sharing image (1200x630)                     */
/* ------------------------------------------------------------------ */
async function ogImage() {
  const W = 1200;
  const H = 630;
  const bg = Buffer.from(`
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#0d1116"/>
        <stop offset="0.6" stop-color="#080a0d"/>
        <stop offset="1" stop-color="#12090b"/>
      </linearGradient>
      <radialGradient id="r" cx="0.85" cy="0.9" r="0.7">
        <stop offset="0" stop-color="#e52330" stop-opacity="0.45"/>
        <stop offset="0.5" stop-color="#e52330" stop-opacity="0.08"/>
        <stop offset="1" stop-color="#e52330" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="b" cx="0.1" cy="0.1" r="0.6">
        <stop offset="0" stop-color="#3d5a80" stop-opacity="0.35"/>
        <stop offset="1" stop-color="#3d5a80" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <rect width="${W}" height="${H}" fill="url(#b)"/>
    <rect width="${W}" height="${H}" fill="url(#r)"/>
    <g stroke="#ffffff" stroke-opacity="0.045" stroke-width="1">
      ${Array.from({ length: 15 }, (_, i) => `<line x1="${(i + 1) * 80}" y1="0" x2="${(i + 1) * 80 - 140}" y2="${H}"/>`).join('')}
    </g>
    <rect x="0" y="0" width="${W}" height="8" fill="#e52330"/>
  </svg>`);

  const logo = await sharp(path.join(SRC, 'zeno-logo-white-extracted.png'))
    .trim({ threshold: 8 })
    .resize({ width: 620 })
    .png()
    .toBuffer();

  const meta = await sharp(bg)
    .composite([{ input: logo, gravity: 'centre' }])
    .png({ compressionLevel: 9 })
    .toFile(abs('public/assets/social/og-image.png'));
  await track('public/assets/social/og-image.png', meta);
}

/* ------------------------------------------------------------------ */
/* 7. Tiny SVG fallbacks kept in public for future components          */
/* ------------------------------------------------------------------ */
async function svgNoise() {
  const grid = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><path d="M64 0H0V64" fill="none" stroke="#ffffff" stroke-opacity="0.035" stroke-width="1"/></svg>`;
  const out = 'public/assets/homepage/backgrounds/grid-tile.svg';
  await writeFile(abs(out), grid);
  report.push({ file: out, width: 64, height: 64, format: 'svg', bytes: grid.length });
}

async function main() {
  await ensureDirs();
  await brand();
  await heroArtwork();
  await aetherionCapsule();
  await neutralCover();
  await culturePlaceholder();
  await ogImage();
  await svgNoise();

  const rows = report
    .map(
      (r) =>
        `| ${r.file} | ${r.width}×${r.height} | ${r.format} | ${(r.bytes / 1024).toFixed(1)} KB |`,
    )
    .join('\n');
  await writeFile(
    abs('docs/asset-manifest.generated.md'),
    `| Dosya | Boyut | Format | Ağırlık |\n| --- | --- | --- | --- |\n${rows}\n`,
  );
  console.log(rows);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
