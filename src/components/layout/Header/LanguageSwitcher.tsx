'use client';

import type { MouseEvent } from 'react';
import { Globe } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { localeMeta } from '@/i18n/config';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { cn } from '@/lib/utils';

/**
 * Switches between locales while staying on the same page — and, when the URL has a
 * `#section` hash, preserving it so the visitor lands on the same homepage section.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations('common');
  const router = useRouter();
  const currentLocale = useLocale();
  // Locale-independent pathname (next-intl strips the prefix), e.g. "/" or "/blog".
  const pathname = usePathname() ?? '/';

  const hrefFor = (locale: string) => (pathname === '/' ? `/${locale}` : `/${locale}${pathname}`);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, locale: string) => {
    if (locale === currentLocale) {
      event.preventDefault();
      return;
    }
    // Preserve the active section (hash) across the locale switch; modified clicks
    // (new tab, etc.) keep the plain anchor behaviour.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    router.push(`${pathname}${window.location.hash}`, { locale });
  };

  return (
    <nav aria-label={t('languageSwitcher')} className={cn('items-center gap-2', className)}>
      <Globe aria-hidden className="size-[1.125rem] text-text-secondary" />
      <ul className="flex items-center gap-1">
        {routing.locales.map((locale, index) => {
          const meta = localeMeta[locale];
          const isCurrent = locale === currentLocale;
          return (
            <li key={locale} className="flex items-center gap-1">
              {index > 0 && (
                <span aria-hidden className="text-xs text-border">
                  /
                </span>
              )}
              <a
                href={hrefFor(locale)}
                hrefLang={meta.htmlLang}
                lang={meta.htmlLang}
                aria-current={isCurrent ? 'true' : undefined}
                aria-label={meta.label}
                onClick={(event) => handleClick(event, locale)}
                className={cn(
                  'inline-flex min-h-9 items-center rounded-sm px-1.5 text-sm font-semibold tracking-wide transition-colors',
                  isCurrent ? 'text-text-primary' : 'text-text-secondary hover:text-primary-hover',
                )}
              >
                {meta.shortLabel}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
