/**
 * Cinematic website intro configuration (ZENO-WEB-001-REV05).
 *
 * Single source of truth for the `StudioIntro` layer. Behaviour is driven from here so future
 * changes (turning the intro off, replaying it on every page load, swapping the 2K asset…)
 * never require rewriting the component:
 *
 * - `enabled` + `playbackPolicy`
 *     - `once-per-session` (default): shown once per browser session. The session marker is
 *       mirrored in a session-only first-party cookie (`zeno-intro-seen`, no Max-Age) so the
 *       server layout can decide during SSR — repeat loads render no intro markup and request
 *       no video, new sessions render the layer on the very first paint (no black flash either
 *       way). `sessionStorage` carries the same marker for client-side checks.
 *     - `every-page-load`: shown on every full page load (client-side navigation, locale or
 *       theme changes still never replay it).
 *     - `disabled`: never shown, nothing is rendered and no video is requested.
 * - `videoSources`: in preference order. The browser downloads only the first format it can
 *   play (WebM/VP9 when supported, H.264 MP4 otherwise — never both). `assetVersion` is
 *   appended as a cache-busting query (`?v=…`).
 * - `muted`: the intro is always silent (autoplay policy + §16 audible autoplay ban).
 * - `skippable`: ESC / click / tap / keyboard skip (no visible button — REV05 addendum).
 * - `transitionDuration`: fade-out before the homepage is revealed (ms).
 * - `maxPlaybackDuration`: independent safety timeout (ms). The source asset (2K 2560×1440
 *   60 fps master, 7.533 s) stays under the user's 8 s REV05 limit, so the full video plays
 *   and the safety timeout never cuts the natural `ended` event short.
 * - `loadingTimeout`: startup timeout (ms) — if playback has not begun by then, the intro
 *   closes automatically.
 * - `assetVersion`: bump when the video file is replaced (e.g. '2' → '3') so caches pick up
 *   the new asset without touching code. '2' = 2K 60 fps master.
 */

export const INTRO_PLAYBACK_POLICIES = ['once-per-session', 'every-page-load', 'disabled'] as const;

export type IntroPlaybackPolicy = (typeof INTRO_PLAYBACK_POLICIES)[number];

export interface IntroVideoSource {
  /** Public path under `/public` (without the cache-busting query). */
  readonly src: string;
  readonly type: string;
}

export interface IntroConfig {
  readonly enabled: boolean;
  readonly videoSources: readonly IntroVideoSource[];
  readonly playbackPolicy: IntroPlaybackPolicy;
  readonly muted: boolean;
  readonly skippable: boolean;
  readonly transitionDuration: number;
  readonly maxPlaybackDuration: number;
  readonly loadingTimeout: number;
  readonly assetVersion: string;
}

/** sessionStorage key (browser-side mirror of the session marker). */
export const INTRO_STORAGE_KEY = 'zeno-intro-seen';

/** Session-only first-party cookie (no Max-Age/Expires) read by the layout during SSR. */
export const INTRO_COOKIE_NAME = 'zeno-intro-seen';

export const introConfig: IntroConfig = {
  enabled: true,
  videoSources: [
    { src: '/assets/brand/intro/zeno-intro.webm', type: 'video/webm' },
    { src: '/assets/brand/intro/zeno-intro.mp4', type: 'video/mp4' },
  ],
  playbackPolicy: 'once-per-session',
  muted: true,
  skippable: true,
  transitionDuration: 500,
  maxPlaybackDuration: 8000,
  loadingTimeout: 1500,
  assetVersion: '2',
};

export function isIntroPolicy(value: unknown): value is IntroPlaybackPolicy {
  return INTRO_PLAYBACK_POLICIES.includes(value as IntroPlaybackPolicy);
}

/** Public URL of a source with the cache-busting `assetVersion` query appended. */
export function introVideoUrl(source: IntroVideoSource): string {
  const separator = source.src.includes('?') ? '&' : '?';
  return `${source.src}${separator}v=${encodeURIComponent(introConfig.assetVersion)}`;
}

/**
 * Server-side decision: should the intro layer be rendered for this request?
 * `seen` is the presence of the session marker cookie (`INTRO_COOKIE_NAME`). Used by the
 * `[locale]` layout during SSR and mirrored in the client component, so server HTML and the
 * hydrated tree always agree (no hydration mismatch, no flash).
 */
export function resolveIntroActive(seen: boolean): boolean {
  if (!introConfig.enabled) return false;
  if (introConfig.playbackPolicy === 'disabled') return false;
  if (introConfig.playbackPolicy === 'every-page-load') return true;
  return !seen;
}
