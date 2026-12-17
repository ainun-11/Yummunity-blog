'use client';

import { useCallback } from 'react';
import { createLocalStore } from './local-store';

/**
 * What the shopper already has at home, remembered across recipes.
 * Store-cupboard staples (salt, oil, flour...) count as "at home" until the shopper says otherwise.
 */
const store = createLocalStore<Record<string, boolean>>('yummunity.kitchen', {});

export function useKitchen() {
  const overrides = store.useStore();
  const has = useCallback(
    (ingredient: { slug: string; staple: boolean }) => overrides[ingredient.slug] ?? ingredient.staple,
    [overrides],
  );
  return { has, overrides };
}

export const kitchen = {
  set(slug: string, value: boolean) {
    store.set((prev) => ({ ...prev, [slug]: value }));
  },
  reset() {
    store.set(() => ({}));
  },
};
