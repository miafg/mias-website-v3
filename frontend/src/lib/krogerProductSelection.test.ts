import { describe, expect, it } from 'vitest';
import type { KrogerProduct } from '../../../shared/apiTypes';
import type { IngredientRowInput } from '../types/calculator';
import { applyIngredientChanges, createIngredientRow } from './ingredientWeight';
import {
  applyKrogerSearchResults,
  chooseBestKrogerProduct,
  rankKrogerProductsForIngredient,
  describeKrogerProduct,
  restoreKrogerPrice,
  selectKrogerProduct,
  toIngredientRowInput,
} from './krogerProductSelection';

const flourInput: IngredientRowInput = {
  name: 'All-purpose flour',
  amount: '3.33',
  unit: 'cup',
  estimatedGrams: '400',
  packageSize: '',
  packageUnit: 'lb',
  packagePrice: '',
  groceryProductSearchTerm: 'all purpose flour',
  preferredBrand: '',
};

function buildProduct(overrides: Partial<KrogerProduct>): KrogerProduct {
  return {
    productId: 'flour-5lb',
    description: 'Kroger All Purpose Flour',
    brand: 'Kroger',
    sizeText: '5 lb',
    currentPrice: 2.99,
    regularPrice: 3.29,
    isOnSale: true,
    imageUrl: null,
    ...overrides,
  };
}

describe('chooseBestKrogerProduct', () => {
  const smallBag = buildProduct({ productId: 'small-bag', sizeText: '2 lb', currentPrice: 2.49 });
  const largeBag = buildProduct({ productId: 'large-bag', sizeText: '5 lb', currentPrice: 3.29 });
  const premiumBag = buildProduct({
    productId: 'king-arthur',
    brand: 'King Arthur',
    description: 'King Arthur Unbleached All Purpose Flour',
    sizeText: '5 lb',
    currentPrice: 6.99,
  });

  it('picks the product that makes the recipe cheapest, not the lowest shelf price', () => {
    const flour = createIngredientRow(flourInput);
    expect(chooseBestKrogerProduct(flour, [smallBag, premiumBag, largeBag])?.productId).toBe(
      'large-bag',
    );
  });

  it('prefers the brand named in the recipe even when it costs more', () => {
    const flour = createIngredientRow({
      ...flourInput,
      preferredBrand: 'King Arthur',
      groceryProductSearchTerm: 'king arthur all purpose flour',
    });
    expect(chooseBestKrogerProduct(flour, [smallBag, largeBag, premiumBag])?.productId).toBe(
      'king-arthur',
    );
  });

  it('falls back to the cheapest option when the preferred brand is not sold there', () => {
    const flour = createIngredientRow({ ...flourInput, preferredBrand: 'Bob’s Red Mill' });
    expect(chooseBestKrogerProduct(flour, [smallBag, largeBag])?.productId).toBe('large-bag');
  });

  it('ignores cheaper products that are not what the recipe asked for', () => {
    const butter = createIngredientRow({
      ...flourInput,
      name: 'Unsalted butter',
      amount: '1',
      unit: 'lb',
      estimatedGrams: '',
      groceryProductSearchTerm: 'unsalted butter',
    });
    const peanutButter = buildProduct({
      productId: 'peanut-butter',
      brand: 'Jif',
      description: 'Jif Creamy Peanut Butter',
      sizeText: '40 oz',
      currentPrice: 4.99,
    });
    const realButter = buildProduct({
      productId: 'unsalted-butter',
      brand: 'Kroger',
      description: 'Kroger Unsalted Butter Sticks',
      sizeText: '16 oz',
      currentPrice: 4.79,
    });
    expect(chooseBestKrogerProduct(butter, [peanutButter, realButter])?.productId).toBe(
      'unsalted-butter',
    );
  });

  it('uses the shelf price when no package size can be read', () => {
    const flour = createIngredientRow(flourInput);
    const products = [
      buildProduct({ productId: 'pricier', sizeText: null, currentPrice: 4 }),
      buildProduct({ productId: 'cheaper', sizeText: null, currentPrice: 3 }),
    ];
    expect(chooseBestKrogerProduct(flour, products)?.productId).toBe('cheaper');
  });
});

