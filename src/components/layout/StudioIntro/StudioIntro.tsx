'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';
import { useTranslations } from 'next-intl';
import {
  INTRO_COOKIE_NAME,
  INTRO_STORAGE_KEY,
  introConfig,
  introVideoUrl,
} from '@/config/intro.config';
import styles from './StudioIntro.module.css';

type Phase = 'play' | 'leaving' | 'done';

interface StudioIntroProps {
  /**
   * Server-side decision (`resolveIntroActive`, config + session marker cookie). The client's
   * first render uses the same value, so hydration always matches the SSR markup.
   */
  initialActive: boolean;
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** `useLayoutEffect` on the client, `useEffect` during SSR (avoids the server warning). */
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function hasSeenIntro(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

/** Remembers the intro for this browser session (sessionStorage mirror + session cookie). */
function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
  } catch {
    /* storage blocked: the session cookie below still prevents repeats on the server */
  }
  try {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${INTRO_COOKIE_NAME}=1; Path=/; SameSite=Lax${secure}`;
  } catch {
    /* cookies blocked: sessionStorage above still prevents repeats in this tab */
  }
}

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Data Saver mode (Network Information API) — the intro may be skipped automatically (§12). */
function prefersDataSaver(): boolean {
  const navigatorWithConnection = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return Boolean(navigatorWithConnection.connection?.saveData);
}

/**
 * Cinematic website intro (ZENO-WEB-001-REV05).
 *
 * The homepage is rendered normally by SSR; this layer sits above it (black, fullscreen,
 * `position: fixed`) and plays the original Zeno Interactive intro video once — muted,
 * inline, no loop, no native controls, no filter in either theme. Meanwhile the header, hero
 * image and the rest of the homepage keep loading underneath, and the REV04 header logo
 * reflection is held still through `html[data-intro-active='true']`.
 *
 * Closing is guaranteed from every path: the `ended` event, the independent
 * `maxPlaybackDuration` safety timer, a load/autoplay/network error, the `loadingTimeout`
 * startup timer, reduced motion, Data Saver, or a skip (ESC, invisible full-viewport surface:
 * mouse click, touch tap, Enter/Space). Closing marks the session as seen and fades the layer
 * out over `transitionDuration`; after that the component unmounts and the video element —
 * with its sources — is removed, releasing the media resource.
 */
export function StudioIntro({ initialActive }: StudioIntroProps) {
  const t = useTranslations('common.intro');
  const [phase, setPhase] = useState<Phase>(initialActive ? 'play' : 'done');
  const videoRef = useRef<HTMLVideoElement>(null);
  const surfaceRef = useRef<HTMLButtonElement | HTMLDivElement>(null);
  const finishedRef = useRef(false);
  const startedRef = useRef(false);
  const timers = useRef({ load: 0, playback: 0, fade: 0 });

  const clearTimer = useCallback((key: keyof typeof timers.current) => {
    window.clearTimeout(timers.current[key]);
    timers.current[key] = 0;
  }, []);

  // Closes the intro exactly once. `immediate` skips the fade (nothing visible to fade, e.g.
  // reduced motion / Data Saver / already seen in this session).
  const dismiss = useCallback(
    (immediate = false) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      clearTimer('load');
      clearTimer('playback');
      markIntroSeen();

      const video = videoRef.current;
      if (video) {
        video.pause();
      }

      if (immediate || introConfig.transitionDuration <= 0) {
        setPhase('done');
        return;
      }
      setPhase('leaving');
      timers.current.fade = window.setTimeout(() => {
        timers.current.fade = 0;
        setPhase('done');
      }, introConfig.transitionDuration);
    },
    [clearTimer],
  );

  // Drop every pending timer if the component is unmounted mid-intro.
  useEffect(
    () => () => {
      clearTimer('load');
      clearTimer('playback');
      clearTimer('fade');
    },
    [clearTimer],
  );

  const active = phase !== 'done';

  // While the layer is on screen the server-rendered `data-intro-active` attribute on <html>
  // locks background scrolling (CSS) and holds the REV04 header logo reflection paused at t=0
  // of its 1.2 s delay. Removing it when the intro has finished restores scrolling and starts
  // the logo loop with its normal timing.
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    root.dataset.introActive = 'true';
    return () => {
      delete root.dataset.introActive;
    };
  }, [active]);

  // Playback actually began → the startup timeout is satisfied and the independent
  // `maxPlaybackDuration` safety timeout starts counting from here. Called from the `playing`
  // event and from the resolved `play()` promise (SSR autoplay may already have started before
  // hydration, in which case no second `playing` event fires).
  const beginPlayback = useCallback(() => {
    if (startedRef.current || finishedRef.current) return;
    startedRef.current = true;
    clearTimer('load');
    timers.current.playback = window.setTimeout(() => {
      timers.current.playback = 0;
      dismiss();
    }, introConfig.maxPlaybackDuration);
  }, [clearTimer, dismiss]);

  // Playback lifecycle (runs once while `phase === 'play'`): autoplay, accessibility shortcuts,
  // focus containment and the startup timeout.
  useIsomorphicLayoutEffect(() => {
    if (phase !== 'play') return;

    // Never replay over a session that already saw the intro (e.g. cookie cleared mid-session,
    // or a client-side locale switch under `every-page-load`), and auto-skip for reduced motion
    // or Data Saver — nothing is ever left on screen.
    if (hasSeenIntro() || prefersReducedMotion() || prefersDataSaver()) {
      dismiss(true);
      return;
    }

    const surface = surfaceRef.current;
    surface?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      // Keyboard focus never leaks to the homepage behind the layer.
      if (event.key === 'Tab') {
        event.preventDefault();
        surfaceRef.current?.focus({ preventScroll: true });
        return;
      }
      if (event.key === 'Escape' && introConfig.skippable) {
        event.preventDefault();
        dismiss();
      }
    };
    document.addEventListener('keydown', onKeyDown, true);

    const cleanup = () => {
      clearTimer('load');
      clearTimer('playback');
      // Reset so a re-run of this effect (React StrictMode dev double-invoke) starts the
      // playback safety timer again instead of being treated as "already started".
      startedRef.current = false;
      document.removeEventListener('keydown', onKeyDown, true);
    };

    const video = videoRef.current;
    if (!video) {
      dismiss();
      return cleanup;
    }

    // If the video already ended while hydration was pending, don't replay it — close.
    if (video.ended) {
      dismiss();
      return cleanup;
    }

    video.muted = introConfig.muted;

    // Startup timeout: if playback has not begun in time, close and reveal the homepage.
    timers.current.load = window.setTimeout(() => {
      timers.current.load = 0;
      dismiss();
    }, introConfig.loadingTimeout);

    // The SSR markup already carries autoplay/muted/playsinline; calling play() here covers
    // hydration and catches a rejected (blocked) autoplay so the visitor is never stuck.
    const started = video.play();
    if (started && typeof started.then === 'function') {
      started.then(beginPlayback, () => dismiss());
    } else if (!video.paused && video.currentTime > 0) {
      beginPlayback();
    }

    return cleanup;
  }, [phase, dismiss, clearTimer, beginPlayback]);

  if (phase === 'done') return null;

  const sources = introConfig.videoSources;
  const lastSourceIndex = sources.length - 1;

  return (
    <div
      className={styles.intro}
      data-studio-intro=""
      data-state={phase}
      role="dialog"
      aria-modal="true"
      aria-label={t('label')}
      style={{ '--intro-fade': `${introConfig.transitionDuration}ms` } as CSSProperties}
    >
      <video
        ref={videoRef}
        className={styles.video}
        data-studio-intro-video=""
        autoPlay
        muted={introConfig.muted}
        playsInline
        preload="auto"
        controls={false}
        loop={false}
        disablePictureInPicture
        tabIndex={-1}
        aria-hidden="true"
        onPlaying={beginPlayback}
        onEnded={() => dismiss()}
        onError={() => dismiss()}
      >
        {sources.map((source, index) => (
          <source
            key={source.src}
            src={introVideoUrl(source)}
            type={source.type}
            // Only the last fallback failing means no usable format is left.
            onError={index === lastSourceIndex ? () => dismiss() : undefined}
          />
        ))}
      </video>
      {introConfig.skippable ? (
        <button
          ref={surfaceRef as RefObject<HTMLButtonElement>}
          type="button"
          className={styles.surface}
          data-studio-intro-skip=""
          aria-label={t('skip')}
          onClick={() => dismiss()}
        />
      ) : (
        <div
          ref={surfaceRef as RefObject<HTMLDivElement>}
          className={styles.hold}
          tabIndex={-1}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
