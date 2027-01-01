/**
 * Global theme configuration (ZENO-WEB-001-REV03, default theme updated in REV04).
 *
 * The theme is a single `data-theme="dark" | "light"` attribute on `<html>`; every colour in the
 * site resolves from CSS Custom Properties scoped to that attribute (see `src/styles/tokens.css`).
 * Nothing here is homepage-specific — future modules (games, blog, studio pages…) inherit the same
 * attribute, tokens and provider automatically because all of them live in the shared `[locale]`
 * layout.
 *
 * Default (REV04): first-time visitors open in **Light Mode**. The operating-system colour scheme
 * is intentionally never consulted — only an explicit stored choice (`dark` / `light`) changes
 * the default.
 *
 * Persistence: the visitor's choice is stored in a first-party cookie (`zeno-theme`, 1 year,
 * `SameSite=Lax`) and mirrored to `localStorage`. The layout reads the cookie during SSR and
 * renders `<html data-theme="…">` directly, so the very first paint already has the right theme —
 * no pre-paint inline script is needed and the nonce-based CSP stays untouched.
 */

export const THEMES = ['dark', 'light'] as const;

export type Theme = (typeof THEMES)[number];

/** First visit (or no / invalid stored preference) → Light Mode (REV04). */
export const DEFAULT_THEME: Theme = 'light';

/** Cookie read by the server layout (SSR) and written by ThemeProvider on every change. */
export const THEME_COOKIE_NAME = 'zeno-theme';

/** One year, in seconds. Survives reloads, browser restarts and locale switches. */
export const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Browser-side mirror (used for cross-tab sync via the `storage` event). */
export const THEME_STORAGE_KEY = 'zeno-theme';

/** Duration of the colour cross-fade when the visitor switches theme (250–350 ms target). */
export const THEME_TRANSITION_MS = 320;

/** Browser chrome colour per theme (kept in sync on `<meta name="theme-color">`). */
export const THEME_META_COLOR: Record<Theme, string> = {
  dark: '#080A0D',
  light: '#F0F1F3',
};

export function isTheme(value: unknown): value is Theme {
  return value === 'dark' || value === 'light';
}

/**
 * Coerces any stored/unknown value to a valid theme.
 * An explicit stored `dark` is always honoured (visitors who chose Dark before REV04 keep Dark);
 * a stored `light`, a missing cookie or any invalid value resolves to the Light default.
 */
export function parseTheme(value: string | null | undefined): Theme {
  return value === 'dark' ? 'dark' : DEFAULT_THEME;
}
