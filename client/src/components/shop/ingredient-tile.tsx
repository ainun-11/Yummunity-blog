'use client';

import { ArrowUpRight, Check, Plus, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Overlay } from '@/components/ui/overlay';
import { clientApi } from '@/lib/api';
import { basket, toBasketProduct, useBasket } from '@/lib/basket';
import { formatPrice } from '@/lib/format';
import { formatPack, sortProducts, unitPrice } from '@/lib/shop';
import type { CatalogueIngredient, IngredientDetail, Product } from '@/lib/types';
import { IngredientImage } from './ingredient-image';
import { TierTag } from './tier-tag';

export function IngredientTile({ ingredient }: { ingredient: CatalogueIngredient }) {
  const [open, setOpen] = useState(false);
  const { items } = useBasket();
  const inBasket = items.filter((i) => i.product.ingredientId === ingredient.id).reduce((s, i) => s + i.packs, 0);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group flex h-full w-full flex-col rounded-[1.5rem] border border-line bg-card p-3 text-left transition-[border-color,box-shadow] duration-300 hover:border-ink/15 hover:shadow-lift"
      >
        <div className="relative">
          <IngredientImage
            src={ingredient.image}
            name={ingredient.name}
            size={160}
            className="aspect-square w-full rounded-[1.1rem]"
            imageClassName="w-3/5 transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.06] group-hover:-rotate-2"
          />
          {inBasket > 0 && (
            <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-herb px-2 py-1 font-mono text-[0.65rem] text-paper">
              <Check className="size-3" /> {inBasket}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col px-1.5 pt-3 pb-1">
          <p className="eyebrow text-ink-3">{ingredient.aisle}</p>
          <p className="font-display mt-1.5 text-[1.35rem] leading-[1.05]">{ingredient.name}</p>
          <p className="mt-auto flex items-baseline justify-between gap-2 pt-3 text-sm">
            <span className="text-ink-3">
              {ingredient.productCount} {ingredient.productCount === 1 ? 'option' : 'options'}
            </span>
            {ingredient.fromPrice !== null && (
              <span>
                <span className="text-ink-3">from </span>
                <span className="font-mono tabular-nums">{formatPrice(ingredient.fromPrice)}</span>
              </span>
            )}
          </p>
        </div>
      </button>
      <IngredientDialog slug={open ? ingredient.slug : null} name={ingredient.name} onClose={() => setOpen(false)} />
    </>
  );
}

function IngredientDialog({ slug, name, onClose }: { slug: string | null; name: string; onClose: () => void }) {
  const [detail, setDetail] = useState<IngredientDetail | null>(null);
  const { items } = useBasket();

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    clientApi
      .ingredient(slug, controller.signal)
      .then(setDetail)
      .catch(() => undefined);
    return () => controller.abort();
  }, [slug]);

  const ready = detail !== null && detail.slug === slug;
  const packsOf = (product: Product) => items.find((i) => i.product.id === product.id)?.packs ?? 0;

  const add = (product: Product) => {
    if (!detail) return;
    basket.addProduct(toBasketProduct(product, detail));
    toast(`${product.name} added`, { description: `${product.brand} · ${formatPack(product.packSize, detail.unit)}` });
  };

  return (
    <Overlay
      open={slug !== null}
      onClose={onClose}
      variant="dialog"
      label={name}
      className="top-[6vh] left-1/2 max-h-[88vh] w-[min(46rem,calc(100vw-2rem))] -translate-x-1/2 overflow-y-auto rounded-[1.75rem] bg-card p-6 shadow-float sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          {ready && (
            <IngredientImage src={detail.image} name={detail.name} size={56} className="size-16 rounded-2xl" imageClassName="size-12" />
          )}
          <div>
            <p className="eyebrow text-ink-3">{ready ? detail.aisle : 'Loading'}</p>
            <h2 className="font-display mt-1.5 text-4xl leading-none">{name}</h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="press grid size-9 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-paper-2"
        >
          <X className="size-[1.1rem]" />
        </button>
      </div>

      {ready ? (
        <>
          <ul className="mt-7 divide-y divide-line rounded-2xl border border-line">
            {sortProducts(detail.products).map((product) => {
              const packs = packsOf(product);
              return (
                <li key={product.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
                  <div className="min-w-0 flex-1 basis-56">
                    <div className="flex items-center gap-2">
                      <TierTag tier={product.tier} />
                      <span className="text-[0.8rem] text-ink-3">{product.brand}</span>
                      {product.badges
                        .filter((b) => b !== 'Best value' && b !== 'Organic')
                        .map((badge) => (
                          <span key={badge} className="text-[0.72rem] font-medium text-tomato">
                            {badge}
                          </span>
                        ))}
                    </div>
                    <p className="mt-1 font-medium">{product.name}</p>
                    <p className="mt-0.5 text-[0.8rem] text-ink-3">
                      {formatPack(product.packSize, detail.unit)} · {unitPrice(product, detail.unit)} · ★ {product.rating.toFixed(1)} (
                      {product.reviewCount})
                    </p>
                    <p className="mt-1.5 text-[0.85rem] text-ink-2">{product.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-right font-mono tabular-nums">
                      {product.compareAt && (
                        <span className="mr-1.5 text-xs text-ink-3 line-through">{formatPrice(product.compareAt)}</span>
                      )}
                      {formatPrice(product.price)}
                    </p>
                    <button
                      type="button"
                      onClick={() => add(product)}
                      className="press inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-sm text-paper transition-colors hover:bg-ink-2"
                    >
                      <Plus className="size-3.5" /> {packs ? `Add · ${packs} in basket` : 'Add'}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {detail.recipes.length > 0 && (
            <div className="mt-8">
              <p className="eyebrow text-ink-3">Used in {detail.recipeCount} recipes</p>
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {detail.recipes.map((recipe) => (
                  <li key={recipe.slug}>
                    <Link href={`/recipes/${recipe.slug}#shop`} onClick={onClose} className="group block">
                      <span className="img-zoom relative block aspect-[4/3] overflow-hidden rounded-xl bg-paper-2">
                        <Image src={recipe.image} alt="" fill sizes="200px" className="object-cover" />
                      </span>
                      <span className="mt-2 flex items-start justify-between gap-2 text-sm leading-snug">
                        <span className="group-hover:text-tomato">{recipe.title}</span>
                        <ArrowUpRight className="size-3.5 shrink-0 text-ink-3" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <div className="mt-7 space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-24 rounded-2xl" />
          ))}
        </div>
      )}
    </Overlay>
  );
}
