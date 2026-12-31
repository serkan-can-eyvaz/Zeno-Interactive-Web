/**
 * Zeno Interactive — asset pipeline
 * --------------------------------
 * Reproducible generation of every derived web asset from the master sources in
 * `docs/references/source-assets/` and `docs/references/homepage-reference.png`.
 *
 *   npm run assets
 *
 * Nothing here is a final brand/game asset: the reference has no standalone
 * artwork files, so the hero artwork crop and game covers are clearly marked as
 * PLACEHOLDERS in `docs/asset-manifest.md` and can be swapped without touching
 * component code (paths live in `site.config.ts` / `data/games.ts`).
 */
import sharp from 'sharp';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const abs = (p) => path.join(ROOT, p);
const REF = abs('docs/references/homepage-reference.png');
const SRC = abs('docs/references/source-assets');

const report = [];
async function track(file, meta) {
  const { size } = await stat(abs(file));
  report.push({ file, width: meta.width, height: meta.height, format: meta.format, bytes: size });
}

async function ensureDirs() {
  const dirs = [
    'public/assets/brand/logos/original',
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

/** Deterministic PRNG so regenerated art is byte-stable. */
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function starfield(w, h, count, seed, color = '#bcd7ff') {
  const rnd = mulberry32(seed);
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 0.4 + rnd() * 1.5;
    const o = 0.15 + rnd() * 0.6;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="${color}" opacity="${o.toFixed(2)}"/>`;
  }
  return out;
}

function arcaneCard(x, y, w, h, rot, gradId, colors, glow) {
  return `
  <g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#cardShadow)">
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="26" fill="url(#${gradId})" stroke="${glow}" stroke-width="5"/>
    <rect x="${-w / 2 + 14}" y="${-h / 2 + 14}" width="${w - 28}" height="${h - 28}" rx="16" fill="none" stroke="${glow}" stroke-width="2" opacity="0.55"/>
    <circle cx="0" cy="-8" r="${w * 0.22}" fill="none" stroke="${glow}" stroke-width="3" opacity="0.75"/>
    <circle cx="0" cy="-8" r="${w * 0.12}" fill="${glow}" opacity="0.35"/>
    <path d="M${-w * 0.26} ${h * 0.12} Q0 ${h * 0.02} ${w * 0.26} ${h * 0.12}" fill="none" stroke="${glow}" stroke-width="3" opacity="0.6"/>
    <path d="M${-w * 0.2} ${h * 0.24} Q0 ${h * 0.16} ${w * 0.2} ${h * 0.24}" fill="none" stroke="${glow}" stroke-width="2" opacity="0.4"/>
  </g>`;
}

/* ------------------------------------------------------------------ */
/* 1. Aetherion placeholder cover (1280x720, 16:9)                     */
/* ------------------------------------------------------------------ */
async function aetherionCover() {
  const W = 1280;
  const H = 720;
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#05101c"/>
        <stop offset="0.55" stop-color="#0a2238"/>
        <stop offset="1" stop-color="#04101a"/>
      </linearGradient>
      <radialGradient id="core" cx="0.52" cy="0.42" r="0.5">
        <stop offset="0" stop-color="#3fa9e0" stop-opacity="0.55"/>
        <stop offset="0.45" stop-color="#1b6fa6" stop-opacity="0.25"/>
        <stop offset="1" stop-color="#05101c" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="floor" cx="0.52" cy="1" r="0.6">
        <stop offset="0" stop-color="#2ec4ff" stop-opacity="0.55"/>
        <stop offset="0.6" stop-color="#0b4d78" stop-opacity="0.25"/>
        <stop offset="1" stop-color="#04101a" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="cardBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b5fa8"/><stop offset="1" stop-color="#0a2748"/></linearGradient>
      <linearGradient id="cardGreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f6b3a"/><stop offset="1" stop-color="#0b2a18"/></linearGradient>
      <linearGradient id="cardAmber" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a3b14"/><stop offset="1" stop-color="#2c1207"/></linearGradient>
      <linearGradient id="cardViolet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b2e9b"/><stop offset="1" stop-color="#1c0f33"/></linearGradient>
      <linearGradient id="cardTeal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c7f86"/><stop offset="1" stop-color="#082a2d"/></linearGradient>
      <linearGradient id="shade" x1="0" y1="0.5" x2="1" y2="0.5">
        <stop offset="0" stop-color="#04080d" stop-opacity="0.92"/>
        <stop offset="0.45" stop-color="#04080d" stop-opacity="0.55"/>
        <stop offset="1" stop-color="#04080d" stop-opacity="0.1"/>
      </linearGradient>
      <linearGradient id="bottomShade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.55" stop-color="#04080d" stop-opacity="0"/>
        <stop offset="1" stop-color="#04080d" stop-opacity="0.85"/>
      </linearGradient>
      <filter id="cardShadow" x="-40%" y="-40%" width="180%" height="180%">
        <feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#000" flood-opacity="0.55"/>
      </filter>
      <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="14"/>
      </filter>
      <filter id="ringGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="5" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>

    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    ${starfield(W, H * 0.7, 130, 7731)}
    <rect width="${W}" height="${H}" fill="url(#core)"/>
    <rect width="${W}" height="${H}" fill="url(#floor)"/>

    <!-- arcane floor rings -->
    <g filter="url(#ringGlow)" fill="none" stroke="#4fd2ff">
      <ellipse cx="665" cy="620" rx="430" ry="112" stroke-width="3" opacity="0.65"/>
      <ellipse cx="665" cy="620" rx="330" ry="84" stroke-width="2" opacity="0.5"/>
      <ellipse cx="665" cy="620" rx="235" ry="58" stroke-width="2" opacity="0.4"/>
      <ellipse cx="665" cy="620" rx="150" ry="36" stroke-width="2" opacity="0.35"/>
    </g>

    <!-- light pillar behind cards -->
    <ellipse cx="672" cy="300" rx="150" ry="260" fill="#49c8ff" opacity="0.16" filter="url(#softGlow)"/>

    <!-- fanned cards: teal, green, BLUE (center), amber, violet -->
    ${arcaneCard(455, 330, 168, 250, -24, 'cardTeal', '#4fd2ff', '#4fd2ff')}
    ${arcaneCard(548, 318, 176, 262, -11, 'cardGreen', '#7ef29a', '#7ef29a')}
    ${arcaneCard(880, 330, 168, 250, 24, 'cardViolet', '#b78cff', '#b78cff')}
    ${arcaneCard(790, 318, 176, 262, 11, 'cardAmber', '#ffb25e', '#ffb25e')}
    ${arcaneCard(672, 290, 214, 318, 0, 'cardBlue', '#5fdcff', '#8fe9ff')}

    <!-- swirl inside the center card -->
    <g fill="none" stroke="#c9f4ff" stroke-linecap="round" filter="url(#ringGlow)" opacity="0.9">
      <path d="M672 268 C 690 268 700 284 700 300 C 700 322 676 334 654 324 C 628 312 624 278 646 258 C 674 234 718 246 736 280 C 754 318 732 364 692 380 C 648 398 600 376 584 340" stroke-width="7"/>
    </g>

    <rect width="${W}" height="${H}" fill="url(#shade)"/>
    <rect width="${W}" height="${H}" fill="url(#bottomShade)"/>
  </svg>`;

  const buffer = Buffer.from(svg);
  const out = 'public/assets/games/aetherion/cover.webp';
  const meta = await sharp(buffer).webp({ quality: 86, effort: 6 }).toFile(abs(out));
  await track(out, meta);
}

/* ------------------------------------------------------------------ */
/* 2. Neutral game-cover placeholder (1280x720)                        */
/* ------------------------------------------------------------------ */
async function neutralCover() {
  const W = 1280;
  const H = 720;
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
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
/* 3. Studio culture placeholder visual (1200x1440)                    */
/* ------------------------------------------------------------------ */
async function culturePlaceholder() {
  const W = 1200;
  const H = 1440;
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#171b21"/>
        <stop offset="0.6" stop-color="#101318"/>
        <stop offset="1" stop-color="#0a0c10"/>
      </linearGradient>
      <radialGradient id="glowRed" cx="0.15" cy="0.9" r="0.7">
        <stop offset="0" stop-color="#e52330" stop-opacity="0.4"/>
        <stop offset="0.5" stop-color="#e52330" stop-opacity="0.08"/>
        <stop offset="1" stop-color="#e52330" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="glowBlue" cx="0.9" cy="0.08" r="0.55">
        <stop offset="0" stop-color="#3d5a80" stop-opacity="0.45"/>
        <stop offset="1" stop-color="#3d5a80" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="slash" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ff3945"/>
        <stop offset="1" stop-color="#7a0f17"/>
      </linearGradient>
      <linearGradient id="fadeLine" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#f5f5f5" stop-opacity="0"/>
        <stop offset="0.5" stop-color="#f5f5f5" stop-opacity="0.35"/>
        <stop offset="1" stop-color="#f5f5f5" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <rect width="${W}" height="${H}" fill="url(#glowRed)"/>
    <rect width="${W}" height="${H}" fill="url(#glowBlue)"/>
    <g stroke="#ffffff" stroke-opacity="0.05" stroke-width="1">
      ${Array.from({ length: 11 }, (_, i) => `<line x1="${i * 120}" y1="0" x2="${i * 120}" y2="${H}"/>`).join('')}
      ${Array.from({ length: 13 }, (_, i) => `<line x1="0" y1="${i * 120}" x2="${W}" y2="${i * 120}"/>`).join('')}
    </g>
    <polygon points="-40,1440 220,1440 60,1120 320,1120 -40,1560" fill="url(#slash)" opacity="0.85"/>
    <rect x="120" y="1330" width="960" height="2" fill="url(#fadeLine)"/>
    <rect x="100" y="98" width="56" height="6" fill="#f5f5f5" opacity="0.5"/>
  </svg>`;

  // Giant symbol derived from the ORIGINAL Zeno mark (never redrawn), white + red offset copy.
  const markSrc = await sharp(path.join(SRC, 'zeno-mark-extracted.png'))
    .trim({ threshold: 8 })
    .resize({ width: 620 })
    .png()
    .toBuffer();
  const markRed = await sharp(markSrc).tint('#e52330').png().toBuffer();
  const layer = (buf, opacity, dx, dy, t = '') =>
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}">
       <g transform="translate(${600 + dx} ${640 + dy}) scale(1.05) translate(-310 -270)" opacity="${opacity}" ${t}>
         <image href="data:image/png;base64,${buf.toString('base64')}" width="620" height="541"/>
       </g>
     </svg>`;

  const out = 'public/assets/studio/culture-placeholder.webp';
  const meta = await sharp(Buffer.from(svg))
    .composite([
      { input: Buffer.from(layer(markRed, 0.55, 46, 46)) },
      { input: Buffer.from(layer(markSrc, 0.9, 0, 0)) },
    ])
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
/* 5. Hero artwork placeholder (clean crop of the approved reference)  */
/* ------------------------------------------------------------------ */
async function heroArtwork() {
  // Region to the right of the baked-in reference Z: castle, waterfalls, knight.
  const crop = { left: 1150, top: 70, width: 522, height: 445 };
  const out = 'public/assets/homepage/hero/hero-artwork.webp';
  const meta = await sharp(REF).extract(crop).webp({ quality: 84, effort: 6 }).toFile(abs(out));
  await track(out, meta);

  // Same crop exported as AVIF for browsers that support it (sizes/format handled by config).
  const avif = await sharp(REF)
    .extract(crop)
    .avif({ quality: 55, effort: 4 })
    .toFile(abs('public/assets/homepage/hero/hero-artwork.avif'));
  await track('public/assets/homepage/hero/hero-artwork.avif', avif);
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
  await aetherionCover();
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
