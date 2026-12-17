'use client';

import { createLocalStore } from './local-store';

const store = createLocalStore<string[]>('yummunity.saved', []);

export const useSaved = store.useStore;

export function toggleSaved(slug: string) {
  let saved = false;
  store.set((slugs) => {
    saved = !slugs.includes(slug);
    return saved ? [...slugs, slug] : slugs.filter((s) => s !== slug);
  });
  return saved;
}
