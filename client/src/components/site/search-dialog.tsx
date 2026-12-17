'use client';

import { ArrowRight, Clock, CornerDownLeft, Search, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import { Overlay } from '@/components/ui/overlay';
import { clientApi } from '@/lib/api';
import { cn } from '@/lib/cn';
import { formatMinutes } from '@/lib/format';
import type { RecipeCard } from '@/lib/types';
import { setPanel, usePanel } from '@/lib/ui-store';

const SUGGESTIONS = [
  { label: 'Under 30 minutes', href: '/recipes?maxMinutes=30' },
  { label: 'Desserts', href: '/recipes?category=dessert' },
  { label: 'Vegetarian', href: '/recipes?category=vegetarian' },
  { label: 'Seafood', href: '/recipes?category=seafood' },
  { label: 'Most popular', href: '/recipes?sort=popular' },
  { label: 'Top rated', href: '/recipes?sort=top' },
];

export function SearchDialog() {
  const open = usePanel() === 'search';
  return (
    <Overlay
      open={open}
      onClose={() => setPanel(null)}
      variant="dialog"
      label="Search recipes"
      className="inset-x-3 top-[10vh] mx-auto max-w-2xl origin-top sm:inset-x-6"
    >
      <SearchPanel />
    </Overlay>
  );
}

function SearchPanel() {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<RecipeCard[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [active, setActive] = useState(0);
  const trimmed = query.trim();

  useEffect(() => {
    if (trimmed.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setStatus('loading');
      try {
        const data = await clientApi.searchRecipes(trimmed, controller.signal);
        setResults(data.items);
        setTotal(data.total);
        setActive(0);
        setStatus('done');
      } catch (error) {
        if ((error as Error).name !== 'AbortError') setStatus('error');
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  const showResults = trimmed.length >= 2 && status !== 'idle';
  const go = (href: string) => {
    setPanel(null);
    router.push(href);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showResults) {
      if (event.key === 'Enter' && trimmed) go(`/recipes?q=${encodeURIComponent(trimmed)}`);
      return;
    }
    const count = results.length + 1;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((i) => (i + 1) % count);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => (i - 1 + count) % count);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const recipe = results[active];
      go(recipe ? `/recipes/${recipe.slug}` : `/recipes?q=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-card shadow-float">
      <div className="flex items-center gap-3 border-b border-line px-5">
        <Search className="size-5 shrink-0 text-ink-3" strokeWidth={1.75} />
        <input
          data-autofocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Search 790 recipes, cuisines or categories"
          className="h-16 w-full bg-transparent text-[1.05rem] text-ink outline-none placeholder:text-ink-3"
          role="combobox"
          aria-expanded={showResults}
          aria-controls={listId}
          aria-activedescendant={showResults ? `${listId}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
        />
        {status === 'loading' && (
          <span className="size-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-tomato" aria-hidden />
        )}
        <button
          type="button"
          onClick={() => setPanel(null)}
          aria-label="Close search"
          className="press grid size-8 shrink-0 place-items-center rounded-full text-ink-3 hover:bg-paper-2 hover:text-ink"
        >
          <X className="size-4" />
        </button>
      </div>

      {showResults ? (
        <div id={listId} role="listbox" className="max-h-[60vh] overflow-y-auto p-2">
          {status === 'error' && <p className="px-4 py-8 text-center text-sm text-ink-3">Search is unavailable right now.</p>}
          {status === 'done' && results.length === 0 && (
            <p className="px-4 py-10 text-center text-ink-2">
              Nothing matches <span className="font-medium text-ink">“{trimmed}”</span>. Try an ingredient or a cuisine.
            </p>
          )}
          {results.map((recipe, index) => (
            <Link
              key={recipe.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={active === index}
              href={`/recipes/${recipe.slug}`}
              onClick={() => setPanel(null)}
              onMouseMove={() => setActive(index)}
              className={cn(
                'flex items-center gap-4 rounded-2xl p-2.5 pr-4 transition-colors duration-150',
                active === index && 'bg-paper-2',
              )}
            >
              <Image src={recipe.image} alt="" width={56} height={56} className="size-14 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ink">{recipe.title}</p>
                <p className="mt-1 flex items-center gap-2 text-[0.8rem] text-ink-3">
                  <span>{recipe.cuisine}</span>
                  <span aria-hidden>·</span>
                  <span>{recipe.category.name}</span>
                  <span aria-hidden>·</span>
                  <Clock className="size-3" />
                  <span>{formatMinutes(recipe.totalMinutes)}</span>
                </p>
              </div>
              {active === index && <CornerDownLeft className="size-4 text-ink-3" />}
            </Link>
          ))}
          {total > 0 && (
            <Link
              id={`${listId}-${results.length}`}
              role="option"
              aria-selected={active === results.length}
              href={`/recipes?q=${encodeURIComponent(trimmed)}`}
              onClick={() => setPanel(null)}
              onMouseMove={() => setActive(results.length)}
              className={cn(
                'mt-1 flex items-center justify-between rounded-2xl px-4 py-3 text-sm text-ink-2 transition-colors duration-150',
                active === results.length && 'bg-paper-2 text-ink',
              )}
            >
              See all {total} results for “{trimmed}”
              <ArrowRight className="size-4" />
            </Link>
          )}
        </div>
      ) : (
        <div className="p-5">
          <p className="eyebrow text-ink-3">Jump to</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <Link
                key={s.href}
                href={s.href}
                onClick={() => setPanel(null)}
                className="press rounded-full border border-line px-3.5 py-1.5 text-sm text-ink-2 transition-colors hover:border-ink/30 hover:text-ink"
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
