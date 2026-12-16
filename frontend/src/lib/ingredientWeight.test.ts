import { describe, expect, it } from 'vitest';
import type { IngredientRowInput } from '../types/calculator';
import { applyIngredientChanges, createIngredientRow } from './ingredientWeight';

const flourInput: IngredientRowInput = {
  name: 'All-purpose flour',
  amount: '3.33',
  unit: 'cup',
  estimatedGrams: '400',
  packageSize: '5',
  packageUnit: 'lb',
  packagePrice: '',
  groceryProductSearchTerm: 'all purpose flour',
  preferredBrand: '',
};

describe('applyIngredientChanges', () => {
  it('updates the grams when the amount changes', () => {
    const flour = createIngredientRow(flourInput);
    const updatedFlour = applyIngredientChanges(flour, { amount: '1' });
    expect(Number(updatedFlour.estimatedGrams)).toBeCloseTo(120, -1);
  });

  it('updates the amount when the grams change', () => {
    const flour = createIngredientRow(flourInput);
    const updatedFlour = applyIngredientChanges(flour, { estimatedGrams: '200' });
    expect(Number(updatedFlour.amount)).toBeCloseTo(3.33 / 2, 1);
  });

  it('converts the amount when switching between volume units, keeping the weight', () => {
    const flour = createIngredientRow({ ...flourInput, amount: '1', estimatedGrams: '120' });
    const flourInTablespoons = applyIngredientChanges(flour, { unit: 'tbsp' });
    expect(flourInTablespoons.amount).toBe('16');
    expect(flourInTablespoons.estimatedGrams).toBe('120');
  });

  it('converts cups to grams and back using the estimated weight', () => {
    const flour = createIngredientRow(flourInput);
    const flourInGrams = applyIngredientChanges(flour, { unit: 'g' });
    expect(Number(flourInGrams.amount)).toBeCloseTo(400, 0);
    const flourInOunces = applyIngredientChanges(flourInGrams, { unit: 'oz' });
    expect(Number(flourInOunces.amount)).toBeCloseTo(14.11, 1);
    const flourBackInCups = applyIngredientChanges(flourInOunces, { unit: 'cup' });
    expect(Number(flourBackInCups.amount)).toBeCloseTo(3.33, 1);
  });

  it('leaves the amount alone when switching to a weight without an estimate', () => {
    const blankFlour = createIngredientRow({ ...flourInput, estimatedGrams: '' });
    expect(applyIngredientChanges(blankFlour, { unit: 'g' }).amount).toBe('3.33');
  });

  it('learns the weight per unit from the first amount and grams typed into a new row', () => {
    const blankRow = createIngredientRow({ ...flourInput, amount: '', estimatedGrams: '' });
    const withAmount = applyIngredientChanges(blankRow, { amount: '2' });
    const withGrams = applyIngredientChanges(withAmount, { estimatedGrams: '240' });
    expect(withGrams.amount).toBe('2');
    const doubled = applyIngredientChanges(withGrams, { amount: '4' });
    expect(doubled.estimatedGrams).toBe('480');
  });

  it('leaves the amount alone when the grams box is cleared', () => {
    const flour = createIngredientRow(flourInput);
    expect(applyIngredientChanges(flour, { estimatedGrams: '' }).amount).toBe('3.33');
  });

  it('passes other changes straight through', () => {
    const flour = createIngredientRow(flourInput);
    expect(applyIngredientChanges(flour, { packagePrice: '3.00' }).packagePrice).toBe('3.00');
  });

  it('fills in the weight from the reference chart when a hand-added ingredient is named', () => {
    const referenceWeights = [
      {
        ingredient: 'Brown sugar (light or dark, packed)',
        category: 'Sugars & syrups' as const,
        referenceAmount: 1,
        referenceUnit: 'cup' as const,
        referenceGrams: 213,
        matchPhrases: ['brown sugar'],
      },
    ];
    const blankRow = createIngredientRow({
      ...flourInput,
      name: '',
      amount: '0.25',
      estimatedGrams: '',
    });
    const namedRow = applyIngredientChanges(
      blankRow,
      { name: 'Light brown sugar' },
      referenceWeights,
    );
    expect(namedRow.estimatedGrams).toBe('53');
    const doubledRow = applyIngredientChanges(namedRow, { amount: '0.5' }, referenceWeights);
    expect(doubledRow.estimatedGrams).toBe('107');
  });
});
