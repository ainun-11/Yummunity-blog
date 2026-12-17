import { SearchX } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { RecipeGrid } from '@/components/recipe/recipe-card';
import { RecipeFilters } from '@/components/recipe/recipe-filters';
import { Container } from '@/components/ui/container';
import { Pagination } from '@/components/ui/pagination';
import { api, toSearch } from '@/lib/api';
import { formatNumber } from '@/lib/format';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? '';

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const params = await searchParams;
  const q = one(params.q);
  const cuisine = one(params.cuisine);
  if (q) return { title: `Recipes matching “${q}”` };
  if (cuisine) return { title: `${cuisine} recipes` };
  return { title: 'Recipes' };
}

export default async function RecipesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filters = {
    q: one(params.q),
    category: one(params.category),
    cuisine: one(params.cuisine),
    difficulty: one(params.difficulty),
    maxMinutes: one(params.maxMinutes) ? Number(one(params.maxMinutes)) : undefined,
    maxCost: one(params.maxCost) ? Number(one(params.maxCost)) : undefined,
    sort: one(params.sort) || undefined,
  };
  const page = Math.max(1, Number(one(params.page)) || 1);

  const [results, categories, cuisines] = await Promise.all([
    api.recipes({ ...filters, page, limit: 24 }),
    api.categories(),
    api.cuisines(),
  ]);

  const category = categories.find((c) => c.slug === filters.category);
  const title = filters.q
    ? `“${filters.q}”`
    : category
      ? category.name
      : filters.cuisine
        ? `${filters.cuisine} cooking`
        : 'Every recipe';
  const description = category
    ? category.description
    : filters.q
      ? 'Search results across titles, cuisines and categories.'
      : filters.cuisine
        ? `Dishes from ${filters.cuisine} kitchens, tested and written up by our cooks.`
        : 'The full collection, from five-minute snacks to weekend projects. Narrow it down by craving, time or skill.';

  return (
    <Container className="pt-10 lg:pt-16">
      <header className="flex flex-col gap-6 border-b border-line pb-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-3xl">
          <nav aria-label="Breadcrumb" className="eyebrow text-ink-3">
            <Link href="/" className="hover:text-ink">
              Home
            </Link>{' '}
            / Recipes
          </nav>
          <h1 className="font-display mt-5 text-[clamp(3rem,7vw,6rem)] leading-[0.92]">{title}</h1>
          <p className="mt-5 max-w-xl text-lg text-ink-2">{description}</p>
        </div>
        <p className="shrink-0 font-mono text-sm text-ink-3">
          <span className="font-display text-5xl text-ink tabular-nums">{formatNumber(results.total)}</span>{' '}
          {results.total === 1 ? 'recipe' : 'recipes'}
        </p>
      </header>

      <Suspense>
        <RecipeFilters categories={categories} cuisines={cuisines}>
          {results.items.length ? (
            <>
              <RecipeGrid recipes={results.items} />
              <Pagination
                page={results.page}
                pageCount={results.pageCount}
                href={(p) => `/recipes${toSearch({ ...filters, page: p > 1 ? p : undefined })}`}
              />
            </>
          ) : (
            <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-line px-6 py-24 text-center">
              <SearchX className="size-8 text-ink-3" strokeWidth={1.5} />
              <p className="font-display mt-5 text-4xl">Nothing on the menu</p>
              <p className="mt-3 max-w-sm text-ink-2">
                No recipes match those filters. Try a broader search, or clear a filter or two.
              </p>
              <Link href="/recipes" className="press mt-7 rounded-full bg-ink px-5 py-2.5 text-sm text-paper hover:bg-ink-2">
                Reset filters
              </Link>
            </div>
          )}
        </RecipeFilters>
      </Suspense>
    </Container>
  );
}
