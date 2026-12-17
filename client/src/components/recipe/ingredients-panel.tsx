'use client';

import { Check, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { cn } from '@/lib/cn';
import { scaleMeasure } from '@/lib/scale';
import type { RecipeLine } from '@/lib/types';
import { ServingsStepper, useServings } from './servings';

/** The at-the-stove checklist. Shares its servings with the shopping list above. */
export function IngredientsPanel({ lines }: { lines: RecipeLine[] }) {
  const { factor } = useServings();
  const [checked, setChecked] = useState<Set<number>>(new Set());

  const toggle = (id: number) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <section aria-labelledby="ingredients-heading" className="rounded-[1.75rem] border border-line bg-card p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow text-ink-3">At the stove</p>
          <h2 id="ingredients-heading" className="font-display mt-1.5 text-[2rem] leading-none">
            Ingredients
          </h2>
        </div>
        <ServingsStepper />
      </div>

      <ul className="mt-6 divide-y divide-line">
        {lines.map((line) => {
          const done = checked.has(line.id);
          return (
            <li key={line.id}>
              <button
                type="button"
                onClick={() => toggle(line.id)}
                aria-pressed={done}
                className="group flex w-full items-start gap-3.5 py-3 text-left"
              >
                <span
                  className={cn(
                    'mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition-colors duration-200',
                    done ? 'border-herb bg-herb text-paper' : 'border-ink-3/50 group-hover:border-ink',
                  )}
                >
                  <motion.span initial={false} animate={{ scale: done ? 1 : 0.5, opacity: done ? 1 : 0 }} transition={{ duration: 0.18 }}>
                    <Check className="size-3.5" strokeWidth={3} />
                  </motion.span>
                </span>
                <span className={cn('flex-1 transition-colors duration-200', done && 'text-ink-3 line-through decoration-ink-3/60')}>
                  {line.label}
                </span>
                {line.measure && (
                  <span className={cn('shrink-0 text-right font-mono text-[0.8rem] tabular-nums', done ? 'text-ink-3' : 'text-ink-2')}>
                    {scaleMeasure(line.measure, factor)}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {checked.size > 0 && (
        <div className="mt-4 border-t border-line pt-4">
          <button
            type="button"
            onClick={() => setChecked(new Set())}
            className="press inline-flex items-center gap-1.5 rounded-full px-1 py-1 text-sm text-ink-2 hover:text-ink"
          >
            <RotateCcw className="size-3.5" /> Clear ticks
          </button>
        </div>
      )}
    </section>
  );
}
