'use client';

import { RotateCcw } from 'lucide-react';
import { Container } from '@/components/ui/container';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="eyebrow text-tomato">Something went wrong</p>
      <h1 className="font-display mt-5 text-[clamp(3rem,8vw,6.5rem)] leading-[0.9]">
        The kitchen is <em>closed</em>
      </h1>
      <p className="mt-5 max-w-md text-lg text-ink-2">
        We could not reach the recipe server. Make sure the API is running, then try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="press mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper hover:bg-ink-2"
      >
        <RotateCcw className="size-4" /> Try again
      </button>
    </Container>
  );
}
