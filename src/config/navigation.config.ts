/**
 * Navigation is data-driven.
 * - `type: 'section'` → smooth-scroll anchor to a homepage section (id = href without '#').
 * - `type: 'page'`    → a future module route. While `enabled` is false it is rendered as a
 *                       passive, non-interactive item so users are never sent to a 404.
 */
export type NavItemId = 'home' | 'games' | 'studio' | 'culture' | 'blog' | 'contact';

export interface NavItem {
  id: NavItemId;
  type: 'section' | 'page';
  href: string;
  enabled: boolean;
}

export const navigationConfig: readonly NavItem[] = [
  { id: 'home', type: 'section', href: '#home', enabled: true },
  { id: 'games', type: 'section', href: '#games', enabled: true },
  { id: 'studio', type: 'section', href: '#studio', enabled: true },
  { id: 'culture', type: 'section', href: '#culture', enabled: true },
  { id: 'blog', type: 'page', href: '/blog', enabled: false },
  { id: 'contact', type: 'section', href: '#contact', enabled: true },
];

/**
 * All observed sections, in document order (used for the active-section indicator).
 * `studio` is the Vision & Mission section — it hosts the `#studio` anchor (REV06 removed the
 * old Studio Principles block that used to carry that id).
 */
export const observedSectionIds = ['home', 'games', 'culture', 'studio', 'contact'] as const;

export type SectionId = (typeof observedSectionIds)[number];

export interface LegalLink {
  id: 'privacy' | 'terms';
  href: string;
  enabled: boolean;
}

export const legalLinksConfig: readonly LegalLink[] = [
  { id: 'privacy', href: '/privacy', enabled: false },
  { id: 'terms', href: '/terms', enabled: false },
];
