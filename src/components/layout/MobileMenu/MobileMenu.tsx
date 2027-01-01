'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { isNavItemActive, type ResolvedNavItem } from '@/components/layout/Navigation/Navigation';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { cn } from '@/lib/utils';

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  items: readonly ResolvedNavItem[];
  activeSection: string;
  localeSwitcher: ReactNode;
}

/**
 * Accessible mobile navigation panel.
 * - Traps keyboard focus while open, Escape closes, focus returns to the trigger.
 * - Background scrolling is locked by the Header (`useBodyScrollLock`).
 */
export function MobileMenu({
  open,
  onClose,
  items,
  activeSection,
  localeSwitcher,
}: MobileMenuProps) {
  const t = useTranslations();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const getFocusable = () =>
      Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));

    // Wait one frame so the panel is painted (and no longer inert) before focusing.
    const focusFrame = window.requestAnimationFrame(() => getFocusable()[0]?.focus());

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = getFocusable();
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;

      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  return (
    <div
      ref={panelRef}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label={t('common.mobileNavigation')}
      // `inert` removes the closed panel from the tab order and the accessibility tree.
      inert={!open}
      className={cn(
        'fixed inset-x-0 top-[var(--header-height)] bottom-0 z-40 overflow-y-auto border-t border-border bg-background lg:hidden',
        'transition-opacity duration-200 ease-out',
        open ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
    >
      <nav aria-label={t('common.mobileNavigation')} className="container-zeno py-6">
        <ul className="flex flex-col">
          {items.map((item) => {
            const active = isNavItemActive(item, activeSection);
            return (
              <li key={item.id} className="border-b border-border/70">
                {item.enabled && item.href ? (
                  <a
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? 'true' : undefined}
                    className={cn(
                      'flex min-h-14 items-center justify-between gap-4 py-3 font-display text-lg font-medium transition-colors',
                      active ? 'text-primary' : 'text-text-primary hover:text-primary',
                    )}
                  >
                    {item.label}
                    <ChevronRight
                      aria-hidden
                      className={cn('size-5', active ? 'text-primary' : 'text-text-secondary')}
                    />
                  </a>
                ) : (
                  <span
                    aria-disabled="true"
                    className="flex min-h-14 items-center justify-between gap-4 py-3 font-display text-lg font-medium text-text-secondary/70"
                  >
                    {item.label}
                    <span className="rounded-sm border border-border px-2 py-0.5 font-sans text-[0.6875rem] font-medium tracking-wide text-text-secondary uppercase">
                      {t('common.comingSoon')}
                    </span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-col gap-4 border-t border-border/70 pt-6">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-text-secondary">{t('common.theme.label')}</span>
            <ThemeToggle />
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-text-secondary">{t('common.languageSwitcher')}</span>
            {localeSwitcher}
          </div>
        </div>
      </nav>
    </div>
  );
}
