import { ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/cn';

function pages(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, current, current - 1, current + 1]);
  const sorted = [...set].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result: (number | '…')[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push('…');
    result.push(p);
  });
  return result;
}

export function Pagination({ page, pageCount, href }: { page: number; pageCount: number; href: (page: number) => string }) {
  if (pageCount <= 1) return null;
  const arrow =
    'press inline-flex h-11 items-center gap-2 rounded-full border border-line px-4 text-sm transition-colors hover:border-ink/40';

  return (
    <nav aria-label="Pagination" className="mt-16 flex items-center justify-between gap-4 border-t border-line pt-8">
      {page > 1 ? (
        <Link href={href(page - 1)} className={arrow} rel="prev">
          <ArrowLeft className="size-4" /> <span className="hidden sm:inline">Previous</span>
        </Link>
      ) : (
        <span className={cn(arrow, 'pointer-events-none opacity-40')} aria-hidden>
          <ArrowLeft className="size-4" /> <span className="hidden sm:inline">Previous</span>
        </span>
      )}

      <ol className="flex items-center gap-1">
        {pages(page, pageCount).map((p, i) =>
          p === '…' ? (
            <li key={`gap-${i}`} className="px-1 text-ink-3">
              …
            </li>
          ) : (
            <li key={p}>
              <Link
                href={href(p)}
                aria-current={p === page ? 'page' : undefined}
                className={cn(
                  'press grid size-10 place-items-center rounded-full font-mono text-sm tabular-nums transition-colors',
                  p === page ? 'bg-ink text-paper' : 'text-ink-2 hover:bg-paper-2 hover:text-ink',
                  Math.abs(p - page) > 1 && p !== 1 && p !== pageCount && 'hidden sm:grid',
                )}
              >
                {p}
              </Link>
            </li>
          ),
        )}
      </ol>

      {page < pageCount ? (
        <Link href={href(page + 1)} className={arrow} rel="next">
          <span className="hidden sm:inline">Next</span> <ArrowRight className="size-4" />
        </Link>
      ) : (
        <span className={cn(arrow, 'pointer-events-none opacity-40')} aria-hidden>
          <span className="hidden sm:inline">Next</span> <ArrowRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
