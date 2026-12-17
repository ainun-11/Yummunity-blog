import type { Faker } from '@faker-js/faker';
import type { Tier, Unit } from '@prisma/client';

export interface IngredientSource {
  key: string;
  name: string;
  slug: string;
  image: string;
  aisle: string;
  unit: 'g' | 'ml' | 'each';
  packs: [number, number, number, number];
  rate: number;
  itemWeight: number;
  density: number;
  staple: boolean;
  purchasable: boolean;
  uses: number;
  description: string | null;
}

export const UNIT: Record<IngredientSource['unit'], Unit> = { g: 'G', ml: 'ML', each: 'EACH' };
export const TIERS: Tier[] = ['BUDGET', 'STANDARD', 'PREMIUM', 'SPECIALIST'];

/* ------------------------------------------------------------------ */
/* Reading measures                                                    */
/* ------------------------------------------------------------------ */

const UNICODE: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };

function readNumber(token: string): number {
  if (token in UNICODE) return UNICODE[token];
  const mixed = token.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const fraction = token.match(/^(\d+)\/(\d+)$/);
  if (fraction) return Number(fraction[1]) / Number(fraction[2]);
  return Number(token.replace(',', '.'));
}

type Kind = 'g' | 'ml' | 'each';
const UNITS: [RegExp, Kind, number][] = [
  [/^(kg|kilos?|kilograms?)\b/, 'g', 1000],
  [/^(g|gr|grams?|gm)\b/, 'g', 1],
  [/^(oz|ounces?)\b/, 'g', 28.35],
  [/^(lbs?|pounds?)\b/, 'g', 453.6],
  [/^(ml|millilit(re|er)s?)\b/, 'ml', 1],
  [/^(cl)\b/, 'ml', 10],
  [/^(l|lit(re|er)s?)\b/, 'ml', 1000],
  [/^(tsp|teaspoons?|tsps)\b/, 'ml', 5],
  [/^(tbsp|tbs|tbls|tablespoons?|tbsps)\b/, 'ml', 15],
  [/^(cups?|c)\b/, 'ml', 240],
  [/^(pints?)\b/, 'ml', 568],
  [/^(fl oz|fluid ounces?)\b/, 'ml', 30],
  [/^(dash|dashes|splash|drizzle|drops?)\b/, 'ml', 3],
  [/^(pinch|pinches)\b/, 'ml', 0.5],
  [/^(handfuls?|bunch(es)?)\b/, 'g', 25],
  [/^(cans?|tins?)\b/, 'g', 400],
  [/^(slices?)\b/, 'each', 1],
  [/^(cloves?)\b/, 'each', 1],
];

interface Quantity {
  amount: number;
  kind: Kind;
}

export function readMeasure(measure: string): Quantity | null {
  const m = measure.toLowerCase().replace(/\s+/g, ' ').trim();
  if (!m || /to taste|garnish|to serve|as needed|as required|optional|for frying|to fry|dusting|greasing/.test(m)) return null;

  const zest = m.match(/(zest|juice) of (\d+|½|a|one)/);
  if (zest) return { amount: /\d/.test(zest[2]) ? Number(zest[2]) : zest[2] === '½' ? 0.5 : 1, kind: 'each' };

  const packed = m.match(/^(\d+(?:[.,]\d+)?|[½¼¾])?\s*\(\s*(\d+(?:[.,]\d+)?)\s*(g|ml|oz)\s*\)/);
  if (packed) {
    const count = packed[1] ? readNumber(packed[1]) : 1;
    const per = Number(packed[2].replace(',', '.')) * (packed[3] === 'oz' ? 28.35 : 1);
    return { amount: count * per, kind: packed[3] === 'ml' ? 'ml' : 'g' };
  }

  const number = m.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?|[½¼¾⅓⅔⅛])(?:\s*(?:-|–|to)\s*(\d+(?:[.,]\d+)?))?\s*/);
  let qty = 1;
  let rest = m;
  if (number) {
    qty = number[2] ? (readNumber(number[1]) + readNumber(number[2])) / 2 : readNumber(number[1]);
    rest = m.slice(number[0].length);
  }
  rest = rest.replace(/^(heaped|level|large|medium|small|generous|good|big|whole|x)\s+/, '');
  for (const [pattern, kind, factor] of UNITS) {
    if (pattern.test(rest)) return { amount: qty * factor, kind };
  }
  if (number) return { amount: qty, kind: 'each' };
  return null;
}

