'use client';

import { Check, ChevronDown, Droplets, Info, Plus, ShoppingBag, Sparkles } from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ServingsStepper, useServings } from '@/components/recipe/servings';
import { basket, deriveBasket, toBasketProduct, useBasketState, withoutRecipe, withRecipe, type BasketRecipe } from '@/lib/basket';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/format';
import { useKitchen, kitchen } from '@/lib/kitchen';
import { formatAmount, formatPack, packsFor, PRESETS, presetProduct, TIERS, type Preset } from '@/lib/shop';
import type { Product, RecipeLine, Tier } from '@/lib/types';
import { setPanel } from '@/lib/ui-store';
import { AnimatedPrice } from './animated-price';
import { IngredientImage } from './ingredient-image';
import { TIER_BAR, TierTag } from './tier-tag';
import { VariantPicker } from './variant-picker';

const ease = [0.23, 1, 0.32, 1] as const;

interface RecipeShopProps {
  recipe: { slug: string; title: string; image: string };
  cook: string;
  lines: RecipeLine[];
}

interface Row {
  line: RecipeLine;
  sellable: boolean;
  owned: boolean;
  product: Product | null;
  need: number | null;
  packs: number;
  cost: number;
  used: number | null;
  covered: boolean;
  basketProductId: number | null;
}

