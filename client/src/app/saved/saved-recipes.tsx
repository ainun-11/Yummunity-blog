'use client';

import { Bookmark } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { RecipeCard } from '@/components/recipe/recipe-card';
import { API_URL } from '@/lib/api';
import { useSaved } from '@/lib/saved';
import type { RecipeCard as Recipe } from '@/lib/types';

export function SavedRecipes() {
  const slugs = useSaved();
  const [recipes, setRecipes] = useState<Record<string, Recipe | null>>({});

  useEffect(() => {
    const missing = slugs.filter((slug) => !(slug in recipes));
    if (!missing.length) return;
    let cancelled = false;
    Promise.all(
      missing.map((slug) =>
        fetch(`${API_URL}/recipes/${encodeURIComponent(slug)}`)
          .then((res) => (res.ok ? (res.json() as Promise<Recipe>) : null))
          .catch(() => null)
          .then((recipe) => [slug, recipe] as const),
      ),
    ).then((entries) => {
      if (!cancelled) setRecipes((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
    });
    return () => {
      cancelled = true;
    };
  }, [slugs, recipes]);

  if (!slugs.length) {
    return (
      <div className="mt-12 flex flex-col items-center rounded-[2rem] border border-dashed border-line px-6 py-24 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-paper-2">
          <Bookmark className="size-6 text-ink-3" strokeWidth={1.5} />
        </span>
        <p className="font-display mt-6 text-4xl">Your cookbook is empty</p>
        <p className="mt-3 max-w-sm text-ink-2">Tap the bookmark on any recipe to keep it here. Saved recipes stay on this device.</p>
        <Link href="/recipes" className="press mt-7 rounded-full bg-ink px-5 py-2.5 text-sm text-paper hover:bg-ink-2">
          Find something to cook
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
      {[...slugs].reverse().map((slug) => {
        const recipe = recipes[slug];
        if (recipe === null) return null;
        if (!recipe) {
          return (
            <div key={slug} aria-hidden>
              <div className="skeleton aspect-[4/5] rounded-[1.25rem]" />
              <div className="skeleton mt-4 h-3 w-1/2 rounded-full" />
              <div className="skeleton mt-3 h-6 w-4/5 rounded-lg" />
            </div>
          );
        }
        return <RecipeCard key={slug} recipe={recipe} />;
      })}
    </div>
  );
}
