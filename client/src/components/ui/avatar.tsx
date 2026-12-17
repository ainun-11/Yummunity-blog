import Image from 'next/image';
import { cn } from '@/lib/cn';

/** Illustrated cook portrait. Every cook on the site is fictional, so faces are drawn, never photographed. */
export function Avatar({ seed, size = 44, className }: { seed: string; size?: number; className?: string }) {
  return (
    <Image
      src={`/avatars/${encodeURIComponent(seed)}`}
      alt=""
      width={size}
      height={size}
      unoptimized
      className={cn('shrink-0 rounded-full bg-paper-2 object-cover', className)}
    />
  );
}
