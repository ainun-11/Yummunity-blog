'use client';

import { useSyncExternalStore } from 'react';

type Panel = 'search' | 'bag' | 'menu' | null;

let open: Panel = null;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function setPanel(panel: Panel) {
  open = panel;
  listeners.forEach((l) => l());
}

export function usePanel() {
  return useSyncExternalStore(
    subscribe,
    () => open,
    () => null,
  );
}
