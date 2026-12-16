import { describe, expect, it } from 'vitest';
import {
  calculateReferenceGrams,
  findIngredientWeightReference,
} from '../../shared/ingredientWeightLookup.js';
import { INGREDIENT_WEIGHTS_BY_KEY } from '../src/config/ingredientWeights.js';

const ingredientWeights = Object.values(INGREDIENT_WEIGHTS_BY_KEY);

const KING_ARTHUR_CHART_VALUES_CHECKED_2026_12_16: Record<string, [number, string, number]> = {
  'all-purpose-flour': [1, 'cup', 120],
  'bread-flour': [1, 'cup', 120],
  'cake-flour': [1, 'cup', 120],
  'pastry-flour': [1, 'cup', 106],
  'whole-wheat-flour': [1, 'cup', 113],
  'whole-wheat-pastry-flour': [1, 'cup', 96],
  'almond-flour': [1, 'cup', 96],
  cornstarch: [0.25, 'cup', 28],
  cornmeal: [1, 'cup', 138],
  'granulated-sugar': [1, 'cup', 198],
  'brown-sugar': [1, 'cup', 213],
  'confectioners-sugar': [1, 'cup', 113],
  honey: [1, 'tbsp', 21],
  molasses: [0.25, 'cup', 85],
  'maple-syrup': [0.5, 'cup', 156],
  'corn-syrup': [1, 'cup', 312],
  milk: [1, 'cup', 227],
  buttermilk: [1, 'cup', 227],
  cream: [1, 'cup', 227],
  'sour-cream': [1, 'cup', 227],
  'cream-cheese': [1, 'cup', 227],
  yogurt: [1, 'cup', 227],
  egg: [1, 'each', 50],
  'egg-white': [1, 'each', 32.5],
  'egg-yolk': [1, 'each', 14],
  butter: [8, 'tbsp', 113],
  'vegetable-oil': [1, 'cup', 198],
  'peanut-butter': [0.5, 'cup', 135],
  salt: [1, 'tbsp', 18],
  'kosher-salt-diamond-crystal': [1, 'tbsp', 8],
  'kosher-salt-morton': [1, 'tbsp', 16],
  'baking-powder': [1, 'tsp', 4],
  'baking-soda': [0.5, 'tsp', 3],
  'instant-yeast': [2, 'tsp', 6],
  'vanilla-extract': [1, 'tbsp', 14],
  'chocolate-chips': [1, 'cup', 170],
  oats: [1, 'cup', 89],
  raisins: [1, 'cup', 149],
  walnuts: [1, 'cup', 113],
  pecans: [0.5, 'cup', 57],
  'coconut-unsweetened': [1, 'cup', 53],
  'coconut-sweetened': [1, 'cup', 85],
  water: [1, 'cup', 227],
};

describe('ingredient weight reference', () => {
  it('matches every value checked against the King Arthur chart', () => {
    const storedValues = Object.fromEntries(
      Object.entries(INGREDIENT_WEIGHTS_BY_KEY).map(([ingredientKey, ingredientWeight]) => [
        ingredientKey,
        [
          ingredientWeight.referenceAmount,
          ingredientWeight.referenceUnit,
          ingredientWeight.referenceGrams,
        ],
      ]),
    );
    expect(storedValues).toEqual(KING_ARTHUR_CHART_VALUES_CHECKED_2026_12_16);
  });

  it.each([
    ['Light brown sugar', 'brown-sugar'],
    ['King Arthur all-purpose flour', 'all-purpose-flour'],
    ['Kerrygold unsalted butter', 'butter'],
    ['Whole milk', 'milk'],
    ['Buttermilk', 'buttermilk'],
    ['Cream cheese, softened', 'cream-cheese'],
    ['Large eggs', 'egg'],
    ['Egg whites', 'egg-white'],
    ["Confectioners' sugar", 'confectioners-sugar'],
    ['Light corn syrup', 'corn-syrup'],
    ['Kosher salt', 'kosher-salt-diamond-crystal'],
    ["Morton's kosher salt", 'kosher-salt-morton'],
    ['Old-fashioned rolled oats', 'oats'],
  ])('matches "%s" to %s', (ingredientName, expectedKey) => {
    expect(findIngredientWeightReference(ingredientName, ingredientWeights)).toBe(
      INGREDIENT_WEIGHTS_BY_KEY[expectedKey],
    );
  });

  it.each(['Cardamom seeds', 'Cream of tartar', 'Coconut oil'])(
    'leaves "%s" unmatched so the AI estimate is used',
    (ingredientName) => {
      expect(findIngredientWeightReference(ingredientName, ingredientWeights)).toBeNull();
    },
  );

  it.each(['Coconut milk', 'Oat milk'])(
    'treats "%s" as milk, not coconut or oats',
    (ingredientName) => {
      expect(findIngredientWeightReference(ingredientName, ingredientWeights)).toBe(
        INGREDIENT_WEIGHTS_BY_KEY['milk'],
      );
    },
  );
});

describe('calculateReferenceGrams', () => {
  it('converts recipe amounts with the reference weights', () => {
    const brownSugar = INGREDIENT_WEIGHTS_BY_KEY['brown-sugar']!;
    const butter = INGREDIENT_WEIGHTS_BY_KEY['butter']!;
    const egg = INGREDIENT_WEIGHTS_BY_KEY['egg']!;
    expect(calculateReferenceGrams(brownSugar, 0.25, 'cup')).toBeCloseTo(53.25);
    expect(calculateReferenceGrams(butter, 14, 'tbsp')).toBeCloseTo(197.75);
    expect(calculateReferenceGrams(butter, 1, 'cup')).toBeCloseTo(226, 0);
    expect(calculateReferenceGrams(egg, 2, 'each')).toBe(100);
  });

  it('does not estimate amounts that are already weights or a different kind of unit', () => {
    const brownSugar = INGREDIENT_WEIGHTS_BY_KEY['brown-sugar']!;
    expect(calculateReferenceGrams(brownSugar, 100, 'g')).toBeNull();
    expect(calculateReferenceGrams(brownSugar, 2, 'each')).toBeNull();
  });
});