describe('rankKrogerProductsForIngredient', () => {
  const cardamomInput = {
    ...flourInput,
    name: 'Cardamom seeds',
    amount: '5',
    unit: 'tsp' as const,
    estimatedGrams: '10',
    groceryProductSearchTerm: 'cardamom',
  };
  const groundCardamom = buildProduct({
    productId: 'ground-cardamom',
    brand: 'Simple Truth Organic',
    description: 'Simple Truth Organic® Ground Cardamom Powder',
    sizeText: '1.41 oz',
    currentPrice: 6.99,
  });
  const cardamomShaker = buildProduct({
    productId: 'cardamom-shaker',
    brand: 'Private Selection',
    description: 'Private Selection® Ground Cardamom Shaker',
    sizeText: '2.01 oz',
    currentPrice: 6.99,
  });
  const cheeseWithCardamom = buildProduct({
    productId: 'cheese',
    brand: 'Ski Queen',
    description: 'Ski Queen Slices with Cardamom - Base',
    sizeText: '4.6 oz',
    currentPrice: 7.99,
  });
  const flavoredCoffee = buildProduct({
    productId: 'coffee',
    brand: 'Kroger',
    description: 'Kroger Cardamom Flavored Ground Coffee',
    sizeText: '12 oz',
    currentPrice: 5.99,
  });

  it('hides products that only contain the ingredient, cheapest for the recipe first', () => {
    const cardamom = createIngredientRow(cardamomInput);
    const rankedProducts = rankKrogerProductsForIngredient(cardamom, [
      cheeseWithCardamom,
      groundCardamom,
      flavoredCoffee,
      cardamomShaker,
    ]);
    expect(rankedProducts.map((product) => product.productId)).toEqual([
      'cardamom-shaker',
      'ground-cardamom',
    ]);
  });

  it('falls back to products that mention the ingredient when nothing else matches', () => {
    const cardamom = createIngredientRow(cardamomInput);
    const rankedProducts = rankKrogerProductsForIngredient(cardamom, [cheeseWithCardamom]);
    expect(rankedProducts.map((product) => product.productId)).toEqual(['cheese']);
  });

  it('skips products where the ingredient only describes something else', () => {
    const cinnamon = createIngredientRow({
      ...cardamomInput,
      name: 'Simple Truth Organic cinnamon',
      amount: '1',
      estimatedGrams: '2.6',
      groceryProductSearchTerm: 'simple truth organic cinnamon',
      preferredBrand: 'Simple Truth',
    });
    const products = [
      buildProduct({
        productId: 'applesauce',
        brand: 'Simple Truth Organic',
        description: 'Simple Truth Organic® Cinnamon Applesauce Cups',
        sizeText: '6 ct / 4 oz',
        currentPrice: 3.99,
      }),
      buildProduct({
        productId: 'cookies',
        brand: 'Simple Truth',
        description: 'Simple Truth® Cinnamon Breakfast Cookies',
        sizeText: '5 ct / 1.76 oz',
        currentPrice: 3.29,
      }),
      buildProduct({
        productId: 'saigon-cinnamon',
        brand: 'Simple Truth Organic',
        description: 'Simple Truth Organic® Ground Saigon Cinnamon',
        sizeText: '1.45 oz',
        currentPrice: 3.99,
      }),
      buildProduct({
        productId: 'cinnamon-sticks',
        brand: 'Simple Truth Organic',
        description: 'Simple Truth Organic® Cinnamon Sticks',
        sizeText: '1.1 oz',
        currentPrice: 5.49,
      }),
    ];
    expect(
      rankKrogerProductsForIngredient(cinnamon, products).map((product) => product.productId),
    ).toEqual(['saigon-cinnamon', 'cinnamon-sticks']);
    expect(chooseBestKrogerProduct(cinnamon, products)?.productId).toBe('saigon-cinnamon');
  });

  it('matches singular and plural words', () => {
    const egg = createIngredientRow({
      ...flourInput,
      name: 'Large egg',
      amount: '1',
      unit: 'each',
      estimatedGrams: '',
      groceryProductSearchTerm: 'large eggs',
    });
    const dozenEggs = buildProduct({
      productId: 'eggs',
      description: 'Kroger Grade A Large Egg',
      sizeText: '12 ct',
      currentPrice: 3.49,
    });
    const eggNoodles = buildProduct({
      productId: 'noodles',
      description: 'Kroger Wide Egg Noodles',
      sizeText: '12 oz',
      currentPrice: 1.99,
    });
    expect(rankKrogerProductsForIngredient(egg, [eggNoodles, dozenEggs])[0]?.productId).toBe(
      'eggs',
    );
  });
});

