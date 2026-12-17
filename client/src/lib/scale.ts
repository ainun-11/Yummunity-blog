const UNICODE_FRACTIONS: Record<string, number> = {
  '½': 0.5,
  '¼': 0.25,
  '¾': 0.75,
  '⅓': 1 / 3,
  '⅔': 2 / 3,
  '⅛': 0.125,
};

const QUANTITY = /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?|[½¼¾⅓⅔⅛])(?:\s*(?:-|–|to)\s*(\d+\/\d+|\d+(?:[.,]\d+)?))?/;

function parseAmount(token: string): number {
  if (token in UNICODE_FRACTIONS) return UNICODE_FRACTIONS[token];
  const mixed = token.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const fraction = token.match(/^(\d+)\/(\d+)$/);
  if (fraction) return Number(fraction[1]) / Number(fraction[2]);
  return Number(token.replace(',', '.'));
}

const NICE_FRACTIONS: [number, string][] = [
  [0, ''],
  [0.125, '⅛'],
  [0.25, '¼'],
  [1 / 3, '⅓'],
  [0.5, '½'],
  [2 / 3, '⅔'],
  [0.75, '¾'],
  [1, ''],
];

function formatAmount(value: number, unit: string): string {
  const metric = /^\s*(g|kg|ml|l|grams?|millilitres?|milliliters?)\b/i.test(unit);
  if (metric && value >= 20) return String(Math.round(value / 5) * 5);
  if (value >= 10) return String(Math.round(value));

  const whole = Math.floor(value);
  const rest = value - whole;
  let best = NICE_FRACTIONS[0];
  for (const candidate of NICE_FRACTIONS) {
    if (Math.abs(candidate[0] - rest) < Math.abs(best[0] - rest)) best = candidate;
  }
  const base = best[0] === 1 ? whole + 1 : whole;
  if (!best[1]) return String(base || 1);
  return base ? `${base} ${best[1]}` : best[1];
}

export function scaleMeasure(measure: string, factor: number): string {
  if (factor === 1 || !measure) return measure;
  const match = measure.match(QUANTITY);
  if (!match) return measure;

  const unit = measure.slice(match[0].length);
  const start = formatAmount(parseAmount(match[1]) * factor, unit);
  const end = match[2] ? `–${formatAmount(parseAmount(match[2]) * factor, unit)}` : '';
  return `${start}${end}${unit}`;
}
