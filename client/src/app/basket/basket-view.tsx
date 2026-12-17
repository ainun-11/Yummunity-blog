'use client';

import { ArrowRight, Leaf, Minus, Plus, Repeat2, ShoppingBag, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AnimatedPrice } from '@/components/shop/animated-price';
import { IngredientImage } from '@/components/shop/ingredient-image';
import { TierTag } from '@/components/shop/tier-tag';
import { VariantPicker } from '@/components/shop/variant-picker';
import { Overlay } from '@/components/ui/overlay';
import { clientApi } from '@/lib/api';
import {
  basket,
  deriveBasket,
  toBasketProduct,
  useBasket,
  withRecipe,
  type BasketItem,
  type BasketProduct,
  type BasketRecipe,
  type BasketState,
} from '@/lib/basket';
import { formatMinutes, formatPrice } from '@/lib/format';
import { DELIVERY_FEE, FREE_DELIVERY, formatAmount, formatPack } from '@/lib/shop';
import type { IngredientDetail, Pairing } from '@/lib/types';

const ease = [0.23, 1, 0.32, 1] as const;

export function BasketView() {
  const { state, items, total, count, saved, leftover } = useBasket();
  const [swapping, setSwapping] = useState<BasketItem | null>(null);

  const aisles = useMemo(() => {
    const groups = new Map<string, BasketItem[]>();
    for (const item of items) {
      const list = groups.get(item.product.aisle) ?? [];
      list.push(item);
      groups.set(item.product.aisle, list);
    }
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [items]);

  const delivery = total >= FREE_DELIVERY || total === 0 ? 0 : DELIVERY_FEE;

  return (
    <>
      <header className="flex flex-col gap-6 border-b border-line pb-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-tomato">Your basket</p>
          <h1 className="font-display mt-5 text-[clamp(3rem,7vw,6rem)] leading-[0.92]">
            {state.recipes.length > 1 ? (
              <>
                {state.recipes.length} recipes, <em>one shop</em>
              </>
            ) : (
              <>
                Ready when <em>you are</em>
              </>
            )}
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ink-2">
            Packs are shared between recipes, so you never buy the same thing twice. Swap any brand, change any quantity.
          </p>
        </div>
        {items.length > 0 && (
          <p className="font-mono text-sm text-ink-3">
            {count} packs · {items.length} products
          </p>
        )}
      </header>

      {items.length === 0 ? (
        <EmptyBasket />
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-8">
            {state.recipes.length > 0 && (
              <ul className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
                <AnimatePresence initial={false}>
                  {state.recipes.map((recipe) => (
                    <motion.li
                      key={recipe.slug}
                      layout
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.25, ease }}
                      className="flex w-72 shrink-0 items-center gap-3 rounded-2xl border border-line bg-card p-2 pr-3"
                    >
                      <Image src={recipe.image} alt="" width={56} height={56} className="size-14 rounded-xl object-cover" />
                      <Link href={`/recipes/${recipe.slug}#shop`} className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{recipe.title}</span>
                        <span className="block text-xs text-ink-3">
                          Serves {recipe.servings} · edit
                        </span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => basket.removeRecipe(recipe.slug)}
                        aria-label={`Remove ${recipe.title} from basket`}
                        className="press grid size-8 shrink-0 place-items-center rounded-full text-ink-3 hover:bg-paper-2 hover:text-ink"
                      >
                        <X className="size-4" />
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}

            <div className="mt-8 space-y-8">
              {aisles.map(([aisle, list]) => (
                <section key={aisle} aria-label={aisle}>
                  <h2 className="eyebrow flex items-center justify-between border-b border-line pb-3 text-ink-3">
                    <span>{aisle}</span>
                    <span className="font-mono normal-case tracking-normal">{list.length}</span>
                  </h2>
                  <ul>
                    <AnimatePresence initial={false}>
                      {list.map((item) => (
                        <ItemRow key={item.product.id} item={item} onSwap={() => setSwapping(item)} />
                      ))}
                    </AnimatePresence>
                  </ul>
                </section>
              ))}
            </div>

            <Pairings state={state} total={total} />
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-[1.75rem] border border-line bg-card p-6 sm:p-7 lg:sticky lg:top-24">
              <p className="eyebrow text-ink-3">Order summary</p>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-2">Groceries</dt>
                  <dd className="font-mono tabular-nums">
                    <AnimatedPrice value={total} />
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-2">Delivery</dt>
                  <dd className="font-mono tabular-nums">{delivery ? formatPrice(delivery) : 'Free'}</dd>
                </div>
              </dl>
              <div className="mt-4 h-1 overflow-hidden rounded-full bg-paper-2">
                <motion.div
                  className="h-full rounded-full bg-herb"
                  initial={false}
                  animate={{ width: `${Math.min(100, (total / FREE_DELIVERY) * 100)}%` }}
                  transition={{ duration: 0.5, ease }}
                />
              </div>
              <p className="mt-2 text-xs text-ink-3">
                {delivery ? `${formatPrice(FREE_DELIVERY - total)} more for free delivery` : 'Free delivery unlocked'}
              </p>

              <div className="mt-6 flex items-baseline justify-between border-t border-line pt-5">
                <span className="text-ink-2">Total</span>
                <AnimatedPrice value={total + delivery} className="font-display text-[2.75rem] leading-none" />
              </div>

              {(saved > 0.01 || leftover > 0.5) && (
                <ul className="mt-5 space-y-2 rounded-2xl bg-paper-2/70 p-4 text-sm">
                  {saved > 0.01 && (
                    <li className="flex items-start gap-2 text-herb">
                      <Sparkles className="mt-0.5 size-4 shrink-0" />
                      <span>
                        Shared packs saved you <strong className="font-medium">{formatPrice(saved)}</strong> against buying for
                        each recipe separately.
                      </span>
                    </li>
                  )}
                  {leftover > 0.5 && (
                    <li className="flex items-start gap-2 text-ink-2">
                      <Leaf className="mt-0.5 size-4 shrink-0 text-ink-3" />
                      <span>
                        About {formatPrice(leftover)} of opened packs will be left over. See below for a dinner that uses them.
                      </span>
                    </li>
                  )}
                </ul>
              )}

              <button
                type="button"
                onClick={() =>
                  toast('This shop is a demo', { description: 'Nothing is charged or delivered. Your basket stays on this device.' })
                }
                className="press mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-full bg-tomato font-medium text-paper transition-colors hover:bg-tomato-deep"
              >
                Checkout <ArrowRight className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => basket.clear()}
                className="mt-2 h-10 w-full rounded-full text-sm text-ink-3 transition-colors hover:text-ink"
              >
                Empty basket
              </button>
            </div>
          </aside>
        </div>
      )}

      <SwapDialog item={swapping} onClose={() => setSwapping(null)} />
    </>
  );
}

function ItemRow({ item, onSwap }: { item: BasketItem; onSwap: () => void }) {
  const { product, packs } = item;
  const rawSpare = item.used !== null ? packs * product.packSize - item.need : null;
  const spare = rawSpare !== null && product.unit === 'EACH' ? Math.floor(rawSpare + 1e-9) : rawSpare;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.28, ease }}
      className="overflow-hidden border-b border-line last:border-b-0"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 sm:flex-nowrap">
        <IngredientImage
          src={product.image}
          name={product.ingredientName}
          size={48}
          className="size-16 rounded-2xl"
          imageClassName="size-12"
        />
        <div className="min-w-0 flex-1 basis-48">
          <div className="flex items-center gap-2">
            <TierTag tier={product.tier} />
            <span className="truncate text-[0.8rem] text-ink-3">{product.brand}</span>
          </div>
          <p className="mt-1 font-medium leading-snug">{product.name}</p>
          <p className="mt-0.5 text-[0.8rem] text-ink-3">
            {formatPack(product.packSize, product.unit)}
            {item.recipes.length > 0 ? (
              <> · for {item.recipes.map((r) => r.title).join(', ')}</>
            ) : (
              <> · added from the pantry</>
            )}
          </p>
          {item.used !== null && (
            <p className="mt-2 flex items-center gap-2 text-[0.72rem] text-ink-3">
              <span className="h-1 w-20 overflow-hidden rounded-full bg-paper-3">
                <span className="block h-full rounded-full bg-herb" style={{ width: `${Math.round(item.used * 100)}%` }} />
              </span>
              {Math.round(item.used * 100)}% used
              {spare !== null && spare > 0 && ` · ${formatAmount(spare, product.unit)} spare`}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSwap}
            className="press inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-ink-2 transition-colors hover:border-ink/30 hover:text-ink"
          >
            <Repeat2 className="size-3.5" /> Swap
          </button>
          <div className="inline-flex items-center rounded-full border border-line">
            <button
              type="button"
              aria-label={`One less ${product.name}`}
              onClick={() => (packs <= 1 ? basket.removeProduct(product.id) : basket.setPacks(product.id, packs - 1))}
              className="press grid size-8 place-items-center rounded-full text-ink-2 hover:bg-paper-2"
            >
              <Minus className="size-3.5" />
            </button>
            <span className="w-6 text-center font-mono text-xs tabular-nums">{packs}</span>
            <button
              type="button"
              aria-label={`One more ${product.name}`}
              onClick={() => basket.setPacks(product.id, packs + 1)}
              className="press grid size-8 place-items-center rounded-full text-ink-2 hover:bg-paper-2"
            >
              <Plus className="size-3.5" />
            </button>
          </div>
          <p className="w-20 text-right font-mono tabular-nums">{formatPrice(item.total)}</p>
          <button
            type="button"
            onClick={() => basket.removeProduct(product.id)}
            aria-label={`Remove ${product.name}`}
            className="press grid size-8 place-items-center rounded-full text-ink-3 hover:bg-paper-2 hover:text-ink"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </motion.li>
  );
}

