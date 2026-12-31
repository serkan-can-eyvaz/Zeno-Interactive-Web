import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/lib/utils';

/** Centered page container with the shared horizontal rhythm. */
export function Container({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div className={cn('container-zeno', className)} {...props} />;
}
