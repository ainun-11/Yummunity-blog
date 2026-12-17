'use client';

import { ArrowRight, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';

export function NewsletterForm() {
  const [done, setDone] = useState(false);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setDone(true);
      }}
      className="mt-6 flex max-w-md items-center gap-2 rounded-full border border-line bg-card p-1.5 focus-within:border-ink/40"
    >
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        disabled={done}
        placeholder="you@example.com"
        className="h-10 min-w-0 flex-1 bg-transparent pl-4 text-ink outline-none placeholder:text-ink-3 disabled:opacity-60"
      />
      <button
        type="submit"
        disabled={done}
        className="press relative h-10 overflow-hidden rounded-full bg-ink px-5 text-sm font-medium text-paper transition-colors hover:bg-ink-2 disabled:bg-herb"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={done ? 'done' : 'idle'}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="flex items-center gap-1.5"
          >
            {done ? (
              <>
                Subscribed <Check className="size-4" />
              </>
            ) : (
              <>
                Subscribe <ArrowRight className="size-4" />
              </>
            )}
          </motion.span>
        </AnimatePresence>
      </button>
    </form>
  );
}
