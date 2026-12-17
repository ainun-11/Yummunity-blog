'use client';

import { useMemo } from 'react';
import { createLocalStore } from './local-store';
import type { IngredientInfo, Product, Unit } from './types';

export interface BasketProduct {
  id: number;
  slug: string;
  name: string;
  brand: string;
  tier: Product['tier'];
  packSize: number;
  price: number;
  compareAt: number | null;
  ingredientId: number;
  ingredientName: string;
  ingredientSlug: string;
  image: string;
  aisle: string;
  unit: Unit;
}

export interface BasketLine {
  ingredientId: number;
  productId: number;
  /** Amount needed in the ingredient's unit; null when the recipe is vague ("to taste"). */
  need: number | null;
}

export interface BasketRecipe {
  slug: string;
  title: string;
  image: string;
  servings: number;
  lines: BasketLine[];
}

export interface BasketState {
  products: Record<number, BasketProduct>;
  recipes: BasketRecipe[];
  /** Packs added (or taken away) by hand, on top of what the recipes need. */
  extras: Record<number, number>;
}

export interface BasketItem {
  product: BasketProduct;
  packs: number;
  /** Packs the recipes alone call for. */
  recipePacks: number;
  need: number;
  vague: boolean;
  recipes: { slug: string; title: string }[];
  total: number;
  /** Share of the bought quantity the recipes will use, 0-1, or null if unknown. */
  used: number | null;
}

const EMPTY: BasketState = { products: {}, recipes: [], extras: {} };
const store = createLocalStore<BasketState>('yummunity.basket', EMPTY);

export function toBasketProduct(product: Product, ingredient: IngredientInfo): BasketProduct {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    tier: product.tier,
    packSize: product.packSize,
    price: product.price,
    compareAt: product.compareAt,
    ingredientId: ingredient.id,
    ingredientName: ingredient.name,
    ingredientSlug: ingredient.slug,
    image: ingredient.image,
    aisle: ingredient.aisle,
    unit: ingredient.unit,
  };
}

export function deriveBasket(state: BasketState) {
  const map = new Map<number, BasketItem>();
  let separatePacks = 0;
  let separateCost = 0;

  for (const recipe of state.recipes) {
    for (const line of recipe.lines) {
      const product = state.products[line.productId];
      if (!product) continue;
      let item = map.get(product.id);
      if (!item) {
        item = { product, packs: 0, recipePacks: 0, need: 0, vague: false, recipes: [], total: 0, used: null };
        map.set(product.id, item);
      }
      if (line.need) item.need += line.need;
      else item.vague = true;
      if (!item.recipes.some((r) => r.slug === recipe.slug)) item.recipes.push({ slug: recipe.slug, title: recipe.title });
      const alone = line.need ? Math.max(1, Math.ceil(line.need / product.packSize - 1e-9)) : 1;
      separatePacks += alone;
      separateCost += alone * product.price;
    }
  }

  let mergedCost = 0;
  for (const item of map.values()) {
    item.recipePacks = item.need > 0 ? Math.max(1, Math.ceil(item.need / item.product.packSize - 1e-9)) : 1;
    mergedCost += item.recipePacks * item.product.price;
  }

  for (const [id, extra] of Object.entries(state.extras)) {
    const product = state.products[Number(id)];
    if (!product || !extra) continue;
    if (!map.has(product.id)) {
      map.set(product.id, { product, packs: 0, recipePacks: 0, need: 0, vague: false, recipes: [], total: 0, used: null });
    }
  }

  const items: BasketItem[] = [];
  for (const item of map.values()) {
    item.packs = Math.max(0, item.recipePacks + (state.extras[item.product.id] ?? 0));
    if (!item.packs) continue;
    item.total = item.packs * item.product.price;
    item.used = item.need > 0 && !item.vague ? Math.min(1, item.need / (item.packs * item.product.packSize)) : null;
    items.push(item);
  }

  const total = items.reduce((sum, i) => sum + i.total, 0);
  const count = items.reduce((sum, i) => sum + i.packs, 0);
  const saved = Math.max(0, separateCost - mergedCost);
  const leftover = items.reduce((sum, i) => sum + (i.used === null ? 0 : (1 - i.used) * i.total), 0);

  return { items, total, count, saved, separatePacks, leftover };
}

export type BasketSummary = ReturnType<typeof deriveBasket>;

/** Add or replace a recipe in a basket, returning the new state. Pure, so callers can price "what if". */
export function withRecipe(state: BasketState, recipe: BasketRecipe, products: BasketProduct[]): BasketState {
  const nextProducts = { ...state.products };
  products.forEach((p) => (nextProducts[p.id] = p));
  return {
    ...state,
    products: nextProducts,
    recipes: [...state.recipes.filter((r) => r.slug !== recipe.slug), recipe],
  };
}

export function withoutRecipe(state: BasketState, slug: string): BasketState {
  return { ...state, recipes: state.recipes.filter((r) => r.slug !== slug) };
}

export function useBasketState() {
  return store.useStore();
}

export function useBasket() {
  const state = store.useStore();
  const summary = useMemo(() => deriveBasket(state), [state]);
  return { state, ...summary };
}

export const basket = {
  addRecipe(recipe: BasketRecipe, products: BasketProduct[]) {
    store.set((state) => withRecipe(state, recipe, products));
  },
  removeRecipe(slug: string) {
    store.set((state) => withoutRecipe(state, slug));
  },
  addProduct(product: BasketProduct, packs = 1) {
    store.set((state) => ({
      ...state,
      products: { ...state.products, [product.id]: product },
      extras: { ...state.extras, [product.id]: (state.extras[product.id] ?? 0) + packs },
    }));
  },
  /** Set the number of packs for a product, recording the difference from the recipes as an extra. */
  setPacks(productId: number, packs: number) {
    store.set((state) => {
      const current = deriveBasket(state).items.find((i) => i.product.id === productId);
      const recipePacks = current?.recipePacks ?? 0;
      return { ...state, extras: { ...state.extras, [productId]: Math.min(99, packs) - recipePacks } };
    });
  },
  removeProduct(productId: number) {
    store.set((state) => {
      const extras = { ...state.extras };
      delete extras[productId];
      return {
        ...state,
        extras,
        recipes: state.recipes.map((r) => ({ ...r, lines: r.lines.filter((l) => l.productId !== productId) })),
      };
    });
  },
  /** Swap one product for another (a different brand or tier of the same ingredient) everywhere in the basket. */
  swap(fromId: number, to: BasketProduct) {
    if (fromId === to.id) return;
    store.set((state) => {
      const extras = { ...state.extras };
      const moved = extras[fromId] ?? 0;
      delete extras[fromId];
      if (moved) extras[to.id] = (extras[to.id] ?? 0) + moved;
      return {
        products: { ...state.products, [to.id]: to },
        extras,
        recipes: state.recipes.map((r) => ({
          ...r,
          lines: r.lines.map((l) => (l.productId === fromId ? { ...l, productId: to.id } : l)),
        })),
      };
    });
  },
  clear() {
    store.set(() => EMPTY);
  },
};
