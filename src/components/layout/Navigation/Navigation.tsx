import type { NavItemId } from '@/config/navigation.config';
import { cn } from '@/lib/utils';

export interface ResolvedNavItem {
  id: NavItemId;
  label: string;
  /** Present only when the item is enabled. */
  href?: string;
  /** Homepage section id for `type: 'section'` items. */
  sectionId?: string;
  enabled: boolean;
}

/** The manifesto block belongs to the "Culture" chapter of the page for the active indicator. */
const SECTION_TO_NAV: Record<string, string> = {
  manifesto: 'culture',
};

export function isNavItemActive(item: ResolvedNavItem, activeSection: string): boolean {
  if (!item.enabled || !item.sectionId) return false;
  return (SECTION_TO_NAV[activeSection] ?? activeSection) === item.sectionId;
}

interface NavigationProps {
  items: readonly ResolvedNavItem[];
  activeSection: string;
  label: string;
  comingSoonLabel: string;
  className?: string;
}

/** Desktop horizontal navigation. */
export function Navigation({
  items,
  activeSection,
  label,
  comingSoonLabel,
  className,
}: NavigationProps) {
  return (
    <nav aria-label={label} className={cn('items-center', className)}>
      <ul className="flex items-center gap-6 xl:gap-9">
        {items.map((item) => {
          const active = isNavItemActive(item, activeSection);

          return (
            <li key={item.id}>
              {item.enabled && item.href ? (
                <a href={item.href} className="nav-link" aria-current={active ? 'true' : undefined}>
                  {item.label}
                </a>
              ) : (
                <span className="nav-link" aria-disabled="true" title={comingSoonLabel}>
                  {item.label}
                  <span className="sr-only"> ({comingSoonLabel})</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
