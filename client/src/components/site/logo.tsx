import Link from 'next/link';
import { cn } from '@/lib/cn';

export function Logo({ className, size = 'md' }: { className?: string; size?: 'md' | 'xl' }) {
  return (
    <Link
      href="/"
      aria-label="Yummunity home"
      className={cn(
        'font-display inline-flex items-baseline leading-none text-ink',
        size === 'md' ? 'text-[1.7rem]' : 'text-[clamp(4rem,15vw,13rem)] tracking-[-0.03em]',
        className,
      )}
    >
      Yummunity
      <span className={cn('rounded-full bg-tomato', size === 'md' ? 'ml-0.5 size-1.5' : 'ml-[0.04em] size-[0.12em]')} />
    </Link>
  );
}
