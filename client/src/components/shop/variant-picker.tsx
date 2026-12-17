'use client';

import { Check, ChefHat, ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/format';
import { formatPack, packsFor, sortProducts, unitPrice } from '@/lib/shop';
import type { Product, Unit } from '@/lib/types';
import { TierTag } from './tier-tag';

interface VariantPickerProps {
  products: Product[];
  unit: Unit;
  selectedId: number | null;
  onSelect: (product: Product) => void;
  label: string;
  need?: number | null;
  cookProductId?: number | null;
  cookName?: string;
  basketProductId?: number | null;
}

export function VariantPicker({
  products,
  unit,
  selectedId,
  onSelect,
  label,
  need,
  cookProductId,
  cookName,
  basketProductId,
}: VariantPickerProps) {
  const sorted = sortProducts(products);
  const cheapestPerUnit = Math.min(...sorted.map((p) => p.price / p.packSize));

  return (
    <div role="radiogroup" aria-label={label} className="grid gap-2.5 sm:grid-cols-2">
      {sorted.map((product) => {
        const selected = product.id === selectedId;
        const packs = need === undefined ? 1 : packsFor(need, product.packSize);
        const used = need ? Math.min(100, Math.round((need / (packs * product.packSize)) * 100)) : null;
        const bestValue = product.price / product.packSize === cheapestPerUnit && sorted.length > 1;
        return (
          <button
            key={product.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onSelect(product)}
            className={cn(
              'press group relative flex flex-col rounded-2xl border p-4 text-left transition-[border-color,background-color,box-shadow] duration-200',
              selected ? 'border-ink bg-card shadow-lift' : 'border-line bg-paper/60 hover:border-ink/30 hover:bg-card',
            )}
          >
            <span className="flex items-center gap-2">
              <TierTag tier={product.tier} />
              {product.id === cookProductId && (
                <span className="inline-flex items-center gap-1 text-[0.72rem] font-medium text-tomato">
                  <ChefHat className="size-3.5" /> {cookName ? `${cookName}’s pick` : 'Cook’s pick'}
                </span>
              )}
              {product.id === basketProductId && product.id !== cookProductId && (
                <span className="inline-flex items-center gap-1 text-[0.72rem] font-medium text-herb">
                  <ShoppingBag className="size-3.5" /> In your basket
                </span>
              )}
              <span
                className={cn(
                  'ml-auto grid size-5 place-items-center rounded-full border transition-colors duration-200',
                  selected ? 'border-ink bg-ink text-paper' : 'border-ink-3/40',
                )}
              >
                <motion.span initial={false} animate={{ scale: selected ? 1 : 0.4, opacity: selected ? 1 : 0 }} transition={{ duration: 0.16 }}>
                  <Check className="size-3" strokeWidth={3} />
                </motion.span>
              </span>
            </span>
            <span className="mt-3 text-[0.8rem] text-ink-3">{product.brand}</span>
            <span className="font-medium leading-snug">{product.name}</span>
            <span className="mt-3 flex items-end justify-between gap-3">
              <span className="text-[0.8rem] text-ink-3">
                {formatPack(product.packSize, unit)} · {unitPrice(product, unit)}
                {bestValue && <span className="ml-1.5 text-herb">· best value</span>}
              </span>
              <span className="text-right">
                {product.compareAt && (
                  <span className="mr-1.5 font-mono text-xs text-ink-3 line-through">{formatPrice(product.compareAt * packs)}</span>
                )}
                <span className="font-mono text-[0.95rem] font-medium tabular-nums">
                  {packs > 1 && <span className="text-ink-3">{packs} × </span>}
                  {formatPrice(product.price)}
                </span>
              </span>
            </span>
            {used !== null && (
              <span className="mt-3 flex items-center gap-2 text-[0.72rem] text-ink-3">
                <span className="h-1 flex-1 overflow-hidden rounded-full bg-paper-3">
                  <span className="block h-full rounded-full bg-ink-3/60" style={{ width: `${used}%` }} />
                </span>
                {used}% used
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
