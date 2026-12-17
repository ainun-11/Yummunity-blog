import { Search } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { IngredientTile } from '@/components/shop/ingredient-tile';
import { Container } from '@/components/ui/container';
import { Pagination } from '@/components/ui/pagination';
import { api, toSearch } from '@/lib/api';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

export const metadata: Metadata = {
  title: 'The pantry',
  description: 'Every ingredient from every recipe, in up to four brands and price points.',
};

type SearchParams = Promise<{ aisle?: string; q?: string; page?: string }>;

export default async function PantryPage({ searchParams }: { searchParams: SearchParams }) {
  const { aisle, q, page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const [aisles, result] = await Promise.all([api.aisles(), api.ingredients({ aisle, q, page, limit: 24 })]);
  const totalIngredients = aisles.reduce((sum, a) => sum + a.ingredientCount, 0);
  const chip = (active: boolean) =>
    cn(
      'press shrink-0 rounded-full px-4 py-2 text-sm transition-colors duration-200',
      active ? 'bg-ink text-paper' : 'bg-paper-2 text-ink-2 hover:bg-paper-3 hover:text-ink',
    );

  return (
    <Container className="pt-10 lg:pt-16">
      <header className="grid grid-cols-1 gap-8 border-b border-line pb-10 lg:grid-cols-12 lg:items-end">
        <div className="min-w-0 lg:col-span-7">
          <p className="eyebrow text-tomato">The pantry</p>
          <h1 className="font-display mt-5 text-[clamp(2.8rem,7vw,6rem)] leading-[0.92]">
            Topping up? <em>Browse the shelves</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-2">
            {formatNumber(totalIngredients)} ingredients from across our recipes, each in up to four brands, from value to
            small-producer. Cooking something specific? Start from the recipe and we will build the basket for you.
          </p>
        </div>
        <form
          action="/pantry"
          className="flex items-center gap-2 rounded-full border border-line bg-card p-2 shadow-lift focus-within:border-ink/40 lg:col-span-5"
        >
          {aisle && <input type="hidden" name="aisle" value={aisle} />}
          <Search className="ml-3 size-5 shrink-0 text-ink-3" strokeWidth={1.75} />
          <label htmlFor="pantry-search" className="sr-only">
            Search the pantry
          </label>
          <input
            id="pantry-search"
            name="q"
            defaultValue={q}
            placeholder="Olive oil, saffron, feta…"
            className="h-11 min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-3"
          />
          <button type="submit" className="press h-11 rounded-full bg-ink px-6 text-sm font-medium text-paper hover:bg-ink-2">
            Search
          </button>
        </form>
      </header>

      <nav aria-label="Aisles" className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        <Link href={`/pantry${toSearch({ q })}`} className={chip(!aisle)} aria-current={!aisle ? 'page' : undefined}>
          All aisles
        </Link>
        {aisles.map((a) => (
          <Link
            key={a.name}
            href={`/pantry${toSearch({ aisle: a.name, q })}`}
            className={chip(aisle === a.name)}
            aria-current={aisle === a.name ? 'page' : undefined}
          >
            {a.name} <span className="font-mono text-xs opacity-60">{a.ingredientCount}</span>
          </Link>
        ))}
      </nav>

      {q && (
        <p className="mt-6 text-sm text-ink-2">
          {result.total} {result.total === 1 ? 'match' : 'matches'} for “{q}”.{' '}
          <Link href={`/pantry${toSearch({ aisle })}`} className="link-underline text-ink">
            Clear search
          </Link>
        </p>
      )}

      {result.items.length ? (
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {result.items.map((ingredient) => (
            <li key={ingredient.id}>
              <IngredientTile ingredient={ingredient} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-24 text-center text-ink-2">Nothing on the shelves matches that. Try a broader word.</p>
      )}

      <Pagination
        page={result.page}
        pageCount={result.pageCount}
        href={(p) => `/pantry${toSearch({ aisle, q, page: p > 1 ? p : undefined })}`}
      />
    </Container>
  );
}