describe('applyKrogerSearchResults', () => {
  it('selects the best priced product and fills package size and price', () => {
    const flour = createIngredientRow(flourInput);
    const updatedFlour = applyKrogerSearchResults(flour, [
      buildProduct({ productId: 'no-price', currentPrice: null, sizeText: '2 lb' }),
      buildProduct({}),
    ]);
    expect(updatedFlour.krogerLookupStatus).toBe('found');
    expect(updatedFlour.selectedKrogerProductId).toBe('flour-5lb');
    expect(updatedFlour.packageSize).toBe('5');
    expect(updatedFlour.packageUnit).toBe('lb');
    expect(updatedFlour.packagePrice).toBe('2.99');
  });

  it('prices eggs per egg even when the package also lists a weight', () => {
    const eggs = createIngredientRow({
      ...flourInput,
      name: 'Eggs',
      amount: '50',
      unit: 'g',
      estimatedGrams: '50',
      groceryProductSearchTerm: 'eggs',
    });
    const updatedEggs = applyKrogerSearchResults(eggs, [
      buildProduct({
        productId: 'eggs-18',
        description: 'Simple Truth Large Brown Eggs',
        sizeText: '18 ct / 36 oz',
        currentPrice: 5.49,
      }),
    ]);
    expect(updatedEggs.packageSize).toBe('18');
    expect(updatedEggs.packageUnit).toBe('each');
  });

  it('marks the ingredient as having no match when Kroger returns nothing', () => {
    const updatedFlour = applyKrogerSearchResults(createIngredientRow(flourInput), []);
    expect(updatedFlour.krogerLookupStatus).toBe('no-match');
    expect(updatedFlour.selectedKrogerProductId).toBeNull();
  });

  it('keeps a price the user typed when products load or change', () => {
    const flourWithUserPrice = applyIngredientChanges(createIngredientRow(flourInput), {
      packagePrice: '4.50',
    });
    const updatedFlour = applyKrogerSearchResults(flourWithUserPrice, [buildProduct({})]);
    expect(updatedFlour.packagePrice).toBe('4.50');
    expect(updatedFlour.packageSize).toBe('5');
  });
});

describe('selectKrogerProduct and restoreKrogerPrice', () => {
  it('switches to another product and its package size', () => {
    const flour = applyKrogerSearchResults(createIngredientRow(flourInput), [
      buildProduct({}),
      buildProduct({ productId: 'flour-10lb', sizeText: '10 lb', currentPrice: 5.49 }),
    ]);
    const switchedFlour = selectKrogerProduct(flour, 'flour-10lb');
    expect(switchedFlour.packageSize).toBe('10');
    expect(switchedFlour.packagePrice).toBe('5.49');
  });

  it('fills the size and price of a product the user picks, replacing a typed price', () => {
    const flour = applyKrogerSearchResults(createIngredientRow(flourInput), [
      buildProduct({}),
      buildProduct({ productId: 'flour-10lb', sizeText: '10 lb', currentPrice: 5.49 }),
    ]);
    const flourWithUserPrice = applyIngredientChanges(selectKrogerProduct(flour, null), {
      packagePrice: '4.50',
      packageSize: '3',
    });
    const pickedFlour = selectKrogerProduct(flourWithUserPrice, 'flour-10lb');
    expect(pickedFlour.packageSize).toBe('10');
    expect(pickedFlour.packageUnit).toBe('lb');
    expect(pickedFlour.packagePrice).toBe('5.49');
    expect(pickedFlour.isPriceEnteredByUser).toBe(false);
  });

  it('clears the selection and the price when the user picks no product', () => {
    const flour = applyKrogerSearchResults(createIngredientRow(flourInput), [buildProduct({})]);
    const flourWithoutProduct = selectKrogerProduct(flour, null);
    expect(flourWithoutProduct.selectedKrogerProductId).toBeNull();
    expect(flourWithoutProduct.packagePrice).toBe('');
    expect(flourWithoutProduct.packageSize).toBe('5');
  });

  it("goes back to Kroger's price after the user typed their own", () => {
    const flour = applyKrogerSearchResults(createIngredientRow(flourInput), [buildProduct({})]);
    const flourWithUserPrice = applyIngredientChanges(flour, { packagePrice: '4.50' });
    const restoredFlour = restoreKrogerPrice(flourWithUserPrice);
    expect(restoredFlour.packagePrice).toBe('2.99');
    expect(restoredFlour.isPriceEnteredByUser).toBe(false);
  });
});

describe('toIngredientRowInput', () => {
  it('turns a parsed ingredient into a row with a sensible package unit guess', () => {
    expect(
      toIngredientRowInput({
        name: 'Large egg',
        amount: 1,
        unit: 'each',
        estimatedGrams: 50.4,
        groceryProductSearchTerm: 'large eggs',
        preferredBrand: null,
      }),
    ).toMatchObject({ amount: '1', estimatedGrams: '50', packageUnit: 'each' });
  });
});

describe('describeKrogerProduct', () => {
  it('lists the description, size and price', () => {
    expect(describeKrogerProduct(buildProduct({}))).toBe('Kroger All Purpose Flour · 5 lb · $2.99');
    expect(describeKrogerProduct(buildProduct({ currentPrice: null }))).toContain('no price');
  });
});
