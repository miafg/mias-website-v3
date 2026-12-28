import type { IngredientWeightReference } from '../../../shared/ingredientWeightTypes';
import { UNIT_DEFINITIONS } from '../../../shared/units';

const GRAMS_PER_OUNCE = 28.3495;
const MILLILITRES_PER_CUP = UNIT_DEFINITIONS.cup.amountInBaseUnit;

const FRACTION_SYMBOLS: Record<number, string> = { 0.25: '¼', 0.5: '½', 0.75: '¾' };

function formatQuantity(quantity: number): string {
  const wholePart = Math.floor(quantity);
  const fractionSymbol = FRACTION_SYMBOLS[quantity - wholePart];
  if (!fractionSymbol) return String(quantity);
  return wholePart === 0 ? fractionSymbol : `${wholePart}${fractionSymbol}`;
}

export function formatReferenceVolume(ingredientWeight: IngredientWeightReference): string {
  const unitLabel =
    ingredientWeight.referenceUnit === 'each' ? 'large' : ingredientWeight.referenceUnit;
  return `${formatQuantity(ingredientWeight.referenceAmount)} ${unitLabel}`;
}

export function formatReferenceGrams(ingredientWeight: IngredientWeightReference): string {
  return `${ingredientWeight.referenceGramsLabel ?? ingredientWeight.referenceGrams} g`;
}

export function formatReferenceOunces(ingredientWeight: IngredientWeightReference): string {
  return `${(ingredientWeight.referenceGrams / GRAMS_PER_OUNCE).toFixed(1)} oz`;
}

export function calculateGramsPerCup(ingredientWeight: IngredientWeightReference): number | null {
  const referenceUnit = UNIT_DEFINITIONS[ingredientWeight.referenceUnit];
  if (referenceUnit.family !== 'volume') return null;
  const referenceMillilitres = ingredientWeight.referenceAmount * referenceUnit.amountInBaseUnit;
  return Math.round((ingredientWeight.referenceGrams / referenceMillilitres) * MILLILITRES_PER_CUP);
}
