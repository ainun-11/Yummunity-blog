import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatCompact } from '@/lib/format';

export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  if (!value) return <span className={cn('text-ink-3', className)}>New</span>;
  return (
    <span className={cn('inline-flex items-center gap-1', className)}>
      <Star className="size-3.5 fill-butter text-butter" aria-hidden />
      <span className="font-medium text-ink tabular-nums">{value.toFixed(1)}</span>
      {count !== undefined && <span className="text-ink-3 tabular-nums">({formatCompact(count)})</span>}
      <span className="sr-only">out of 5 stars</span>
    </span>
  );
}
