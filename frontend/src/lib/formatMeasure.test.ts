import { describe, expect, it } from 'vitest';
import type { IngredientWeightReference } from '../../../shared/ingredientWeightTypes';
import {
  calculateGramsPerCup,
  formatReferenceGrams,
  formatReferenceOunces,
  formatReferenceVolume,
} from './formatMeasure';

function buildReference(overrides: Partial<IngredientWeightReference>): IngredientWeightReference {
  return {
    ingredient: 'Test',
    category: 'Sugars & syrups',
    referenceAmount: 1,
    referenceUnit: 'cup',
    referenceGrams: 213,
    matchPhrases: [],
    ...overrides,
  };
}

describe('formatMeasure', () => {
  it('shows fractions and units the way the chart does', () => {
    expect(formatReferenceVolume(buildReference({ referenceAmount: 0.25 }))).toBe('¼ cup');
    expect(
      formatReferenceVolume(buildReference({ referenceAmount: 8, referenceUnit: 'tbsp' })),
    ).toBe('8 tbsp');
    expect(formatReferenceVolume(buildReference({ referenceUnit: 'each' }))).toBe('1 large');
  });

  it('shows grams, a range when the chart gives one, and ounces', () => {
    expect(formatReferenceGrams(buildReference({}))).toBe('213 g');
    expect(formatReferenceGrams(buildReference({ referenceGramsLabel: '30 to 35' }))).toBe(
      '30 to 35 g',
    );
    expect(formatReferenceOunces(buildReference({}))).toBe('7.5 oz');
  });

  it('works out grams per cup for comparison', () => {
    expect(
      calculateGramsPerCup(
        buildReference({ referenceAmount: 8, referenceUnit: 'tbsp', referenceGrams: 113 }),
      ),
    ).toBe(226);
    expect(calculateGramsPerCup(buildReference({ referenceUnit: 'each' }))).toBeNull();
  });
});
