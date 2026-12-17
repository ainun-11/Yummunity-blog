import { formatPrice } from './format';
import type { Product, RecipeLine, Tier, Unit } from './types';

export const TIERS: Tier[] = ['BUDGET', 'STANDARD', 'PREMIUM', 'SPECIALIST'];

export const TIER_LABEL: Record<Tier, string> = {
  BUDGET: 'Value',
  STANDARD: 'Everyday',
  PREMIUM: 'Premium',
  SPECIALIST: 'Specialist',
};

export type Preset = 'value' | 'cook' | 'premium';

export const PRESETS: { id: Preset; label: string; hint: string }[] = [
  { id: 'value', label: 'Thrifty', hint: 'Best value on every line' },
  { id: 'cook', label: 'As cooked', hint: 'Exactly what the cook used' },
  { id: 'premium', label: 'Treat', hint: 'Premium where it counts' },
];

const byTier = (a: Product, b: Product) => TIERS.indexOf(a.tier) - TIERS.indexOf(b.tier);

export function sortProducts(products: Product[]) {
  return [...products].sort(byTier);
}

/** Which product a preset reaches for on a recipe line. */
export function presetProduct(line: Pick<RecipeLine, 'cookProductId'> & { ingredient: { products: Product[] } }, preset: Preset) {
  const products = sortProducts(line.ingredient.products);
  if (!products.length) return null;
  if (preset === 'value') return products[0];
  if (preset === 'premium') {
    return (
      products.find((p) => p.tier === 'PREMIUM') ??
      products.find((p) => p.tier === 'SPECIALIST') ??
      products[products.length - 1]
    );
  }
  return products.find((p) => p.id === line.cookProductId) ?? products.find((p) => p.tier === 'STANDARD') ?? products[0];
}

export const packsFor = (need: number | null, packSize: number) =>
  need ? Math.max(1, Math.ceil(need / packSize - 1e-9)) : 1;

const trim = (n: number) => Number(n.toFixed(n < 10 ? 1 : 0)).toString();

export function formatAmount(amount: number, unit: Unit) {
  if (unit === 'EACH') return trim(amount);
  const metric = unit === 'G' ? ['g', 'kg'] : ['ml', 'L'];
  if (amount >= 1000) return `${trim(amount / 1000)} ${metric[1]}`;
  return `${Math.round(amount)} ${metric[0]}`;
}

export function formatPack(size: number, unit: Unit) {
  if (unit === 'EACH') return size === 1 ? 'Single' : `Pack of ${size}`;
  return formatAmount(size, unit);
}

export function unitPrice(product: Pick<Product, 'price' | 'packSize'>, unit: Unit) {
  if (unit === 'EACH') return `${formatPrice(product.price / product.packSize)} each`;
  const per = (product.price / product.packSize) * 1000;
  return `${formatPrice(per)}/${unit === 'G' ? 'kg' : 'L'}`;
}

/** Lines that are actually for sale (tap water and the like are skipped). */
export const shoppable = (lines: RecipeLine[]) => lines.filter((l) => l.ingredient.purchasable && l.ingredient.products.length);

/** Price of a recipe's shop at a preset, skipping store-cupboard staples. Used for "from £x" teasers. */
export function quote(lines: RecipeLine[], preset: Preset) {
  let total = 0;
  for (const line of shoppable(lines)) {
    if (line.ingredient.staple) continue;
    const product = presetProduct(line, preset);
    if (!product) continue;
    total += packsFor(line.amount, product.packSize) * product.price;
  }
  return Math.round(total * 100) / 100;
}

export function firstName(name: string) {
  return name.split(' ')[0];
}

export const FREE_DELIVERY = 40;
export const DELIVERY_FEE = 3.95;
