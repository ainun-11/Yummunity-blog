'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/cn';

/** Ingredient cut-out on a soft tile, with a lettered fallback for the few photos the source does not have. */
export function IngredientImage({
  src,
  name,
  size = 48,
  className,
  imageClassName,
}: {
  src: string;
  name: string;
  size?: number;
  className?: string;
  imageClassName?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={cn('grid shrink-0 place-items-center overflow-hidden bg-paper-2', className)}>
      {failed ? (
        <span aria-hidden className="font-display text-[1.6em] leading-none text-ink-3">
          {name.slice(0, 1)}
        </span>
      ) : (
        <Image
          src={src}
          alt=""
          width={size}
          height={size}
          onError={() => setFailed(true)}
          className={cn('object-contain', imageClassName)}
        />
      )}
    </div>
  );
}
