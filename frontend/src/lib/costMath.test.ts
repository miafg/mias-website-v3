import { describe, expect, it } from 'vitest';
import type { BatchSettings, IngredientRow } from '../types/calculator';
import { calculateBatchTotals, calculateIngredientCost } from './costMath';

function buildIngredient(overrides: Partial<IngredientRow>): IngredientRow {
  return {
    id: 'test',
    name: 'Test ingredient',
    amount: '1',
    unit: 'cup',
    estimatedGrams: '',
    gramsPerMillilitreOrItem: null,
    packageSize: '1',
    packageUnit: 'cup',
    packagePrice: '1',
    groceryProductSearchTerm: '',
    preferredBrand: '',
    krogerLookupStatus: 'not-searched',
    krogerProducts: [],
    selectedKrogerProductId: null,
    isPriceEnteredByUser: false,
    ...overrides,
  };
}

const noExtrasSettings: BatchSettings = {
  itemsPerBatch: '',
  laborHours: '',
  hourlyRate: '',
  overheadMode: 'flat',
  overheadValue: '',
  markupPercent: 0,
};

describe('calculateIngredientCost', () => {
  it('prices an ingredient measured in the same unit family as its package', () => {
    const butter = buildIngredient({
      amount: '7',
      unit: 'oz',
      packageSize: '1',
      packageUnit: 'lb',
      packagePrice: '4.80',
    });
    const butterCost = calculateIngredientCost(butter);
    expect(butterCost.status).toBe('priced');
    if (butterCost.status === 'priced') expect(butterCost.cost).toBeCloseTo(2.1, 2);
  });

  it('uses the estimated weight to price cups of an ingredient sold by the pound', () => {
    const flour = buildIngredient({
      amount: '3.33',
      unit: 'cup',
      estimatedGrams: '400',
      packageSize: '5',
      packageUnit: 'lb',
      packagePrice: '3.00',
    });
    const flourCost = calculateIngredientCost(flour);
    expect(flourCost.status).toBe('priced');
    if (flourCost.status === 'priced') expect(flourCost.cost).toBeCloseTo(0.529, 2);
  });

  it('asks for a weight estimate when cups must become pounds and none is given', () => {
    const flour = buildIngredient({ unit: 'cup', packageUnit: 'lb', estimatedGrams: '' });
    expect(calculateIngredientCost(flour)).toEqual({
      status: 'unpriced',
      problem: 'needs-weight-estimate',
    });
  });

  it('prices one egg from a dozen', () => {
    const egg = buildIngredient({
      amount: '1',
      unit: 'each',
      packageSize: '1',
      packageUnit: 'dozen',
      packagePrice: '3.60',
    });
    const eggCost = calculateIngredientCost(egg);
    if (eggCost.status === 'priced') expect(eggCost.cost).toBeCloseTo(0.3, 5);
    else throw new Error('expected egg to be priced');
  });

  it('flags units that cannot be converted', () => {
    const odd = buildIngredient({ unit: 'oz', packageUnit: 'each' });
    expect(calculateIngredientCost(odd)).toEqual({
      status: 'unpriced',
      problem: 'incompatible-units',
    });
  });

  it.each([
    [{ amount: '' }, 'missing-amount'],
    [{ packageSize: '' }, 'missing-package-size'],
    [{ packagePrice: '' }, 'missing-price'],
  ] as const)('reports %o as %s', (overrides, expectedProblem) => {
    expect(calculateIngredientCost(buildIngredient(overrides))).toEqual({
      status: 'unpriced',
      problem: expectedProblem,
    });
  });

  it('accepts prices typed with a dollar sign', () => {
    const cost = calculateIngredientCost(buildIngredient({ packagePrice: '$2.50' }));
    expect(cost).toEqual({ status: 'priced', cost: 2.5 });
  });
});

describe('calculateBatchTotals', () => {
  const twoIngredients = [
    buildIngredient({ id: 'a', packagePrice: '6' }),
    buildIngredient({ id: 'b', packagePrice: '4' }),
  ];

  it('adds labor, flat overhead and markup, then divides by items per batch', () => {
    const totals = calculateBatchTotals(twoIngredients, {
      itemsPerBatch: '12',
      laborHours: '1.5',
      hourlyRate: '$20',
      overheadMode: 'flat',
      overheadValue: '2',
      markupPercent: 50,
    });
    expect(totals.ingredientsCost).toBe(10);
    expect(totals.laborCost).toBe(30);
    expect(totals.overheadCost).toBe(2);
    expect(totals.batchTotal).toBe(42);
    expect(totals.breakEvenPerItem).toBeCloseTo(3.5);
    expect(totals.sellPricePerItem).toBeCloseTo(5.25);
    expect(totals.profitPerItem).toBeCloseTo(1.75);
    expect(totals.batchProfit).toBeCloseTo(21);
  });

  it('applies percentage overhead to the ingredient cost only', () => {
    const totals = calculateBatchTotals(twoIngredients, {
      ...noExtrasSettings,
      overheadMode: 'percent',
      overheadValue: '15%',
    });
    expect(totals.overheadCost).toBeCloseTo(1.5);
  });

  it('leaves per-item figures empty until items per batch is set', () => {
    const totals = calculateBatchTotals(twoIngredients, noExtrasSettings);
    expect(totals.batchTotal).toBe(10);
    expect(totals.breakEvenPerItem).toBeNull();
    expect(totals.sellPricePerItem).toBeNull();
    expect(totals.batchProfit).toBe(0);
  });

  it('counts unpriced ingredients and leaves them out of the total', () => {
    const totals = calculateBatchTotals(
      [...twoIngredients, buildIngredient({ id: 'c', packagePrice: '' })],
      noExtrasSettings,
    );
    expect(totals.ingredientsCost).toBe(10);
    expect(totals.unpricedIngredientCount).toBe(1);
  });
});