/** Amount in the ingredient's own unit, or null if the measure cannot be read. */
export function amountFor(measure: string, ingredient: IngredientSource): number | null {
  const q = readMeasure(measure);
  if (!q || !(q.amount > 0)) return null;
  const n = ingredient.name.toLowerCase();
  let value: number | null = null;

  if (ingredient.unit === 'g') {
    if (q.kind === 'g') value = q.amount;
    else if (q.kind === 'ml') value = q.amount * ingredient.density;
    else if (ingredient.aisle === 'Herbs & Spices') value = q.amount * 5;
    else value = q.amount * ingredient.itemWeight;
  } else if (ingredient.unit === 'ml') {
    if (q.kind === 'ml') value = q.amount;
    else if (q.kind === 'g') value = q.amount;
    else value = /stock|broth/.test(n) ? q.amount * 500 : q.amount * 15;
  } else {
    if (q.kind === 'each') value = q.amount;
    else if (/garlic/.test(n)) value = q.kind === 'ml' ? q.amount / 5 : q.amount / 5;
    else if (/juice/.test(n)) value = q.kind === 'ml' ? q.amount / 30 : q.amount / 30;
    else value = q.kind === 'g' ? q.amount / ingredient.itemWeight : q.amount / 60;
  }
  if (value === null || !Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * 100) / 100;
}

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

const BRANDS: Record<Tier, string[]> = {
  BUDGET: ['Plainly', 'Larder Lane'],
  STANDARD: ['Yummunity Kitchen'],
  PREMIUM: ['Harrow & Vine', 'Saltmarsh Provisions'],
  SPECIALIST: [],
};

const SPECIALIST_BRAND: Record<string, string> = {
  'Fruit & Veg': 'Little Wren Farm',
  'Fresh Herbs': 'Little Wren Farm',
  'Meat & Poultry': 'Hollins Butchery',
  'Fish & Seafood': 'Day Boat Co.',
  'Dairy & Eggs': 'Little Wren Farm',
  Cheese: 'Ornella & Figli',
  'Oils & Vinegars': 'Ornella & Figli',
  'Rice, Pasta & Grains': 'Ornella & Figli',
  'Herbs & Spices': 'Spice Atlas',
  'Sauces & Spreads': 'Kettle Hill',
  'Tins & Jars': 'Kettle Hill',
  Baking: 'Stoneground & Co.',
  'Nuts & Dried Fruit': 'Spice Atlas',
  Bakery: 'Stoneground & Co.',
  Drinks: 'Kettle Hill Cellars',
};

const QUALIFIER: Record<string, [string, string]> = {
  'Fruit & Veg': ['Organic', 'Heritage'],
  'Fresh Herbs': ['Organic', 'Hand-picked'],
  'Meat & Poultry': ['Free-range', 'Rare-breed'],
  'Fish & Seafood': ['Responsibly sourced', 'Day-boat'],
  'Dairy & Eggs': ['Organic', 'Jersey'],
  Cheese: ['Aged', 'Cave-aged'],
  'Oils & Vinegars': ['Cold-pressed', 'Single-estate'],
  'Rice, Pasta & Grains': ['Organic', 'Bronze-cut'],
  'Herbs & Spices': ['Organic', 'Single-origin'],
  'Sauces & Spreads': ['Organic', 'Small-batch'],
  'Tins & Jars': ['Organic', 'Small-batch'],
  Baking: ['Organic', 'Stoneground'],
  'Nuts & Dried Fruit': ['Organic', 'Single-origin'],
  Bakery: ['Artisan', 'Hand-shaped'],
  Drinks: ['Reserve', 'Grand reserve'],
};

const MULTIPLIER: Record<Tier, number> = { BUDGET: 0.62, STANDARD: 1, PREMIUM: 1.6, SPECIALIST: 2.5 };