function SwapDialog({ item, onClose }: { item: BasketItem | null; onClose: () => void }) {
  const [detail, setDetail] = useState<IngredientDetail | null>(null);
  const slug = item?.product.ingredientSlug;

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    clientApi
      .ingredient(slug, controller.signal)
      .then(setDetail)
      .catch(() => undefined);
    return () => controller.abort();
  }, [slug]);

  const ready = detail && detail.slug === slug;

  return (
    <Overlay
      open={item !== null}
      onClose={onClose}
      variant="dialog"
      label={item ? `Swap ${item.product.ingredientName}` : 'Swap'}
      className="top-[8vh] left-1/2 max-h-[84vh] w-[min(44rem,calc(100vw-2rem))] -translate-x-1/2 overflow-y-auto rounded-[1.75rem] bg-card p-6 shadow-float sm:p-8"
    >
      {item && (
        <>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow text-ink-3">Swap</p>
              <h2 className="font-display mt-2 text-4xl leading-none">{item.product.ingredientName}</h2>
              <p className="mt-3 text-sm text-ink-2">
                The new choice replaces it for every recipe in your basket.
              </p>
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
          <div className="mt-6">
            {ready ? (
              <VariantPicker
                products={detail.products}
                unit={detail.unit}
                selectedId={item.product.id}
                need={item.need > 0 && !item.vague ? item.need : undefined}
                label={`${detail.name} options`}
                onSelect={(product) => {
                  basket.swap(item.product.id, toBasketProduct(product, detail));
                  toast(`Swapped to ${product.brand}`, { description: product.name });
                  onClose();
                }}
              />
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="skeleton h-36 rounded-2xl" />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </Overlay>
  );
}

function Pairings({ state, total }: { state: BasketState; total: number }) {
  const [pairings, setPairings] = useState<Pairing[]>([]);
  const items = useMemo(() => deriveBasket(state).items, [state]);
  const ingredientIds = useMemo(
    () => [...new Set(items.map((i) => i.product.ingredientId))].sort((a, b) => a - b),
    [items],
  );
  const slugs = state.recipes.map((r) => r.slug);
  const key = `${ingredientIds.join(',')}|${slugs.join(',')}`;

  useEffect(() => {
    const [ids, exclude] = key.split('|');
    if (!ids) return;
    const controller = new AbortController();
    clientApi
      .pairings(ids.split(',').map(Number), exclude ? exclude.split(',') : [], controller.signal)
      .then(setPairings)
      .catch(() => undefined);
    return () => controller.abort();
  }, [key]);

  const priced = useMemo(() => {
    const byIngredient = new Map<number, BasketProduct>();
    items.forEach((i) => byIngredient.set(i.product.ingredientId, i.product));

    return pairings
      .map((pairing) => {
        const products: BasketProduct[] = [];
        const lines = pairing.lines.map((line) => {
          const product = byIngredient.get(line.ingredient.id) ?? toBasketProduct(line.product, line.ingredient);
          products.push(product);
          return { ingredientId: line.ingredient.id, productId: product.id, need: line.amount };
        });
        const entry: BasketRecipe = {
          slug: pairing.slug,
          title: pairing.title,
          image: pairing.image,
          servings: pairing.servings,
          lines,
        };
        const extra = Math.max(0, deriveBasket(withRecipe(state, entry, products)).total - total);
        const alone = deriveBasket(withRecipe({ products: {}, recipes: [], extras: {} }, entry, products)).total;
        const reused = pairing.lines.filter((l) => byIngredient.has(l.ingredient.id)).map((l) => l.ingredient.name.toLowerCase());
        return { pairing, entry, products, extra, alone, reused };
      })
      .filter((p) => p.reused.length > 0 && p.alone - p.extra > 0.5)
      .sort((a, b) => (b.alone - b.extra) / b.alone - (a.alone - a.extra) / a.alone)
      .slice(0, 4);
  }, [pairings, items, state, total]);

  if (!priced.length) return null;

  return (
    <section aria-labelledby="pairings-heading" className="mt-16 rounded-[1.75rem] bg-paper-2/70 p-6 sm:p-8">
      <p className="eyebrow text-herb">Use what you are buying</p>
      <h2 id="pairings-heading" className="font-display mt-3 text-[clamp(2rem,3.6vw,2.75rem)] leading-[0.98]">
        One more meal, from what you are already buying
      </h2>
      <p className="mt-3 max-w-xl text-ink-2">
        These recipes reuse the opened packs in your basket. The price is only what you would add, next to what the same
        shop would cost on its own.
      </p>
      <ul className="mt-7 grid gap-3 sm:grid-cols-2">
        {priced.map(({ pairing, entry, products, extra, alone, reused }) => (
          <li key={pairing.slug} className="flex gap-4 rounded-2xl border border-line bg-card p-3">
            <Link href={`/recipes/${pairing.slug}`} className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-paper-2">
              <Image src={pairing.image} alt="" fill sizes="96px" className="object-cover" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <Link href={`/recipes/${pairing.slug}`} className="font-display text-[1.3rem] leading-[1.05] hover:text-tomato">
                {pairing.title}
              </Link>
              <p className="mt-1 line-clamp-2 text-xs text-ink-3">
                Uses your {reused.slice(0, 3).join(', ')}
                {reused.length > 3 && ` and ${reused.length - 3} more`} · {formatMinutes(pairing.totalMinutes)}
              </p>
              <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                <p className="text-sm leading-tight">
                  <span className="font-mono font-medium tabular-nums">+{formatPrice(extra)}</span>
                  <span className="ml-1.5 font-mono text-xs text-ink-3 line-through">{formatPrice(alone)}</span>
                  <span className="block text-xs text-herb">
                    saves {formatPrice(alone - extra)} · serves {pairing.servings}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    basket.addRecipe(entry, products);
                    toast(`${pairing.title} added`, { description: `${formatPrice(extra)} more, sharing packs you already have.` });
                  }}
                  className="press inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs text-paper transition-colors hover:bg-ink-2"
                >
                  <Plus className="size-3.5" /> Add
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function EmptyBasket() {
  return (
    <div className="flex flex-col items-center py-24 text-center">
      <div className="grid size-20 place-items-center rounded-full bg-paper-2">
        <ShoppingBag className="size-7 text-ink-3" strokeWidth={1.5} />
      </div>
      <p className="font-display mt-6 text-4xl">Your basket is empty</p>
      <p className="mt-3 max-w-md text-ink-2">
        Start from a recipe. We work out the packs, you choose the brands, and everything lands here in one list.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/recipes" className="press rounded-full bg-ink px-6 py-3 text-sm text-paper hover:bg-ink-2">
          Find a recipe
        </Link>
        <Link href="/pantry" className="press rounded-full border border-line px-6 py-3 text-sm text-ink-2 hover:border-ink/30 hover:text-ink">
          Browse the pantry
        </Link>
      </div>
    </div>
  );
}
