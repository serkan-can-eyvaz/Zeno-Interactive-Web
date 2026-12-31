import type { SVGProps } from 'react';
import type { SocialId } from '@/config/social.config';

/**
 * Minimal monochrome brand glyphs (lucide-react does not ship brand icons).
 * Drawn on a 24×24 grid and coloured with `currentColor`.
 */
export function SocialIcon({ id, ...props }: { id: SocialId } & SVGProps<SVGSVGElement>) {
  const shared = {
    viewBox: '0 0 24 24',
    'aria-hidden': true,
    focusable: false,
    ...props,
  } as const;

  switch (id) {
    case 'steam':
      return (
        <svg {...shared} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round">
          <circle cx="15.2" cy="8.6" r="3.4" />
          <circle cx="15.2" cy="8.6" r="1.1" fill="currentColor" stroke="none" />
          <circle cx="6.4" cy="16.4" r="2.3" fill="currentColor" stroke="none" />
          <path d="M8.3 15.2 12.6 10.9" />
          <path d="M12 2.5a9.5 9.5 0 1 0 9.48 8.88" />
          <path d="M3.2 14.7 2.5 11" />
        </svg>
      );
    case 'youtube':
      return (
        <svg {...shared} fill="currentColor">
          <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8A26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
        </svg>
      );
    case 'discord':
      return (
        <svg {...shared} fill="currentColor">
          <path d="M19.6 5.4A16.4 16.4 0 0 0 15.6 4l-.5 1a14.5 14.5 0 0 0-6.2 0L8.4 4a16.4 16.4 0 0 0-4 1.4C1.9 9.6 1.2 13.7 1.5 17.7A16.6 16.6 0 0 0 6.6 20l1-1.6a10 10 0 0 1-1.7-.8l.4-.3a11.6 11.6 0 0 0 11.4 0l.4.3a10 10 0 0 1-1.7.8l1 1.6a16.6 16.6 0 0 0 5.1-2.3c.4-4.6-.7-8.6-2.9-12.3ZM8.7 15.2c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.9.9 1.8 2c0 1.1-.8 2-1.8 2Zm6.6 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.9.9 1.8 2c0 1.1-.8 2-1.8 2Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg {...shared} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'x':
      return (
        <svg {...shared} fill="currentColor">
          <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
        </svg>
      );
  }
}
