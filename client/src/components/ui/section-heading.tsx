import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/cn';

interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  href?: string;
  linkLabel?: string;
  tone?: 'light' | 'dark';
  className?: string;
}

export function SectionHeading({ eyebrow, title, description, href, linkLabel = 'View all', tone = 'light', className }: SectionHeadingProps) {
  const dark = tone === 'dark';
  return (
    <div className={cn('flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="max-w-2xl">
        {eyebrow && <p className={cn('eyebrow', dark ? 'text-paper/60' : 'text-tomato')}>{eyebrow}</p>}
        <h2 className={cn('font-display mt-3 text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[0.98]', dark && 'text-paper')}>{title}</h2>
        {description && <p className={cn('mt-4 max-w-xl text-[1.05rem]', dark ? 'text-paper/70' : 'text-ink-2')}>{description}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className={cn(
            'group press inline-flex shrink-0 items-center gap-2 self-start rounded-full border px-4 py-2 text-sm transition-colors sm:self-auto',
            dark ? 'border-paper/25 text-paper hover:bg-paper/10' : 'border-line text-ink hover:border-ink/40',
          )}
        >
          {linkLabel}
          <ArrowRight className="size-4 transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
