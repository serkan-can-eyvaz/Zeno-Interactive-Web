import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

/** Locale-aware navigation primitives for future pages (ZENO-WEB-002+). */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
