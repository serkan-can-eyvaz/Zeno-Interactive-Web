// Lightweight consistency checks (node --test tests/). No extra dependencies required.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(root, rel), 'utf8');
const locales = ['en', 'tr'];
const messages = Object.fromEntries(
  locales.map((l) => [l, JSON.parse(read(`messages/${l}.json`))]),
);

function flattenKeys(obj, prefix = '') {
  return Object.entries(obj).flatMap(([key, value]) =>
    value && typeof value === 'object'
      ? flattenKeys(value, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

function get(obj, dotted) {
  return dotted.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

test('en and tr message files expose the same keys', () => {
  const en = flattenKeys(messages.en).sort();
  const tr = flattenKeys(messages.tr).sort();
  assert.deepEqual(tr, en);
});

test('no message value is empty', () => {
  for (const locale of locales) {
    for (const key of flattenKeys(messages[locale])) {
      const value = get(messages[locale], key);
      assert.ok(typeof value === 'string' && value.trim().length > 0, `${locale}:${key} is empty`);
    }
  }
});

test('every game status has a localized label', () => {
  const statuses = [
    ...read('src/types/game.ts').matchAll(
      /^export const GAME_STATUSES = \[([\s\S]*?)\] as const;/gm,
    ),
  ].flatMap((m) => [...m[1].matchAll(/'([a-z-]+)'/g)].map((s) => s[1]));
  assert.ok(statuses.length >= 6, 'status list should be parsed');
  for (const locale of locales) {
    for (const status of statuses) {
      assert.ok(messages[locale].games.status[status], `missing status label: ${locale}/${status}`);
    }
  }
});

test('every game in src/data/games.ts has a description and status message', () => {
  const source = read('src/data/games.ts');
  const entries = [...source.matchAll(/descriptionKey:\s*'([^']+)'[\s\S]*?status:\s*'([^']+)'/g)];
  assert.ok(entries.length >= 1, 'at least one game must be defined');
  for (const [, key, status] of entries) {
    for (const locale of locales) {
      assert.ok(
        messages[locale].games.items[key]?.description,
        `missing description: ${locale}/${key}`,
      );
      assert.ok(messages[locale].games.status[status], `missing status: ${locale}/${status}`);
    }
  }
});

test('no fabricated placeholder games from the reference are present', () => {
  const stripComments = (text) =>
    text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  const source = `${stripComments(read('src/data/games.ts'))}\n${read('messages/en.json')}\n${read('messages/tr.json')}`;
  for (const banned of ['Valoris', 'Echoes']) {
    assert.ok(!source.includes(banned), `${banned} must not appear as game content`);
  }
});

test('checked-in assets referenced by config exist', () => {
  const config = read('src/config/site.config.ts');
  const paths = [...config.matchAll(/src:\s*'(\/[^']+)'/g)].map((m) => m[1]);
  assert.ok(paths.length >= 4);
  for (const publicPath of paths) {
    assert.ok(
      readFileSync(path.join(root, 'public', publicPath.slice(1))).length > 0,
      `missing ${publicPath}`,
    );
  }
});

test('locales and default locale match the routing config', () => {
  assert.match(read('src/i18n/routing.ts'), /locales:\s*\['en',\s*'tr'\]/);
  assert.match(read('src/i18n/routing.ts'), /defaultLocale:\s*'en'/);
  for (const locale of locales) {
    assert.ok(messages[locale].metadata.title.includes('Zeno Interactive'));
  }
});

test('dark and light theme palettes match the REV03 spec', () => {
  const css = read('src/styles/tokens.css');
  const dark =
    css.match(
      /:root,\s*\[data-surface='dark'\],\s*\.site-header\[data-over-hero='true'\]\s*\{([\s\S]*?)\n\}/,
    )?.[1] ?? '';
  const light = css.match(/html\[data-theme='light'\]\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';
  assert.ok(dark.length > 0, 'dark palette block must exist');
  assert.ok(light.length > 0, 'light palette block must exist');
  const expectTokens = (block, palette) => {
    for (const [token, value] of Object.entries(palette)) {
      assert.ok(
        block.toLowerCase().includes(`--color-${token}: ${value};`),
        `missing --color-${token}: ${value}`,
      );
    }
  };
  expectTokens(dark, {
    background: '#080a0d',
    surface: '#101318',
    'surface-elevated': '#171b21',
    'text-primary': '#f5f5f5',
    'text-secondary': '#b0b4bd',
    border: '#292e36',
    primary: '#e52330',
    'primary-hover': '#ff3945',
  });
  expectTokens(light, {
    background: '#f0f1f3',
    surface: '#e5e7eb',
    'surface-elevated': '#fafafb',
    'text-primary': '#14171c',
    'text-secondary': '#505762',
    border: '#cdd1d8',
    primary: '#c91d2b',
    'primary-hover': '#e52330',
    footer: '#15181e',
    'hero-fade': '#f0f1f3',
  });
});

test('theme defaults to light (REV04) and persists through a first-party cookie', () => {
  const config = read('src/config/theme.config.ts');
  assert.match(config, /THEMES = \['dark', 'light'\] as const/);
  assert.match(config, /DEFAULT_THEME: Theme = 'light'/);
  // Stored `dark` stays dark (existing Dark visitors keep their choice); anything else → Light.
  assert.match(config, /return value === 'dark' \? 'dark' : DEFAULT_THEME;/);
  assert.match(config, /THEME_COOKIE_NAME = 'zeno-theme'/);
  const transitionMs = Number(config.match(/THEME_TRANSITION_MS = (\d+)/)?.[1]);
  assert.ok(
    transitionMs >= 250 && transitionMs <= 350,
    `theme transition must be 250-350 ms, got ${transitionMs}`,
  );
  // Layout renders the stored theme on the server — no pre-paint inline script, CSP untouched.
  const layout = read('src/app/[locale]/layout.tsx');
  assert.match(layout, /cookies\(\)/);
  assert.match(layout, /THEME_COOKIE_NAME/);
  assert.match(layout, /data-theme=\{theme\}/);
  assert.match(layout, /generateViewport/);
  assert.match(layout, /themeColor:\s*THEME_META_COLOR\[theme\]/);
  assert.doesNotMatch(layout, /dangerouslySetInnerHTML|<script/i);
  // The OS colour scheme must never override the Light default.
  for (const file of [
    'src/config/theme.config.ts',
    'src/app/[locale]/layout.tsx',
    'src/components/theme/ThemeProvider.tsx',
    'src/styles/tokens.css',
    'src/app/globals.css',
  ]) {
    assert.doesNotMatch(read(file), /prefers-color-scheme/, `${file} must not read OS theme`);
  }
});

test('theme transition and metallic logo reflection CSS stay safe (REV04)', () => {
  const css = read('src/app/globals.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(
    css,
    /html\.theme-transition[\s\S]*?transition:\s*background-color var\(--duration-theme\)/,
  );
  assert.doesNotMatch(css, /transition\s*:\s*all\b/);
  assert.doesNotMatch(css, /filter\s*:\s*invert/);

  // Logo: the original PNG is the alpha mask of the base glyph, the old light sweep is gone.
  assert.match(
    css,
    /\.brand-logo\s*\{[\s\S]*?mask-image:\s*url\('\/assets\/brand\/logos\/zeno-logo-white\.png'\)/,
  );
  assert.doesNotMatch(css, /logo-sweep/);
  assert.match(css, /\.brand-logo\[data-tone='dark'\]\s*\{[\s\S]*?--logo-glyph:\s*#14171c/);

  // Five-layer architecture: derived edge mask (Layer 04) + per-region pixel-exact clips.
  assert.match(css, /zeno-logo-edge-mask\.png/);
  assert.match(css, /\.brand-logo__fx--z\s*\{[\s\S]*?clip-path:\s*inset\(0 68\.75% 0 0\)/);
  assert.match(css, /\.brand-logo__fx--zeno\s*\{[\s\S]*?clip-path:\s*inset\(0 0 32\.5% 31\.25%\)/);
  assert.match(css, /\.brand-logo__fx--inter\s*\{[\s\S]*?clip-path:\s*inset\(67\.5% 0 0 31\.25%\)/);
  assert.match(css, /\.brand-logo__layer--broad::before/);
  assert.match(css, /\.brand-logo__layer--spec::before/);
  assert.match(css, /\.brand-logo__layer--edge::before/);

  // Timing: 1.2 s first-pass delay, 15 s loop, 2.4 s one-shot, per-region keyframes.
  for (const region of ['z', 'zeno', 'inter']) {
    assert.match(css, new RegExp(`@keyframes logo-reflection-${region}-loop`));
    assert.match(css, new RegExp(`@keyframes logo-reflection-${region}-once`));
    assert.match(
      css,
      new RegExp(`animation:\\s*logo-reflection-${region}-loop 15s linear 1\\.2s infinite`),
    );
  }
  assert.match(
    css,
    /\.brand-logo\[data-sweep='true'\] \.brand-logo__fx--z \.brand-logo__layer::before\s*\{[\s\S]*?animation:\s*logo-reflection-z-once 2\.4s linear both/,
  );
  assert.match(css, /\[data-paused='true'\] \.brand-logo__fx \.brand-logo__layer::before/);
  // Reduced motion switches the reflection off entirely.
  assert.match(
    css,
    /prefers-reduced-motion: reduce[\s\S]*?\.brand-logo__layer::before\s*\{[\s\S]*?animation:\s*none !important/,
  );

  // Component: one-shot trigger length, decorative layers present, no stacking trigger on hover CSS.
  const logo = read('src/components/ui/Logo.tsx');
  assert.match(logo, /REFLECTION_ONCE_MS = 2400/);
  assert.match(logo, /brand-logo__fx--z/);
  assert.match(logo, /brand-logo__fx--zeno/);
  assert.match(logo, /brand-logo__fx--inter/);
  assert.match(logo, /brand-logo__layer--edge/);
  assert.match(logo, /data-sweep=\{sweep \? 'true' : undefined\}/);
  assert.match(logo, /data-paused=\{paused \? 'true' : undefined\}/);
  assert.doesNotMatch(css, /\.brand-logo:hover/);
});

test('cinematic intro config, session gating and layout wiring follow REV05', () => {
  const config = read('src/config/intro.config.ts');
  assert.match(
    config,
    /INTRO_PLAYBACK_POLICIES = \['once-per-session', 'every-page-load', 'disabled'\] as const/,
  );
  assert.match(config, /enabled:\s*true/);
  assert.match(config, /playbackPolicy:\s*'once-per-session'/);
  assert.match(config, /muted:\s*true/);
  assert.match(config, /skippable:\s*true/);
  // REV05 user decision: full source (2K60, 7.533 s) plays, independent safety timeout is 8 s.
  assert.match(config, /maxPlaybackDuration:\s*8000/);
  assert.match(config, /loadingTimeout:\s*1500/);
  assert.match(config, /transitionDuration:\s*500/);
  assert.match(config, /assetVersion:\s*'[^']+'/);
  assert.match(config, /INTRO_STORAGE_KEY = 'zeno-intro-seen'/);
  assert.match(config, /INTRO_COOKIE_NAME = 'zeno-intro-seen'/);
  // WebM preferred, MP4 fallback; the component renders both as <source> so only one downloads.
  assert.ok(
    config.indexOf('/assets/brand/intro/zeno-intro.webm') <
      config.indexOf('/assets/brand/intro/zeno-intro.mp4'),
    'WebM (smaller) must be listed first',
  );

  // Server layout decides from config + session cookie; no inline script, CSP untouched.
  const layout = read('src/app/[locale]/layout.tsx');
  assert.match(layout, /INTRO_COOKIE_NAME/);
  assert.match(layout, /resolveIntroActive/);
  assert.match(layout, /data-intro-active=\{introActive \? 'true' : undefined\}/);
  assert.match(layout, /<StudioIntro initialActive=\{introActive\} \/>/);
  assert.doesNotMatch(layout, /dangerouslySetInnerHTML|<script/i);

  // Skip surface is invisible and localized (no visible button text in the component).
  for (const locale of locales) {
    assert.ok(messages[locale].common.intro.label, `${locale} intro label missing`);
    assert.ok(messages[locale].common.intro.skip, `${locale} intro skip label missing`);
  }
});

test('StudioIntro component and styles honour REV05 behaviour and fallbacks', () => {
  const component = read('src/components/layout/StudioIntro/StudioIntro.tsx');
  const css = read('src/components/layout/StudioIntro/StudioIntro.module.css');

  // Native playback attributes: autoplay, muted, inline, no loop, no controls.
  assert.match(component, /autoPlay/);
  assert.match(component, /muted=\{introConfig\.muted\}/);
  assert.match(component, /playsInline/);
  assert.match(component, /controls=\{false\}/);
  assert.match(component, /loop=\{false\}/);
  assert.match(component, /disablePictureInPicture/);

  // Session handling: sessionStorage mirror + session cookie, immediate dismissal if seen.
  assert.match(component, /sessionStorage\.getItem\(INTRO_STORAGE_KEY\)/);
  assert.match(component, /sessionStorage\.setItem\(INTRO_STORAGE_KEY, '1'\)/);
  assert.match(component, /document\.cookie = `\$\{INTRO_COOKIE_NAME\}=1; Path=\/; SameSite=Lax/);

  // Skip paths: ESC, invisible full-viewport button (click / tap / Enter–Space), focus trap.
  assert.match(component, /event\.key === 'Escape'/);
  assert.match(component, /event\.key === 'Tab'/);
  assert.match(
    component,
    /<button[\s\S]*?type="button"[\s\S]*?aria-label=\{t\('skip'\)\}[\s\S]*?\/>/,
  );
  // The skip <button> has no children/text — no visible button, icon, text or progress bar.
  const skipButton = component.match(/<button[\s\S]*?\/>/)?.[0] ?? '';
  assert.ok(
    skipButton.length > 0 && !/>[^<\s][^<]*</.test(skipButton),
    'skip button must be empty',
  );
  assert.doesNotMatch(component, /<svg|<img|progress|spinner|loader/i);

  // Automatic closing paths: ended, error, loading timeout, max playback, autoplay rejection,
  // reduced motion, Data Saver, unmount cleanup of every timer and listener.
  assert.match(component, /onEnded=\{\(\) => dismiss\(\)\}/);
  assert.match(component, /onError=\{\(\) => dismiss\(\)\}/);
  assert.match(component, /introConfig\.loadingTimeout/);
  assert.match(component, /introConfig\.maxPlaybackDuration/);
  assert.match(component, /started\.then\(beginPlayback, \(\) => dismiss\(\)\)/);
  assert.match(component, /prefers-reduced-motion: reduce/);
  assert.match(component, /connection\?\.saveData/);
  assert.match(component, /removeEventListener\('keydown', onKeyDown, true\)/);
  assert.match(component, /clearTimeout/);
  // Video is stopped immediately on skip and the component unmounts (releasing the resource).
  assert.match(component, /video\.pause\(\)/);
  assert.match(component, /if \(phase === 'done'\) return null;/);

  // Logo coordination: REV04 reflection held still while the intro layer is active.
  assert.match(component, /root\.dataset\.introActive = 'true'/);
  assert.match(component, /delete root\.dataset\.introActive/);
  const globals = read('src/app/globals.css');
  assert.match(
    globals,
    /html\[data-intro-active='true'\] body \.brand-logo \.brand-logo__fx \.brand-logo__layer::before\s*\{[\s\S]*?animation-play-state:\s*paused/,
  );

  // Styles: fullscreen black layer above the page, 16:9 video fills the whole viewport
  // (full-bleed cover, no letterbox bars), original look in both themes.
  assert.match(css, /position:\s*fixed;\s*inset:\s*0;\s*z-index:\s*200;/);
  assert.match(css, /background-color:\s*#000;/);
  assert.match(css, /object-fit:\s*cover;/);
  assert.doesNotMatch(css, /object-fit:\s*contain;/);
  assert.match(css, /transition:\s*opacity var\(--intro-fade, 500ms\)/);
  assert.doesNotMatch(css, /filter\s*:/);
  assert.match(css, /\.surface\s*\{[\s\S]*?background:\s*transparent;[\s\S]*?outline:\s*none;/);
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*?\.intro\s*\{[\s\S]*?display:\s*none;/);

  // Intro assets exist: fast-start MP4 (video only, original H.264 stream) + smaller WebM.
  const mp4Path = path.join(root, 'public/assets/brand/intro/zeno-intro.mp4');
  const webmPath = path.join(root, 'public/assets/brand/intro/zeno-intro.webm');
  const mp4Size = statSync(mp4Path).size;
  const webmSize = statSync(webmPath).size;
  assert.ok(mp4Size > 0 && webmSize > 0);
  assert.ok(webmSize < mp4Size, 'WebM must provide a meaningful size advantage');
  const mp4 = readFileSync(mp4Path);
  const moov = mp4.indexOf(Buffer.from('moov'));
  const mdat = mp4.indexOf(Buffer.from('mdat'));
  assert.ok(moov > 0 && mdat > 0 && moov < mdat, 'MP4 must be fast-start (moov before mdat)');
  assert.ok(!mp4.includes(Buffer.from('mp4a')), 'web MP4 must not carry the audio track');
});

test('Studio Principles section is fully removed and anchors stay valid (REV06)', () => {
  // Component deleted from the render tree (not merely hidden with CSS) and its data/messages.
  assert.ok(
    !existsSync(path.join(root, 'src/components/homepage/StudioPrinciples/StudioPrinciples.tsx')),
    'StudioPrinciples component must be deleted',
  );
  const page = read('src/app/[locale]/page.tsx');
  assert.doesNotMatch(page, /StudioPrinciples/);
  assert.doesNotMatch(read('src/data/studio.ts'), /studioPrinciples|creativeGames/);
  for (const locale of locales) {
    assert.ok(!('principles' in messages[locale]), `${locale} must not keep principles messages`);
    assert.ok(
      !JSON.stringify(messages[locale]).includes('Stüdyo Prensiplerimiz') &&
        !JSON.stringify(messages[locale]).includes('Studio Principles'),
      `${locale} must not keep principles copy`,
    );
    assert.ok(messages[locale].games.heading, `${locale} games heading missing`);
  }
  // Homepage order after removal: Hero → FeaturedGames → StudioCulture → StudioManifesto.
  const order = ['<Hero', '<FeaturedGames', '<StudioCulture', '<StudioManifesto'].map((tag) =>
    page.indexOf(tag),
  );
  assert.ok(
    order.every((i) => i >= 0),
    'all homepage sections must be rendered',
  );
  assert.deepEqual(
    [...order].sort((a, b) => a - b),
    order,
    'section order must be Hero → FeaturedGames → StudioCulture → StudioManifesto',
  );

  // `#studio` (nav "Studio", hero secondary CTA) now lands on Vision & Mission; no dangling ids.
  const manifesto = read('src/components/homepage/StudioManifesto/StudioManifesto.tsx');
  assert.match(manifesto, /id="studio"/);
  const nav = read('src/config/navigation.config.ts');
  assert.match(nav, /id: 'studio', type: 'section', href: '#studio', enabled: true/);
  assert.match(nav, /id: 'games', type: 'section', href: '#games', enabled: true/);
  assert.match(nav, /id: 'culture', type: 'section', href: '#culture', enabled: true/);
  assert.match(nav, /observedSectionIds = \['home', 'games', 'culture', 'studio', 'contact'\]/);
  assert.doesNotMatch(nav, /'manifesto'/);
  const rendered = [
    read('src/components/homepage/Hero/Hero.tsx'),
    read('src/components/homepage/StudioCulture/StudioCulture.tsx'),
    manifesto,
    read('src/components/games/GameCarousel/GameCarousel.tsx'),
  ].join('\n');
  for (const sectionId of ['home', 'games', 'culture', 'studio']) {
    assert.ok(
      rendered.includes(`id="${sectionId}"`),
      `section anchor #${sectionId} must exist in the rendered tree`,
    );
  }
});

test('Featured Games showcase follows the REV06 cinematic layout and card design', () => {
  const carousel = read('src/components/games/GameCarousel/GameCarousel.tsx');
  const card = read('src/components/games/GameCard/GameCard.tsx');
  const css = read('src/app/globals.css');
  const tokens = read('src/styles/tokens.css');
  const games = read('src/components/homepage/FeaturedGames/FeaturedGames.tsx');

  assert.match(games, /heading=\{t\('heading'\)\}/);
  assert.match(carousel, /kicker: string;[\s\S]*?heading: string;[\s\S]*?intro: string;/);
  // Header on top: kicker, strong heading, intro; controls top-right only while overflowing.
  assert.match(carousel, /<SectionLabel>\{kicker\}<\/SectionLabel>/);
  assert.match(carousel, /<h2[\s\S]*?id="games-heading"[\s\S]*?\{heading\}[\s\S]*?<\/h2>/);
  assert.match(carousel, /<p[\s\S]*?\{intro\}[\s\S]*?<\/p>/);
  assert.match(carousel, /\{overflowing && renderControls\('hidden shrink-0 lg:flex'\)\}/);
  assert.match(carousel, /bg-background-alt/);
  // The old separate left title column is gone; the track spans the full container width.
  assert.doesNotMatch(carousel, /lg:grid-cols-\[minmax\(180px,220px\)_minmax\(0,1fr\)\]/);
  assert.match(carousel, /lg:gap-6/);
  // Card content: description, platform label, status and optional Steam link for every game.
  assert.match(card, /game-card__content/);
  // Descriptions are never truncated with line-clamp/ellipsis.
  assert.doesNotMatch(card, /line-clamp-|truncate/);
  assert.match(card, /\{game\.steamUrl && \(/);
  assert.doesNotMatch(card, /<span className="sr-only">\{platform\}<\/span>/);
  // CSS: safe content inset clears the slanted edge; hover keeps geometry fixed.
  assert.match(
    css,
    /\.game-card__content\s*\{[\s\S]*?padding-inline:\s*calc\(var\(--card-slant\) \+ clamp\([^)]+\)\);/,
  );
  const cardBlock = css.match(
    /\/\* =+\n\s+Angled game cards[\s\S]*?\/\* Carousel controls \*\//,
  )?.[0];
  assert.ok(cardBlock, 'game card CSS block must exist');
  assert.doesNotMatch(cardBlock, /translateY|rotate\(|perspective/);
  assert.match(cardBlock, /--card-motion:\s*(\d+)ms;/);
  const motion = Number(cardBlock.match(/--card-motion:\s*(\d+)ms;/)?.[1]);
  assert.ok(motion >= 250 && motion <= 400, `hover transition must be 250–400 ms, got ${motion}`);
  const mediaMs = Number(cardBlock.match(/transition:\s*transform (\d+)ms/)?.[1]);
  assert.ok(mediaMs >= 250 && mediaMs <= 400, `image zoom must be 250–400 ms, got ${mediaMs}`);
  assert.match(cardBlock, /\.game-card::before[\s\S]*?opacity:\s*0;/);
  assert.match(cardBlock, /\.game-card:hover::before\s*\{[\s\S]*?opacity:\s*1;/);
  assert.doesNotMatch(cardBlock, /primary-glow|filter\s*:\s*invert/);
  assert.match(cardBlock, /--card-min: min\(88%, 500px\);[\s\S]*?flex-grow: 2\.5;/);
  assert.match(cardBlock, /flex-grow: 1\.7;/);
  assert.match(tokens, /--card-height:\s*clamp\(240px, 17vw, 330px\);/);
  // Mobile / tablet heights are fluid but tall enough that content never clips at the edges.
  assert.match(
    tokens,
    /max-width:\s*639px\)\s*\{\s*:root\s*\{\s*--card-height:\s*clamp\(300px, 82vw, 360px\);/,
  );
  assert.match(
    tokens,
    /min-width:\s*640px\)\s*and\s*\(max-width:\s*1023px\)\s*\{\s*:root\s*\{\s*--card-height:\s*clamp\(320px, 46vw, 330px\);/,
  );
  for (const locale of locales) {
    assert.ok(messages[locale].games.heading.trim().length > 0);
  }
});

test('Magic Card: Aetherion uses the official Steam capsule (REV07)', () => {
  const games = read('src/data/games.ts');
  const featured = read('src/components/homepage/FeaturedGames/FeaturedGames.tsx');
  const card = read('src/components/games/GameCard/GameCard.tsx');
  const types = read('src/types/game.ts');
  const css = read('src/app/globals.css');
  const manifest = read('docs/asset-manifest.md');
  const pipeline = read('scripts/process-assets.mjs');

  // Assets: untouched 1232×706 original archived + 2560×1467 WebP derivative; placeholder gone.
  const original = 'public/assets/games/aetherion/aetherion-main-capsule-original.png';
  const capsule = 'public/assets/games/aetherion/aetherion-main-capsule-2k.webp';
  assert.ok(existsSync(original), 'capsule original must be archived');
  assert.ok(existsSync(capsule), 'capsule 2K WebP must exist');
  assert.ok(
    !existsSync('public/assets/games/aetherion/cover.webp'),
    'old placeholder cover removed',
  );
  assert.match(pipeline, /aetherion-main-capsule-original\.png/);
  assert.match(pipeline, /aetherion-main-capsule-2k\.webp/);
  assert.match(pipeline, /width: 2560/);
  assert.doesNotMatch(pipeline, /aetherion\/cover\.webp/);

  // Data: central game record points at the capsule; old placeholder referenced nowhere.
  assert.match(
    games,
    /coverImage:\s*'\/assets\/games\/aetherion\/aetherion-main-capsule-2k\.webp'/,
  );
  assert.match(games, /coverLayout:\s*'capsule'/);
  assert.doesNotMatch(games, /aetherion\/cover\.webp/);
  assert.match(types, /coverLayout\?: 'cover' \| 'capsule'/);
  assert.match(featured, /coverLayout:\s*game\.coverLayout \?\? 'cover'/);

  // Card (REV07-R1): one unified showcase — ambient extension layer + untouched native capsule,
  // duplicate HTML title visually hidden, platforms + status in one compact meta row.
  assert.match(card, /game-card__capsule-backdrop/);
  assert.match(card, /className="game-card__capsule-backdrop-img"/);
  assert.match(card, /game-card__capsule-media/);
  assert.match(card, /data-cover-layout=\{capsule \? 'capsule' : undefined\}/);
  assert.match(card, /<h3 className="sr-only">\{game\.title\}<\/h3>/);
  assert.match(card, /\{bottomRow\}/);
  assert.match(card, /capsule \? 'justify-start gap-x-3'/);
  // The decorative extension is hidden from assistive tech; only the capsule carries alt text.
  assert.match(card, /className="game-card__capsule-backdrop" aria-hidden>\s*<Image[\s\S]*?alt=""/);

  // CSS: full-card extension from the same asset, native capsule layer, controlled gradient.
  assert.match(
    css,
    /\.game-card__capsule-backdrop-img\s*\{[\s\S]*?object-fit:\s*cover;[\s\S]*?filter:\s*blur\((\d+)px\)/,
  );
  const blurPx = [
    ...css.matchAll(/\.game-card__capsule-backdrop-img\s*\{[\s\S]*?blur\((\d+)px\)/g),
  ].map((m) => Number(m[1]));
  assert.ok(blurPx.length >= 1, 'extension layer needs a mild blur');
  assert.ok(
    blurPx.every((px) => px >= 8 && px <= 20),
    `extension blur must stay mild (8–20px), got ${blurPx.join(', ')}`,
  );
  assert.match(css, /\.game-card__capsule-media\s*\{[\s\S]*?aspect-ratio:\s*1232 \/ 706;/);
  assert.match(css, /\.game-card__capsule-media\s*\{[\s\S]*?max-width:\s*440px;/);
  assert.match(css, /\.game-card__capsule-media\s*\{[\s\S]*?mask-image:/);
  assert.match(
    css,
    /\.game-card\[data-cover-layout='capsule'\] \.game-card__shade\s*\{[\s\S]*?linear-gradient\(\s*90deg,\s*rgb\(8 10 13 \/ 0\.65\) 0%,\s*rgb\(8 10 13 \/ 0\.35\) 25%,\s*rgb\(8 10 13 \/ 0\.1\) 50%,\s*rgb\(8 10 13 \/ 0\) 100%\s*\);/,
  );
  assert.match(css, /\.game-card__content--capsule\s*\{[\s\S]*?padding-right:\s*0;/);
  assert.match(
    css,
    /\.game-card:hover \.game-card__media--capsule\s*\{\s*transform:\s*scale\(1\.02\);/,
  );
  assert.doesNotMatch(css, /game-card__media--capsule[^}]*object-fit:\s*(contain|fill)/);
  assert.doesNotMatch(css, /game-card__capsule-media[^}]*object-fit:\s*(contain|fill)/);

  // Manifest records both the source and the 2K derivative.
  assert.match(manifest, /aetherion-main-capsule-original\.png/);
  assert.match(manifest, /aetherion-main-capsule-2k\.webp/);
  assert.match(manifest, /2560×1467/);
});
