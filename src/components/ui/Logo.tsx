import Image from 'next/image';
import { siteConfig } from '@/config/site.config';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

interface LogoProps {
  locale: string;
  className?: string;
  priority?: boolean;
}

/**
 * Original Zeno Interactive logo lockup (never redrawn or re-typed).
 * The file path and intrinsic dimensions live in `siteConfig.images.logo`.
 */
export function Logo({ locale, className, priority = false }: LogoProps) {
  return (
    <Link href="/" locale={locale} className={cn('inline-flex shrink-0 items-center', className)}>
      <Image
        src={siteConfig.images.logo.src}
        alt={siteConfig.name}
        width={siteConfig.images.logo.width}
        height={siteConfig.images.logo.height}
        priority={priority}
        sizes="(max-width: 640px) 150px, 184px"
        className="h-9 w-auto sm:h-10 lg:h-11"
      />
    </Link>
  );
}
