'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { LanguageSwitcher } from '@/components/layout/Header/LanguageSwitcher';
import { MobileMenu } from '@/components/layout/MobileMenu/MobileMenu';
import { Navigation, type ResolvedNavItem } from '@/components/layout/Navigation/Navigation';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { useTheme } from '@/components/theme/ThemeProvider';
import { navigationConfig, observedSectionIds } from '@/config/navigation.config';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { useScrolled } from '@/hooks/useScrolled';
import { Container } from '@/components/ui/Container';
import { Logo } from '@/components/ui/Logo';

/**
 * Fixed site header: original logo (with metallic specular reflection), horizontal navigation on
 * desktop, hamburger + full-height panel on mobile, theme toggle, language switcher, controlled
 * sticky background and active-section indicator.
 *
 * `data-over-hero`: while the header is transparent it floats over the (always dark) hero
 * artwork, so its contents use the dark-surface palette in both themes; once it gains the solid
 * light background (scrolled / mobile menu open) in Light Mode, controls and the logo switch to
 * the anthracite variant. Logo tone is decided from the actual header surface, not the global
 * theme alone (REV04 §9):
 *   Light + over dark hero     → tone="light" (white glyph, steel/platinum reflection)
 *   Light + scrolled (light)   → tone="dark"  (anthracite glyph, silver reflection)
 *   Dark  + over dark hero     → tone="light"
 *   Dark  + scrolled (dark)    → tone="light"
 */
export function Header() {
  const locale = useLocale();
  const t = useTranslations();
  const scrolled = useScrolled(24);
  const activeSection = useActiveSection(observedSectionIds);
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme } = useTheme();
  const overHero = !scrolled && !menuOpen;

  useBodyScrollLock(menuOpen);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // Close the mobile panel when the viewport reaches desktop width.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) closeMenu();
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [closeMenu]);

  const navItems = useMemo<ResolvedNavItem[]>(
    () =>
      navigationConfig.map((item) => ({
        id: item.id,
        label: t(`nav.items.${item.id}`),
        enabled: item.enabled,
        ...(item.type === 'section'
          ? {
              sectionId: item.href.slice(1),
              href: item.enabled ? `/${locale}${item.href}` : undefined,
            }
          : { href: item.enabled ? `/${locale}${item.href === '/' ? '' : item.href}` : undefined }),
      })),
    [locale, t],
  );

  return (
    <>
      <header
        className="site-header fixed inset-x-0 top-0 z-50"
        data-scrolled={scrolled}
        data-menu-open={menuOpen}
        data-over-hero={overHero}
      >
        <Container className="grid h-[var(--header-height)] grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)]">
          <div className="flex items-center gap-4 xl:gap-7">
            <Logo locale={locale} tone={theme === 'light' && !overHero ? 'dark' : 'light'} />
            <span aria-hidden className="hidden h-9 w-px bg-border xl:block" />
          </div>

          <Navigation
            items={navItems}
            activeSection={activeSection}
            label={t('common.mainNavigation')}
            comingSoonLabel={t('common.comingSoon')}
            className="hidden lg:flex"
          />

          {/* Order: navigation → theme toggle → language switcher */}
          <div className="flex items-center justify-end gap-2 sm:gap-3">
            <ThemeToggle />
            <LanguageSwitcher className="lang-switch hidden sm:flex" />
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-sm border border-border bg-surface/60 text-text-primary transition-colors hover:border-primary hover:text-primary-hover lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? t('common.closeMenu') : t('common.openMenu')}
              onClick={() => setMenuOpen((value) => !value)}
            >
              {menuOpen ? (
                <X aria-hidden className="size-6" />
              ) : (
                <Menu aria-hidden className="size-6" />
              )}
            </button>
          </div>
        </Container>
      </header>

      {/*
        Rendered next to (not inside) the header: the header uses backdrop-filter when
        scrolled, which would otherwise become the containing block of this fixed panel.
      */}
      <MobileMenu
        open={menuOpen}
        onClose={closeMenu}
        items={navItems}
        activeSection={activeSection}
        localeSwitcher={<LanguageSwitcher />}
      />
    </>
  );
}