const DESCRIPTIONS: Record<Tier, string[]> = {
  BUDGET: [
    'Dependable quality at our lowest price. Ideal when it is going into the pot rather than on show.',
    'No-frills and good value. A sensible pick for everyday cooking.',
  ],
  STANDARD: [
    'Our house standard, chosen by the test kitchen. What most of our cooks reach for.',
    'Reliable, well-sourced and great all-rounder for everyday recipes.',
  ],
  PREMIUM: [
    'A step up in flavour, sourced from named farms and producers we visit.',
    'Better provenance and a noticeably richer flavour. Worth it where the ingredient leads.',
  ],
  SPECIALIST: [
    'Small-batch, from a specialist producer. The one to buy when this ingredient is the star.',
    'Exceptional and made in small quantities. For special occasions and showing off.',
  ],
};

function roundPrice(value: number) {
  const p = Math.max(0.45, Math.round(value * 20) / 20);
  return p >= 1 ? Number((p - 0.01).toFixed(2)) : Number(p.toFixed(2));
}

export function formatPack(size: number, unit: IngredientSource['unit']) {
  if (unit === 'each') return `${size} pack`;
  if (size >= 1000) return `${Number((size / 1000).toFixed(2))} ${unit === 'g' ? 'kg' : 'L'}`;
  return `${size} ${unit}`;
}

export interface ProductDraft {
  slug: string;
  name: string;
  brand: string;
  tier: Tier;
  packSize: number;
  price: number;
  compareAt: number | null;
  description: string;
  badges: string[];
  rating: number;
  reviewCount: number;
}

export function productsFor(ingredient: IngredientSource, faker: Faker): ProductDraft[] {
  if (!ingredient.purchasable) return [];
  const tiers: Tier[] =
    ingredient.uses >= 8 || ingredient.staple
      ? TIERS
      : ingredient.uses >= 3
        ? ['BUDGET', 'STANDARD', 'PREMIUM']
        : ['STANDARD', 'PREMIUM'];
  const olive = /olive oil/i.test(ingredient.name) && !/extra virgin/i.test(ingredient.name);
  const [premiumWord, specialistWord] = olive
    ? ['Extra virgin', 'Single-estate extra virgin']
    : (QUALIFIER[ingredient.aisle] ?? ['Organic', 'Small-batch']);
  const base = ingredient.name;

  return tiers.map((tier) => {
    // Budget, house and premium lines share the everyday pack size so prices compare like for like.
    const packSize = tier === 'SPECIALIST' ? ingredient.packs[3] : ingredient.packs[1];
    const brand =
      tier === 'SPECIALIST' ? (SPECIALIST_BRAND[ingredient.aisle] ?? 'Kettle Hill') : faker.helpers.arrayElement(BRANDS[tier]);
    const qualifier = tier === 'PREMIUM' ? premiumWord : tier === 'SPECIALIST' ? specialistWord : '';
    const alreadyQualified = qualifier && base.toLowerCase().includes(qualifier.toLowerCase());
    const name = qualifier && !alreadyQualified ? `${qualifier} ${base}` : base;
    const price = roundPrice(ingredient.rate * packSize * MULTIPLIER[tier] * faker.number.float({ min: 0.9, max: 1.1 }));
    const onSale = faker.datatype.boolean({ probability: 0.08 });
    const badges = [
      tier === 'BUDGET' ? 'Best value' : null,
      qualifier === 'Organic' ? 'Organic' : null,
      tier === 'SPECIALIST' ? 'Small producer' : null,
      onSale ? 'Offer' : null,
    ].filter((b): b is string => b !== null);

    return {
      slug: `${ingredient.slug}-${tier.toLowerCase()}`,
      name: name[0].toUpperCase() + name.slice(1),
      brand,
      tier,
      packSize,
      price,
      compareAt: onSale ? roundPrice(price * 1.22) : null,
      description: faker.helpers.arrayElement(DESCRIPTIONS[tier]),
      badges,
      rating: Number(faker.number.float({ min: tier === 'BUDGET' ? 3.7 : 4.1, max: 4.9, fractionDigits: 1 }).toFixed(1)),
      reviewCount: faker.number.int({ min: 6, max: tier === 'STANDARD' ? 1400 : 600 }),
    };
  });
}

/** Packs needed to cover an amount (always at least one). */
export const packsFor = (amount: number | null, packSize: number) =>
  amount ? Math.max(1, Math.ceil(amount / packSize - 1e-9)) : 1;
