'use client';

import { Minus, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface ServingsValue {
  people: number;
  base: number;
  factor: number;
  setPeople: (value: number) => void;
}

const ServingsContext = createContext<ServingsValue | null>(null);

/** Shares one servings count between the shopping list and the cooking checklist. */
export function ServingsProvider({ servings, children }: { servings: number; children: ReactNode }) {
  const [people, setPeopleState] = useState(servings);
  const setPeople = (value: number) => setPeopleState(Math.min(24, Math.max(1, value)));
  return (
    <ServingsContext.Provider value={{ people, base: servings, factor: people / servings, setPeople }}>
      {children}
    </ServingsContext.Provider>
  );
}

export function useServings() {
  const value = useContext(ServingsContext);
  if (!value) throw new Error('useServings must be used inside ServingsProvider');
  return value;
}

export function ServingsStepper({ className }: { className?: string }) {
  const { people, setPeople } = useServings();
  return (
    <div className={cn('flex items-center gap-1 rounded-full border border-line bg-card p-1', className)} role="group" aria-label="Servings">
      <button
        type="button"
        onClick={() => setPeople(people - 1)}
        disabled={people <= 1}
        aria-label="Fewer servings"
        className="press grid size-8 place-items-center rounded-full text-ink-2 transition-colors hover:bg-paper-2 disabled:opacity-30"
      >
        <Minus className="size-3.5" />
      </button>
      <span className="min-w-[5.25rem] text-center text-sm" aria-live="polite">
        <span className="relative inline-block w-5 overflow-hidden align-bottom font-mono tabular-nums">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={people}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className="inline-block"
            >
              {people}
            </motion.span>
          </AnimatePresence>
        </span>{' '}
        {people === 1 ? 'serving' : 'servings'}
      </span>
      <button
        type="button"
        onClick={() => setPeople(people + 1)}
        disabled={people >= 24}
        aria-label="More servings"
        className="press grid size-8 place-items-center rounded-full text-ink-2 transition-colors hover:bg-paper-2 disabled:opacity-30"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
