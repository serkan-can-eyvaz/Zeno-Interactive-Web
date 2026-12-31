import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/lib/utils';

/** Red uppercase kicker with a leading rule (e.g. "Bağımsız Oyun Stüdyosu"). */
export function SectionLabel({ className, ...props }: ComponentPropsWithoutRef<'p'>) {
  return <p className={cn('section-label', className)} {...props} />;
}
