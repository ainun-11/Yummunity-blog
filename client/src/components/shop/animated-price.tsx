'use client';

import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/format';

/** A price that counts to its new value instead of jumping. */
export function AnimatedPrice({ value, className, prefix = '' }: { value: number; className?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const from = useRef(value);
  const reduce = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduce) {
      node.textContent = prefix + formatPrice(value);
      from.current = value;
      return;
    }
    const controls = animate(from.current, value, {
      duration: 0.55,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (v) => {
        from.current = v;
        node.textContent = prefix + formatPrice(v);
      },
    });
    return () => controls.stop();
  }, [value, prefix, reduce]);

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {prefix + formatPrice(value)}
    </span>
  );
}
