'use client';

import { Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from '@/components/theme/ThemeProvider';
import { cn } from '@/lib/utils';

/**
 * Minimal Dark / Light switch (Lucide Moon ↔ Sun, 250 ms icon cross-fade).
 * - Labelled + tooltip in the active language (EN/TR) describing the action.
 * - Native `<button>`: keyboard operable, visible focus ring, never changes the header height.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const t = useTranslations('common');
  const isDark = theme === 'dark';
  const label = t(isDark ? 'theme.switchToLight' : 'theme.switchToDark');

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-sm border border-border bg-surface/60 text-text-primary transition-colors hover:border-primary hover:text-primary-hover sm:size-9',
        className,
      )}
    >
      <span
        aria-hidden
        className="relative inline-flex size-[1.125rem] items-center justify-center"
      >
        <Moon
          strokeWidth={1.75}
          className={cn(
            'theme-toggle__icon absolute size-[1.125rem]',
            isDark ? 'theme-toggle__icon--active' : 'theme-toggle__icon--idle',
          )}
        />
        <Sun
          strokeWidth={1.75}
          className={cn(
            'theme-toggle__icon absolute size-[1.125rem]',
            isDark ? 'theme-toggle__icon--idle' : 'theme-toggle__icon--active',
          )}
        />
      </span>
    </button>
  );
}
