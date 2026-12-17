'use client';

import { ChevronDown, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { Category, Cuisine } from '@/lib/types';

const TIME_OPTIONS = [
  { value: '', label: 'Any time' },
  { value: '20', label: 'Under 20 min' },
  { value: '30', label: 'Under 30 min' },
  { value: '45', label: 'Under 45 min' },
  { value: '60', label: 'Under 1 hour' },
  { value: '120', label: 'Under 2 hours' },
];

const COST_OPTIONS = [
  { value: '', label: 'Any budget' },
  { value: '1.5', label: 'Under £1.50 a head' },
  { value: '2', label: 'Under £2 a head' },
  { value: '3', label: 'Under £3 a head' },
  { value: '5', label: 'Under £5 a head' },
];

const LEVEL_OPTIONS = [
  { value: '', label: 'Any level' },
  { value: 'EASY', label: 'Easy' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HARD', label: 'Involved' },
];

const SORT_OPTIONS = [
  { value: 'latest', label: 'Newest' },
  { value: 'popular', label: 'Most popular' },
  { value: 'top', label: 'Top rated' },
  { value: 'quickest', label: 'Quickest' },
  { value: 'cheapest', label: 'Cheapest a head' },
];

interface RecipeFiltersProps {
  categories: Category[];
  cuisines: Cuisine[];
  children: ReactNode;
}

export function RecipeFilters({ categories, cuisines, children }: RecipeFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const paramQuery = params.get('q') ?? '';
  const [query, setQuery] = useState(paramQuery);
  const [seenParamQuery, setSeenParamQuery] = useState(paramQuery);
  const lastPushed = useRef(paramQuery);

  if (paramQuery !== seenParamQuery) {
    setSeenParamQuery(paramQuery);
    if (paramQuery !== query.trim()) setQuery(paramQuery);
  }

  const current = {
    category: params.get('category') ?? '',
    cuisine: params.get('cuisine') ?? '',
    maxMinutes: params.get('maxMinutes') ?? '',
    maxCost: params.get('maxCost') ?? '',
    difficulty: params.get('difficulty') ?? '',
    sort: params.get('sort') ?? 'latest',
  };

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    next.delete('page');
    if (next.get('sort') === 'latest') next.delete('sort');
    const search = next.toString();
    startTransition(() => router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false }));
  };

  useEffect(() => {
    lastPushed.current = paramQuery;
  }, [paramQuery]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === lastPushed.current) return;
    const timer = setTimeout(() => {
      lastPushed.current = trimmed;
      update({ q: trimmed });
    }, 320);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const activeCount = [params.get('q'), current.category, current.cuisine, current.maxMinutes, current.maxCost, current.difficulty].filter(Boolean).length;

  const clearAll = () => {
    setQuery('');
    lastPushed.current = '';
    startTransition(() => router.replace(pathname, { scroll: false }));
  };

  return (
    <>
      <div className="mt-10 space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex h-12 flex-1 items-center gap-3 rounded-full border border-line bg-card px-5 focus-within:border-ink/40">
            <Search className="size-[1.1rem] shrink-0 text-ink-3" strokeWidth={1.75} />
            <label htmlFor="recipe-search" className="sr-only">
              Search recipes
            </label>
            <input
              id="recipe-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by dish, cuisine or category"
              className="h-full w-full bg-transparent outline-none placeholder:text-ink-3 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className="press grid size-7 place-items-center rounded-full text-ink-3 hover:bg-paper-2 hover:text-ink">
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:flex">
            <Select label="Cuisine" value={current.cuisine} onChange={(v) => update({ cuisine: v })}>
              <option value="">All cuisines</option>
              {cuisines.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.recipeCount})
                </option>
              ))}
            </Select>
            <Select label="Time" value={current.maxMinutes} onChange={(v) => update({ maxMinutes: v })}>
              {TIME_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
            <Select label="Budget" value={current.maxCost} onChange={(v) => update({ maxCost: v })}>
              {COST_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
            <Select label="Level" value={current.difficulty} onChange={(v) => update({ difficulty: v })}>
              {LEVEL_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
            <Select label="Sort" value={current.sort} onChange={(v) => update({ sort: v })}>
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="no-scrollbar -mx-5 flex flex-1 gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            {[{ slug: '', name: 'Everything' }, ...categories].map((category) => {
              const active = current.category === category.slug;
              return (
                <button
                  key={category.slug || 'all'}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ category: category.slug })}
                  className={cn(
                    'press relative shrink-0 rounded-full px-4 py-2 text-sm transition-colors duration-200',
                    active ? 'text-paper' : 'bg-paper-2 text-ink-2 hover:bg-paper-3 hover:text-ink',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="category-pill"
                      className="absolute inset-0 rounded-full bg-ink"
                      transition={{ type: 'spring', duration: 0.4, bounce: 0.12 }}
                    />
                  )}
                  <span className="relative">{category.name}</span>
                </button>
              );
            })}
          </div>
          {activeCount > 0 && (
            <button type="button" onClick={clearAll} className="hidden shrink-0 items-center gap-1.5 text-sm text-ink-2 hover:text-tomato sm:flex">
              <X className="size-3.5" /> Clear {activeCount} {activeCount === 1 ? 'filter' : 'filters'}
            </button>
          )}
        </div>
      </div>

      <div
        aria-busy={pending}
        className={cn('mt-12 transition-opacity duration-200', pending && 'pointer-events-none opacity-50')}
      >
        {children}
      </div>
    </>
  );
}

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'h-12 w-full cursor-pointer appearance-none rounded-full border bg-card pr-10 pl-4 text-sm transition-colors outline-none focus-visible:border-ink/40 lg:w-auto',
          value && value !== 'latest' ? 'border-ink/60 text-ink' : 'border-line text-ink-2 hover:border-ink/30',
        )}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink-3" />
    </label>
  );
}
