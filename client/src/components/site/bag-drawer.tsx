'use client';

import { ArrowRight, ShoppingBag, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatedPrice } from '@/components/shop/animated-price';
import { IngredientImage } from '@/components/shop/ingredient-image';
import { Overlay } from '@/components/ui/overlay';
import { basket, useBasket } from '@/lib/basket';
import { formatPrice } from '@/lib/format';
import { FREE_DELIVERY, formatPack } from '@/lib/shop';
import { setPanel, usePanel } from '@/lib/ui-store';

const ease = [0.23, 1, 0.32, 1] as const;

export function BagDrawer() {
  const open = usePanel() === 'bag';
  const { state, items, total, count, saved } = useBasket();
  const remaining = Math.max(0, FREE_DELIVERY - total);
  const close = () => setPanel(null);

  return (
    <Overlay
      open={open}
      onClose={close}
      variant="drawer"
      label="Your basket"
      className="inset-y-0 right-0 flex w-full max-w-md flex-col bg-card shadow-float"
    >
      <div className="flex items-center justify-between border-b border-line px-6 py-5">
        <h2 className="font-display text-3xl">
          Your basket <span className="font-mono text-sm text-ink-3">({count})</span>
        </h2>
        <button
          type="button"
          onClick={close}
          aria-label="Close basket"
          className="press grid size-9 place-items-center rounded-full text-ink-2 hover:bg-paper-2"
        >
          <X className="size-[1.1rem]" />
        </button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-10 text-center">
          <div className="grid size-16 place-items-center rounded-full bg-paper-2">
            <ShoppingBag className="size-6 text-ink-3" strokeWidth={1.5} />
          </div>
          <p className="font-display mt-5 text-2xl">Nothing in here yet</p>
          <p className="mt-2 text-sm text-ink-2">
            Open any recipe and tap <span className="text-ink">Get everything</span>. We will pack the shopping for you.
          </p>
          <Link href="/recipes" onClick={close} className="press mt-6 rounded-full bg-ink px-5 py-2.5 text-sm text-paper hover:bg-ink-2">
            Find a recipe
          </Link>
          <Link href="/pantry" onClick={close} className="mt-3 text-sm text-ink-3 hover:text-ink">
            or browse the pantry
          </Link>
        </div>
      ) : (
        <>
          <div className="border-b border-line px-6 py-4">
            <p className="text-sm text-ink-2">
              {remaining > 0 ? (
                <>
                  <span className="font-medium text-ink">{formatPrice(remaining)}</span> away from free delivery
                </>
              ) : (
                'Free delivery unlocked'
              )}
            </p>
            <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-paper-2">
              <motion.div
                className="h-full rounded-full bg-herb"
                initial={false}
                animate={{ width: `${Math.min(100, (total / FREE_DELIVERY) * 100)}%` }}
                transition={{ duration: 0.5, ease }}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6">
            {state.recipes.length > 0 && (
              <div className="border-b border-line py-5">
                <p className="eyebrow text-ink-3">Cooking</p>
                <ul className="mt-3 space-y-2.5">
                  <AnimatePresence initial={false}>
                    {state.recipes.map((recipe) => (
                      <motion.li
                        key={recipe.slug}
                        layout
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease }}
                        className="flex items-center gap-3 overflow-hidden"
                      >
                        <Image src={recipe.image} alt="" width={44} height={44} className="size-11 rounded-xl object-cover" />
                        <Link href={`/recipes/${recipe.slug}#shop`} onClick={close} className="min-w-0 flex-1">
                          <span className="block truncate font-medium">{recipe.title}</span>
                          <span className="block text-xs text-ink-3">
                            Serves {recipe.servings} · {recipe.lines.length} items
                          </span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => basket.removeRecipe(recipe.slug)}
                          aria-label={`Remove ${recipe.title}`}
                          className="press grid size-8 place-items-center rounded-full text-ink-3 hover:bg-paper-2 hover:text-ink"
                        >
                          <X className="size-4" />
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </div>
            )}

            <ul className="py-2">
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <motion.li
                    key={item.product.id}
                    layout
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25, ease }}
                    className="overflow-hidden"
                  >
                    <div className="flex items-center gap-3 py-2.5">
                      <IngredientImage
                        src={item.product.image}
                        name={item.product.ingredientName}
                        size={32}
                        className="size-10 rounded-xl"
                        imageClassName="size-7"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{item.product.name}</p>
                        <p className="truncate text-xs text-ink-3">
                          {item.product.brand} · {formatPack(item.product.packSize, item.product.unit)}
                        </p>
                      </div>
                      <p className="shrink-0 text-right font-mono text-sm tabular-nums">
                        {item.packs > 1 && <span className="text-ink-3">{item.packs}× </span>}
                        {formatPrice(item.total)}
                      </p>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>

          <div className="border-t border-line px-6 py-5">
            {saved > 0.01 && (
              <p className="mb-3 flex items-center gap-2 text-sm text-herb">
                <Sparkles className="size-4" /> Sharing packs between recipes saved {formatPrice(saved)}
              </p>
            )}
            <div className="flex items-baseline justify-between">
              <span className="text-ink-2">Subtotal</span>
              <AnimatedPrice value={total} className="font-display text-3xl" />
            </div>
            <Link
              href="/basket"
              onClick={close}
              className="press mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-tomato font-medium text-paper transition-colors hover:bg-tomato-deep"
            >
              Review and check out <ArrowRight className="size-4" />
            </Link>
            <button
              type="button"
              onClick={() => basket.clear()}
              className="mt-2 h-10 w-full rounded-full text-sm text-ink-3 transition-colors hover:text-ink"
            >
              Empty basket
            </button>
          </div>
        </>
      )}
    </Overlay>
  );
}
