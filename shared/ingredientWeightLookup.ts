import type { IngredientWeightReference } from './ingredientWeightTypes.js';
import { UNIT_DEFINITIONS, type UnitName } from './units.js';

function toComparableText(text: string): string {
  return ` ${text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()} `;
}

function toSingularPhrase(phrase: string): string {
  return phrase
    .split(' ')
    .map((word) =>
      word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word,
    )
    .join(' ');
}

export function findIngredientWeightReference(
  ingredientName: string,
  ingredientWeights: readonly IngredientWeightReference[],
): IngredientWeightReference | null {
  const comparableName = toSingularPhrase(toComparableText(ingredientName));
  let bestMatch: IngredientWeightReference | null = null;
  let bestMatchLength = 0;

  for (const ingredientWeight of ingredientWeights) {
    const isExcluded = (ingredientWeight.excludePhrases ?? []).some((excludePhrase) =>
      comparableName.includes(toSingularPhrase(toComparableText(excludePhrase))),
    );
    if (isExcluded) continue;
    for (const matchPhrase of ingredientWeight.matchPhrases) {
      const comparablePhrase = toSingularPhrase(toComparableText(matchPhrase));
      if (comparableName.includes(comparablePhrase) && comparablePhrase.length > bestMatchLength) {
        bestMatch = ingredientWeight;
        bestMatchLength = comparablePhrase.length;
      }
    }
  }
  return bestMatch;
}

export function calculateReferenceGrams(
  ingredientWeight: IngredientWeightReference,
  amount: number,
  unit: UnitName,
): number | null {
  const amountUnit = UNIT_DEFINITIONS[unit];
  const referenceUnit = UNIT_DEFINITIONS[ingredientWeight.referenceUnit];
  if (amountUnit.family !== referenceUnit.family || amountUnit.family === 'mass') return null;

  const gramsPerBaseUnit =
    ingredientWeight.referenceGrams /
    (ingredientWeight.referenceAmount * referenceUnit.amountInBaseUnit);
  return amount * amountUnit.amountInBaseUnit * gramsPerBaseUnit;
}

export function estimateGramsFromReference(
  ingredientNames: readonly string[],
  amount: number,
  unit: UnitName,
  ingredientWeights: readonly IngredientWeightReference[],
): number | null {
  for (const ingredientName of ingredientNames) {
    const ingredientWeight = findIngredientWeightReference(ingredientName, ingredientWeights);
    if (ingredientWeight) return calculateReferenceGrams(ingredientWeight, amount, unit);
  }
  return null;
}
