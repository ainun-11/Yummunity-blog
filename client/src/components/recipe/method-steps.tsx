'use client';

import { Check } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { cn } from '@/lib/cn';

export function MethodSteps({ steps }: { steps: string[] }) {
  const [done, setDone] = useState<Set<number>>(new Set());
  const progress = done.size / steps.length;

  const toggle = (index: number) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  return (
    <section aria-labelledby="method-heading">
      <div className="flex items-end justify-between gap-4">
        <h2 id="method-heading" className="font-display text-[2.6rem] leading-none">
          Method
        </h2>
        <p className="font-mono text-xs text-ink-3" aria-live="polite">
          {done.size} of {steps.length} done
        </p>
      </div>
      <div className="mt-4 h-[3px] overflow-hidden rounded-full bg-paper-2">
        <motion.div
          className="h-full origin-left rounded-full bg-tomato"
          initial={false}
          animate={{ scaleX: progress }}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
        />
      </div>
      <p className="mt-3 text-sm text-ink-3">Tap a step to tick it off as you cook.</p>

      <ol className="mt-6">
        {steps.map((step, index) => {
          const complete = done.has(index);
          return (
            <li key={index} className="border-b border-line last:border-b-0">
              <button
                type="button"
                onClick={() => toggle(index)}
                aria-pressed={complete}
                className="group flex w-full gap-5 py-6 text-left sm:gap-7"
              >
                <span
                  className={cn(
                    'font-display relative grid size-12 shrink-0 place-items-center rounded-full border text-2xl transition-colors duration-300',
                    complete ? 'border-herb bg-herb text-paper' : 'border-line text-tomato group-hover:border-ink/30',
                  )}
                >
                  {complete ? <Check className="size-5" strokeWidth={2.5} /> : index + 1}
                </span>
                <span
                  className={cn(
                    'pt-2.5 text-[1.075rem] leading-relaxed transition-colors duration-300',
                    complete ? 'text-ink-3' : 'text-ink',
                  )}
                >
                  {step}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
