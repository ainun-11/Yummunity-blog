'use client';

import { ArrowRight } from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/format';
import { packsFor, PRESETS, presetProduct, shoppable, type Preset } from '@/lib/shop';
import type { RecipeLine } from '@/lib/types';
import { AnimatedPrice } from './animated-price';
import { IngredientImage } from './ingredient-image';
import { TierTag } from './tier-tag';

const ease = [0.23, 1, 0.32, 1] as const;

interface HeroBasketProps {
  recipe: { slug: string; title: string; image: string; servings: number };
  lines: RecipeLine[];
}

/** A live, working miniature of the recipe shop, so the idea lands before anyone scrolls. */
export function HeroBasket({ recipe, lines }: HeroBasketProps) {
  const [preset, setPreset] = useState<Preset>('cook');
  const rows = shoppable(lines)
    .filter((l) => !l.ingredient.staple)
    .map((line) => {
      const product = presetProduct(line, preset)!;
      return { line, product, cost: packsFor(line.amount, product.packSize) * product.price };
    });
  const total = rows.reduce((s, r) => s + r.cost, 0);
  const visible = rows.slice(0, 5);

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-line bg-card shadow-float">
      <div className="relative h-40 sm:h-48">
        <Image src={recipe.image} alt={recipe.title} fill priority sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
        <div className="absolute right-5 bottom-4 left-5 text-paper">
          <p className="eyebrow text-paper/70">Shopping for · serves {recipe.servings}</p>
          <p className="font-display mt-1.5 text-[1.9rem] leading-none">{recipe.title}</p>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <LayoutGroup id="hero-presets">
          <div role="radiogroup" aria-label="Basket style" className="grid grid-cols-3 rounded-full bg-paper-2 p-1">
            {PRESETS.map((p) => {
              const active = preset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setPreset(p.id)}
                  className={cn('press relative rounded-full py-2 text-sm transition-colors', active ? 'text-paper' : 'text-ink-2 hover:text-ink')}
                >
                  {active && (
                    <motion.span
                      layoutId="hero-preset"
                      className="absolute inset-0 rounded-full bg-ink"
                      transition={{ type: 'spring', duration: 0.4, bounce: 0.12 }}
                    />
                  )}
                  <span className="relative">{p.label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        <ul className="mt-4 divide-y divide-line">
          {visible.map(({ line, product, cost }) => (
            <li key={line.id} className="flex items-center gap-3 py-2.5">
              <IngredientImage src={line.ingredient.image} name={line.ingredient.name} size={32} className="size-10 rounded-xl" imageClassName="size-7" />
              <div className="min-w-0 flex-1 overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease }}
                  >
                    <p className="truncate text-sm font-medium">{line.ingredient.name}</p>
                    <p className="flex items-center gap-1.5 truncate text-xs text-ink-3">
                      <TierTag tier={product.tier} className="px-1.5 text-[0.55rem]" /> {product.brand}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <AnimatedPrice value={cost} className="font-mono text-sm" />
            </li>
          ))}
        </ul>
        {rows.length > visible.length && (
          <p className="pt-1 text-xs text-ink-3">
            + {rows.length - visible.length} more, staples from your cupboard skipped
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-4">
          <div>
            <p className="eyebrow text-ink-3">Basket</p>
            <AnimatedPrice value={total} className="font-display text-4xl leading-none" />
            <p className="mt-1 text-xs text-ink-3">{formatPrice(total / recipe.servings)} a head, whole packs</p>
          </div>
          <Link
            href={`/recipes/${recipe.slug}#shop`}
            className="press inline-flex h-12 items-center gap-2 rounded-full bg-tomato px-5 text-sm font-medium text-paper transition-colors hover:bg-tomato-deep"
          >
            Shop it <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