export function RecipeShop({ recipe, cook, lines }: RecipeShopProps) {
  const { people, factor } = useServings();
  const { has } = useKitchen();
  const basketState = useBasketState();
  const [preset, setPreset] = useState<Preset>('cook');
  const [choices, setChoices] = useState<Record<number, number>>({});
  const [open, setOpen] = useState<number | null>(null);

  const others = useMemo(() => withoutRecipe(basketState, recipe.slug), [basketState, recipe.slug]);
  const otherSummary = useMemo(() => deriveBasket(others), [others]);
  const inBasket = basketState.recipes.some((r) => r.slug === recipe.slug);

  const { byIngredient, spare } = useMemo(() => {
    const byIngredient = new Map<number, number>();
    const spare = new Map<number, number>();
    for (const item of otherSummary.items) {
      byIngredient.set(item.product.ingredientId, item.product.id);
      spare.set(item.product.id, item.vague ? 0 : item.packs * item.product.packSize - item.need);
    }
    return { byIngredient, spare };
  }, [otherSummary]);

  const rows: Row[] = lines.map((line) => {
    const products = line.ingredient.products;
    const sellable = line.ingredient.purchasable && products.length > 0;
    const basketProductId = byIngredient.get(line.ingredient.id) ?? null;
    const chosenId =
      choices[line.id] ??
      (basketProductId && products.some((p) => p.id === basketProductId) ? basketProductId : presetProduct(line, preset)?.id);
    const product = sellable ? (products.find((p) => p.id === chosenId) ?? null) : null;
    const need = line.amount ? line.amount * factor : null;
    const packs = product ? packsFor(need, product.packSize) : 0;
    const cost = product ? packs * product.price : 0;
    const used = product && need ? Math.min(1, need / (packs * product.packSize)) : null;
    const room = product ? spare.get(product.id) : undefined;
    return {
      line,
      sellable,
      owned: !sellable || has(line.ingredient),
      product,
      need,
      packs,
      cost,
      used,
      covered: room !== undefined && need !== null && room >= need,
      basketProductId,
    };
  });

  const toBuy = rows.filter((r) => !r.owned && r.product);
  const atHome = rows.filter((r) => r.owned || !r.product);
  const standalone = toBuy.reduce((sum, r) => sum + r.cost, 0);
  const usedValue = toBuy.reduce((sum, r) => sum + (r.used === null ? r.product!.price * 0.15 : r.used * r.cost), 0);
  const leftover = Math.max(0, standalone - usedValue);
  const custom = Object.keys(choices).length > 0;

  const entry: BasketRecipe = {
    slug: recipe.slug,
    title: recipe.title,
    image: recipe.image,
    servings: people,
    lines: toBuy.map((r) => ({ ingredientId: r.line.ingredient.id, productId: r.product!.id, need: r.need })),
  };
  const entryProducts = toBuy.map((r) => toBasketProduct(r.product!, r.line.ingredient));
  const after = deriveBasket(withRecipe(others, entry, entryProducts));
  const marginal = Math.max(0, after.total - otherSummary.total);
  const sharedSaving = otherSummary.items.length ? Math.max(0, standalone - marginal) : 0;

  const mix = TIERS.map((tier) => ({
    tier,
    value: toBuy.filter((r) => r.product!.tier === tier).reduce((s, r) => s + r.cost, 0),
  })).filter((m) => m.value > 0);

  const choose = (line: RecipeLine, product: Product) => setChoices((prev) => ({ ...prev, [line.id]: product.id }));
  const applyPreset = (next: Preset) => {
    setPreset(next);
    setChoices({});
  };

  const addToBasket = () => {
    if (!toBuy.length) {
      toast('Nothing to buy', { description: 'You have marked every ingredient as already in your kitchen.' });
      return;
    }
    basket.addRecipe(entry, entryProducts);
    toast(inBasket ? 'Basket updated' : `${recipe.title} is in your basket`, {
      description: `${toBuy.length} ingredients for ${people}, ${formatPrice(marginal)} added.`,
    });
    setPanel('bag');
  };

  /* Mobile: a slim checkout bar while the list is on screen and the summary is not. */
  const sectionRef = useRef<HTMLElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const [sectionVisible, setSectionVisible] = useState(false);
  const [summaryVisible, setSummaryVisible] = useState(false);
  useEffect(() => {
    const a = new IntersectionObserver(([e]) => setSectionVisible(e.isIntersecting), { rootMargin: '-30% 0px -30% 0px' });
    const b = new IntersectionObserver(([e]) => setSummaryVisible(e.isIntersecting));
    if (sectionRef.current) a.observe(sectionRef.current);
    if (summaryRef.current) b.observe(summaryRef.current);
    return () => {
      a.disconnect();
      b.disconnect();
    };
  }, []);

  return (
    <section ref={sectionRef} id="shop" aria-labelledby="shop-heading" className="scroll-mt-20">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow text-tomato">Shop this recipe</p>
          <h2 id="shop-heading" className="font-display mt-3 text-[clamp(2.4rem,4.6vw,3.75rem)] leading-[0.95]">
            Everything for it, in one basket
          </h2>
          <p className="mt-4 text-ink-2">
            We matched every ingredient to real packs. Pick the brand you like on each line, tell us what is already in your
            kitchen, and see exactly how much you will use and what is left over.
          </p>
        </div>
        <ServingsStepper className="self-start lg:self-auto" />
      </div>

      <LayoutGroup id="presets">
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <div role="radiogroup" aria-label="Basket style" className="flex rounded-full border border-line bg-card p-1">
            {PRESETS.map((p) => {
              const active = !custom && preset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  title={p.hint}
                  onClick={() => applyPreset(p.id)}
                  className={cn(
                    'press relative rounded-full px-4 py-2 text-sm transition-colors duration-200',
                    active ? 'text-paper' : 'text-ink-2 hover:text-ink',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="preset-pill"
                      className="absolute inset-0 rounded-full bg-ink"
                      transition={{ type: 'spring', duration: 0.4, bounce: 0.12 }}
                    />
                  )}
                  <span className="relative">{p.label}</span>
                </button>
              );
            })}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={custom ? 'custom' : preset}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease }}
              className="text-sm text-ink-3"
            >
              {custom ? (
                <>
                  Your own mix.{' '}
                  <button type="button" onClick={() => setChoices({})} className="link-underline text-ink-2">
                    Reset
                  </button>
                </>
              ) : preset === 'cook' ? (
                `Exactly what ${cook} used`
              ) : (
                PRESETS.find((p) => p.id === preset)?.hint
              )}
            </motion.p>
          </AnimatePresence>
        </div>
      </LayoutGroup>

      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-10">
        <LayoutGroup id="shop-rows">
          <div className="min-w-0 lg:col-span-8">
            <div className="rounded-[1.75rem] border border-line bg-card px-4 sm:px-6">
              <h3 className="eyebrow flex items-center justify-between border-b border-line py-4 text-ink-3">
                <span>To buy</span>
                <span className="font-mono normal-case tracking-normal">{toBuy.length} items</span>
              </h3>
              <ul>
                <AnimatePresence initial={false}>
                  {toBuy.map((row) => (
                    <ShopRow
                      key={row.line.id}
                      row={row}
                      cook={cook}
                      expanded={open === row.line.id}
                      onToggle={() => setOpen((id) => (id === row.line.id ? null : row.line.id))}
                      onChoose={(p) => choose(row.line, p)}
                    />
                  ))}
                </AnimatePresence>
              </ul>
              {toBuy.length === 0 && (
                <p className="py-10 text-center text-sm text-ink-3">You have everything already. Time to cook.</p>
              )}
            </div>

            <div className="mt-4 rounded-[1.75rem] bg-paper-2/70 px-4 sm:px-6">
              <h3 className="eyebrow flex items-center justify-between py-4 text-ink-3">
                <span>Already in your kitchen</span>
                <span className="font-mono normal-case tracking-normal">{atHome.length} items</span>
              </h3>
              <ul className="pb-2">
                <AnimatePresence initial={false}>
                  {atHome.map((row) => (
                    <HomeRow key={row.line.id} row={row} />
                  ))}
                </AnimatePresence>
              </ul>
              <p className="flex items-start gap-2 border-t border-line/70 py-4 text-[0.8rem] text-ink-3">
                <Info className="mt-0.5 size-3.5 shrink-0" />
                Staples like salt, oil and flour start here. We remember what you tell us for every recipe you open.
              </p>
            </div>
          </div>
        </LayoutGroup>

        <div ref={summaryRef} className="min-w-0 lg:col-span-4">
          <div className="rounded-[1.75rem] bg-ink p-6 text-paper shadow-float sm:p-7 lg:sticky lg:top-24">
            <p className="eyebrow text-paper/50">
              Basket for {people} {people === 1 ? 'person' : 'people'}
            </p>
            <AnimatedPrice value={standalone} className="font-display mt-3 block text-[3.75rem] leading-none" />

            <AnimatePresence initial={false}>
              {sharedSaving > 0.01 && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease }}
                  className="overflow-hidden"
                >
                  <span className="mt-4 flex items-start gap-2 rounded-xl bg-herb/25 px-3 py-2.5 text-sm text-[#cfe3d3]">
                    <Sparkles className="mt-0.5 size-4 shrink-0" />
                    <span>
                      Only <strong className="font-medium text-paper">{formatPrice(marginal)}</strong> extra: your basket already
                      covers {formatPrice(sharedSaving)} of it.
                    </span>
                  </span>
                </motion.p>
              )}
            </AnimatePresence>

            {mix.length > 0 && (
              <div className="mt-6">
                <div className="flex h-2 overflow-hidden rounded-full bg-paper/10">
                  {mix.map((m) => (
                    <motion.span
                      key={m.tier}
                      layout
                      transition={{ duration: 0.45, ease }}
                      className={cn('h-full', TIER_BAR[m.tier as Tier])}
                      style={{ width: `${(m.value / standalone) * 100}%` }}
                    />
                  ))}
                </div>
                <p className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[0.72rem] text-paper/60">
                  {mix.map((m) => (
                    <span key={m.tier} className="inline-flex items-center gap-1.5">
                      <span className={cn('size-1.5 rounded-full', TIER_BAR[m.tier as Tier])} />
                      {PRESET_TIER_NAME[m.tier as Tier]} {formatPrice(m.value)}
                    </span>
                  ))}
                </p>
              </div>
            )}

            <dl className="mt-6 space-y-3 border-t border-paper/15 pt-5 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-paper/60">Cost per serving, as cooked</dt>
                <dd className="font-mono tabular-nums">
                  <AnimatedPrice value={people ? usedValue / people : 0} />
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-paper/60">Left in your kitchen after</dt>
                <dd className="font-mono tabular-nums">
                  <AnimatedPrice value={leftover} />
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-paper/60">Packs</dt>
                <dd className="font-mono tabular-nums">{toBuy.reduce((s, r) => s + r.packs, 0)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={addToBasket}
              className="press mt-7 flex h-13 w-full items-center justify-center gap-2 rounded-full bg-tomato px-5 font-medium text-paper transition-colors hover:bg-tomato-deep"
            >
              <ShoppingBag className="size-[1.1rem]" />
              {inBasket ? 'Update basket' : 'Add to basket'}
              <span className="font-mono text-sm text-paper/75 tabular-nums">· {formatPrice(marginal)}</span>
            </button>
            {inBasket && (
              <div className="mt-3 flex items-center justify-between text-sm">
                <Link href="/basket" className="link-underline text-paper/75 hover:text-paper">
                  Review basket
                </Link>
                <button type="button" onClick={() => basket.removeRecipe(recipe.slug)} className="text-paper/50 hover:text-paper">
                  Remove recipe
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {sectionVisible && !summaryVisible && (
          <motion.div
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            exit={{ y: '110%' }}
            transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
            className="no-print fixed inset-x-3 bottom-3 z-40 flex items-center gap-3 rounded-full bg-ink p-2 pl-5 text-paper shadow-float lg:hidden"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[0.7rem] text-paper/55">
                {toBuy.length} items for {people}
              </span>
              <AnimatedPrice value={standalone} className="font-display text-2xl leading-none" />
            </span>
            <button
              type="button"
              onClick={addToBasket}
              className="press flex h-11 items-center gap-2 rounded-full bg-tomato px-5 text-sm font-medium transition-colors hover:bg-tomato-deep"
            >
              <ShoppingBag className="size-4" /> {inBasket ? 'Update' : 'Add to basket'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

const PRESET_TIER_NAME: Record<Tier, string> = {
  BUDGET: 'Value',
  STANDARD: 'Everyday',
  PREMIUM: 'Premium',
  SPECIALIST: 'Specialist',
};

const rowMotion = {
  layout: 'position' as const,
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.25, ease },
};

function ShopRow({
  row,
  cook,
  expanded,
  onToggle,
  onChoose,
}: {
  row: Row;
  cook: string;
  expanded: boolean;
  onToggle: () => void;
  onChoose: (product: Product) => void;
}) {
  const { line, product, need, packs, cost, used, covered } = row;
  if (!product) return null;
  const unit = line.ingredient.unit;
  const panelId = `variants-${line.id}`;

  return (
    <motion.li layoutId={`row-${line.id}`} {...rowMotion} className="border-b border-line last:border-b-0">
      <div className="flex items-center gap-3 py-4 sm:gap-4">
        <IngredientImage
          src={line.ingredient.image}
          name={line.ingredient.name}
          size={48}
          className="size-12 rounded-2xl sm:size-14"
          imageClassName="size-11"
        />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-medium">{line.ingredient.name}</span>
            <span className="font-mono text-xs text-ink-3">
              {need ? `need ${formatAmount(need, unit)}` : line.measure || 'a little'}
            </span>
          </p>
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-controls={panelId}
            className="group mt-1 flex max-w-full items-center gap-2 text-left text-sm text-ink-2 hover:text-ink"
          >
            <TierTag tier={product.tier} />
            <span className="truncate">
              {product.brand} · {formatPack(product.packSize, unit)}
            </span>
            <span className="hidden shrink-0 text-ink-3 sm:inline">· {line.ingredient.products.length} options</span>
            <ChevronDown className={cn('size-4 shrink-0 text-ink-3 transition-transform duration-300', expanded && 'rotate-180')} />
          </button>
        </div>
        <div className="shrink-0 text-right">
          {covered ? (
            <>
              <p className="font-mono text-sm text-herb tabular-nums">In basket</p>
              <p className="text-[0.72rem] text-ink-3">already covered</p>
            </>
          ) : (
            <>
              <p className="font-mono text-[0.95rem] tabular-nums">{formatPrice(cost)}</p>
              <p className="text-[0.72rem] text-ink-3">
                {packs > 1 ? `${packs} packs` : '1 pack'}
                {used !== null && <span className="hidden sm:inline"> · {Math.round(used * 100)}% used</span>}
              </p>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={() => kitchen.set(line.ingredient.slug, true)}
          aria-label={`I already have ${line.ingredient.name}`}
          title="I already have this"
          className="press grid size-9 shrink-0 place-items-center rounded-full border border-line text-ink-3 transition-colors hover:border-herb hover:bg-herb-soft hover:text-herb"
        >
          <Check className="size-4" />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease }}
            className="overflow-hidden"
          >
            <div className="pb-5">
              <VariantPicker
                products={line.ingredient.products}
                unit={unit}
                selectedId={product.id}
                onSelect={onChoose}
                label={`${line.ingredient.name} options`}
                need={need}
                cookProductId={line.cookProductId}
                cookName={cook}
                basketProductId={row.basketProductId}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

function HomeRow({ row }: { row: Row }) {
  const { line, sellable } = row;
  return (
    <motion.li layoutId={`row-${line.id}`} {...rowMotion} className="flex items-center gap-3 py-2.5 sm:gap-4">
      <IngredientImage
        src={line.ingredient.image}
        name={line.ingredient.name}
        size={32}
        className="size-10 rounded-xl bg-paper"
        imageClassName="size-7 opacity-80"
      />
      <p className="min-w-0 flex-1 text-sm">
        <span className="text-ink-2">{line.ingredient.name}</span>
        <span className="ml-2 font-mono text-xs text-ink-3">{line.measure}</span>
      </p>
      {sellable ? (
        <button
          type="button"
          onClick={() => kitchen.set(line.ingredient.slug, false)}
          className="press inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-card px-3 py-1.5 text-xs text-ink-2 transition-colors hover:border-ink/30 hover:text-ink"
        >
          <Plus className="size-3.5" /> Buy it
        </button>
      ) : (
        <span className="inline-flex shrink-0 items-center gap-1 text-xs text-ink-3">
          <Droplets className="size-3.5" /> {/ice/i.test(line.ingredient.name) ? 'From the freezer' : 'From the tap'}
        </span>
      )}
    </motion.li>
  );
}
