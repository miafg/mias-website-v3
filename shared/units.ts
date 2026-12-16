export type UnitFamily = 'mass' | 'volume' | 'count';

interface UnitDefinition {
  family: UnitFamily;
  amountInBaseUnit: number;
  label: string;
}

export const UNIT_DEFINITIONS = {
  g: { family: 'mass', amountInBaseUnit: 1, label: 'g' },
  kg: { family: 'mass', amountInBaseUnit: 1000, label: 'kg' },
  oz: { family: 'mass', amountInBaseUnit: 28.3495, label: 'oz' },
  lb: { family: 'mass', amountInBaseUnit: 453.592, label: 'lb' },
  pinch: { family: 'volume', amountInBaseUnit: 0.308, label: 'pinch' },
  tsp: { family: 'volume', amountInBaseUnit: 4.92892, label: 'tsp' },
  tbsp: { family: 'volume', amountInBaseUnit: 14.7868, label: 'tbsp' },
  'fl oz': { family: 'volume', amountInBaseUnit: 29.5735, label: 'fl oz' },
  cup: { family: 'volume', amountInBaseUnit: 236.588, label: 'cup' },
  pt: { family: 'volume', amountInBaseUnit: 473.176, label: 'pt' },
  qt: { family: 'volume', amountInBaseUnit: 946.353, label: 'qt' },
  gal: { family: 'volume', amountInBaseUnit: 3785.41, label: 'gal' },
  ml: { family: 'volume', amountInBaseUnit: 1, label: 'ml' },
  l: { family: 'volume', amountInBaseUnit: 1000, label: 'l' },
  each: { family: 'count', amountInBaseUnit: 1, label: 'each' },
  dozen: { family: 'count', amountInBaseUnit: 12, label: 'dozen' },
} as const satisfies Record<string, UnitDefinition>;

export type UnitName = keyof typeof UNIT_DEFINITIONS;

export const UNIT_NAMES = Object.keys(UNIT_DEFINITIONS) as UnitName[];

const UNIT_ALIASES: Record<string, UnitName> = {
  gram: 'g',
  grams: 'g',
  kilogram: 'kg',
  kilograms: 'kg',
  ounce: 'oz',
  ounces: 'oz',
  pound: 'lb',
  pounds: 'lb',
  lbs: 'lb',
  pinches: 'pinch',
  teaspoon: 'tsp',
  teaspoons: 'tsp',
  tablespoon: 'tbsp',
  tablespoons: 'tbsp',
  tbs: 'tbsp',
  tbl: 'tbsp',
  'fluid ounce': 'fl oz',
  'fluid ounces': 'fl oz',
  'fl. oz': 'fl oz',
  floz: 'fl oz',
  cups: 'cup',
  c: 'cup',
  pint: 'pt',
  pints: 'pt',
  quart: 'qt',
  quarts: 'qt',
  gallon: 'gal',
  gallons: 'gal',
  milliliter: 'ml',
  milliliters: 'ml',
  millilitre: 'ml',
  liter: 'l',
  liters: 'l',
  litre: 'l',
  ea: 'each',
  ct: 'each',
  count: 'each',
  piece: 'each',
  pieces: 'each',
  large: 'each',
  whole: 'each',
  doz: 'dozen',
};

export function normalizeUnitName(rawUnit: string | null | undefined): UnitName | null {
  if (!rawUnit) return null;
  const trimmedUnit = rawUnit.trim();
  if (trimmedUnit === 'T' || trimmedUnit === 'Tbsp') return 'tbsp';
  if (trimmedUnit === 't') return 'tsp';
  const lowercaseUnit = trimmedUnit.toLowerCase().replace(/\.$/, '');
  if (lowercaseUnit in UNIT_DEFINITIONS) return lowercaseUnit as UnitName;
  return UNIT_ALIASES[lowercaseUnit] ?? null;
}
