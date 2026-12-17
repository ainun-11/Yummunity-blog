import { cn } from '@/lib/cn';
import { TIER_LABEL } from '@/lib/shop';
import type { Tier } from '@/lib/types';

export const TIER_TONE: Record<Tier, string> = {
  BUDGET: 'bg-paper-3 text-ink-2',
  STANDARD: 'bg-herb-soft text-herb',
  PREMIUM: 'bg-butter/35 text-[#7a5a12]',
  SPECIALIST: 'bg-tomato-soft text-tomato-deep',
};

export const TIER_BAR: Record<Tier, string> = {
  BUDGET: 'bg-ink-3/45',
  STANDARD: 'bg-herb',
  PREMIUM: 'bg-butter',
  SPECIALIST: 'bg-tomato',
};

export function TierTag({ tier, className }: { tier: Tier; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-2 py-0.5 font-mono text-[0.62rem] font-medium tracking-[0.08em] uppercase',
        TIER_TONE[tier],
        className,
      )}
    >
      {TIER_LABEL[tier]}
    </span>
  );
}
