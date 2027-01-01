import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  DEFAULT_THEME,
  THEME_COOKIE_NAME,
  THEME_META_COLOR,
  parseTheme,
} from '@/config/theme.config';
import { INTRO_COOKIE_NAME, resolveIntroActive } from '@/config/intro.config';
import { Header } from '@/components/layout/Header/Header';
import { Footer } from '@/components/layout/Footer/Footer';
import { StudioIntro } from '@/components/layout/StudioIntro';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { SkipLink } from '@/components/ui/SkipLink';
import { localeMeta } from '@/i18n/config';
import { routing } from '@/i18n/routing';
import { buildPageMetadata } from '@/lib/seo';
import '../globals.css';

type LocaleParams = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({ locale, namespace: 'metadata' });
  return buildPageMetadata({
    locale,
    path: '',
    title: t('title'),
    description: t('description'),
    ogImageAlt: t('ogImageAlt'),
    absoluteTitle: true,
  });
}

export async function generateViewport({ params }: LocaleParams): Promise<Viewport> {
  const { locale } = await params;
  // Same cookie the layout reads below: the browser chrome colour matches the theme that is
  // actually rendered on first paint (Light by default since REV04), never a hard-coded one.
  const theme = hasLocale(routing.locales, locale)
    ? parseTheme((await cookies()).get(THEME_COOKIE_NAME)?.value)
    : DEFAULT_THEME;
  return {
    width: 'device-width',
    initialScale: 1,
    themeColor: THEME_META_COLOR[theme],
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleParams & { children: ReactNode }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'common' });
  // Theme (REV03, Light default since REV04): read the visitor's persisted preference during SSR
  // so the first paint already has the right `data-theme` — no inline script, no flash, no
  // hydration mismatch. Explicit stored `dark` → Dark; missing / invalid cookie → Light Mode
  // (the OS colour scheme is never read). The locale layout is rendered per request (nonce CSP),
  // so this adds no extra dynamism. Client-side locale switches re-fetch this layout and send the
  // updated cookie, so React re-renders <html> with the same theme the DOM already has.
  const cookieStore = await cookies();
  const theme = parseTheme(cookieStore.get(THEME_COOKIE_NAME)?.value);

  // Cinematic intro (REV05): the server decides from `intro.config.ts` plus the session-only
  // marker cookie, so a new session renders the layer (and its video) from the first paint
  // while repeat loads in the same session render no intro markup and request no video.
  // `data-intro-active` lets CSS hold the REV04 header logo reflection while the intro plays.
  const introActive = resolveIntroActive(Boolean(cookieStore.get(INTRO_COOKIE_NAME)?.value));

  return (
    <html
      lang={localeMeta[locale].htmlLang}
      data-theme={theme}
      data-intro-active={introActive ? 'true' : undefined}
    >
      <head>
        <link
          rel="preload"
          href="/fonts/inter-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/space-grotesk-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        {locale === 'tr' && (
          <>
            <link
              rel="preload"
              href="/fonts/inter-latin-ext.woff2"
              as="font"
              type="font/woff2"
              crossOrigin="anonymous"
            />
            <link
              rel="preload"
              href="/fonts/space-grotesk-latin-ext.woff2"
              as="font"
              type="font/woff2"
              crossOrigin="anonymous"
            />
          </>
        )}
      </head>
      <body className="min-h-dvh bg-background font-sans text-text-primary antialiased">
        <NextIntlClientProvider>
          <ThemeProvider initialTheme={theme}>
            <StudioIntro initialActive={introActive} />
            <SkipLink label={t('skipToContent')} />
            <Header />
            <main id="main-content" tabIndex={-1} className="outline-none">
              {children}
            </main>
            <Footer />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
