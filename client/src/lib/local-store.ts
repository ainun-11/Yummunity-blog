'use client';

import { useSyncExternalStore } from 'react';

export function createLocalStore<T>(key: string, initial: T) {
  let state: T = initial;
  let loaded = false;
  const listeners = new Set<() => void>();

  function load() {
    if (loaded || typeof window === 'undefined') return;
    loaded = true;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) state = JSON.parse(raw) as T;
    } catch {
      state = initial;
    }
  }

  function subscribe(listener: () => void) {
    load();
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key) return;
      loaded = false;
      load();
      listeners.forEach((l) => l());
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  }

  function getSnapshot() {
    load();
    return state;
  }

  function set(updater: (prev: T) => T) {
    load();
    state = updater(state);
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* storage full or unavailable: keep in-memory state */
    }
    listeners.forEach((l) => l());
  }

  function useStore() {
    return useSyncExternalStore(subscribe, getSnapshot, () => initial);
  }

  return { useStore, set };
}
