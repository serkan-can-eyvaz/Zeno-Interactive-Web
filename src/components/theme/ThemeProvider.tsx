'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  DEFAULT_THEME,
  THEME_COOKIE_MAX_AGE,
  THEME_COOKIE_NAME,
  THEME_META_COLOR,
  THEME_STORAGE_KEY,
  THEME_TRANSITION_MS,
  parseTheme,
  type Theme,
} from '@/config/theme.config';

interface ThemeContextValue {
  theme: Theme;
  /** `true` once the client is live (lets the logo skip its sweep for the initial state). */
  hydrated: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Same-tab notification fired after `data-theme` on `<html>` changes. */
const THEME_CHANGE_EVENT = 'zeno-theme-change';

let transitionTimer = 0;

function subscribeTheme(onChange: () => void) {
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  return () => window.removeEventListener(THEME_CHANGE_EVENT, onChange);
}

const subscribeNoop = () => () => {};

/** The `data-theme` attribute on `<html>` is the single source of truth, even on the client. */
function readTheme(): Theme {
  return parseTheme(document.documentElement.getAttribute('data-theme'));
}

/**
 * Writes the theme to the DOM. With `animate`, the `theme-transition` class is added on `<html>`
 * for `THEME_TRANSITION_MS` so colours cross-fade (background-color / color / border-color /
 * box-shadow only — never `transition: all`, never images, never layout).
 */
function applyTheme(theme: Theme, animate: boolean) {
  const root = document.documentElement;

  if (animate) {
    root.classList.add('theme-transition');
    window.clearTimeout(transitionTimer);
    transitionTimer = window.setTimeout(() => {
      root.classList.remove('theme-transition');
    }, THEME_TRANSITION_MS);
  }

  root.setAttribute('data-theme', theme);

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_META_COLOR[theme]);
}

/** Persists the choice in the first-party cookie (read during SSR) and the localStorage mirror. */
function persistTheme(theme: Theme) {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${THEME_COOKIE_NAME}=${theme}; Path=/; Max-Age=${THEME_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage blocked (private mode / policy): the cookie above still persists the theme.
  }
}

function commitTheme(theme: Theme) {
  applyTheme(theme, true);
  persistTheme(theme);
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

/**
 * Global theme provider. React state mirrors the `data-theme` attribute on `<html>` (rendered by
 * the server from the `zeno-theme` cookie), so SSR and the first client render always agree and
 * there is no wrong-theme flash on load.
 */
export function ThemeProvider({
  children,
  initialTheme = DEFAULT_THEME,
}: {
  children: ReactNode;
  initialTheme?: Theme;
}) {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => initialTheme);
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  useEffect(() => {
    // First mount: sync the meta colour with the (server-rendered) attribute, no animation.
    applyTheme(readTheme(), false);

    // Keep other open tabs (same origin) in sync with the stored preference.
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      commitTheme(parseTheme(event.newValue));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    commitTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    commitTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, hydrated, setTheme, toggleTheme }),
    [theme, hydrated, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within <ThemeProvider>.');
  return context;
}
