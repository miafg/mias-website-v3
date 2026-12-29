import type { KrogerProduct, ParsedIngredient } from '../../../shared/apiTypes';
import { UNIT_DEFINITIONS, type UnitName } from '../../../shared/units';
import type { IngredientRow, IngredientRowInput } from '../types/calculator';
import { calculateIngredientCost } from './costMath';
import { formatCurrency } from './formatCurrency';
import { parsePackageSize } from './parsePackageSize';
import {
  ADD_IN_MARKER_WORDS,
  EGG_NAME_PATTERN,
  FLAVOR_ONLY_MARKER_WORDS,
  WORDS_ALLOWED_AFTER_INGREDIENT_NAME,
  MINIMUM_SEARCH_WORD_LENGTH,
} from '../constants/productMatching';

function toSingularWord(word: string): string {
  return word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word;
}

function splitIntoSearchWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((searchWord) => searchWord.length >= MINIMUM_SEARCH_WORD_LENGTH)
    .map(toSingularWord);
}

function splitProductNameIntoWords(product: KrogerProduct): string[] {
  return `${product.brand ?? ''} ${product.description}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(toSingularWord);
}

function containsAllWords(words: readonly string[], requiredWords: readonly string[]): boolean {
  const wordSet = new Set(words);
  return requiredWords.every((requiredWord) => wordSet.has(requiredWord));
}

function isProductTheIngredientItself(
  productNameWords: readonly string[],
  productTypeWords: readonly string[],
): boolean {
  const addInMarkerIndex = productNameWords.findIndex((word) =>
    (ADD_IN_MARKER_WORDS as readonly string[]).includes(word),
  );
  const mainNameWords =
    addInMarkerIndex === -1 ? productNameWords : productNameWords.slice(0, addInMarkerIndex);
  const isOnlyFlavoredWithIngredient = productNameWords.some(
    (word) =>
      (FLAVOR_ONLY_MARKER_WORDS as readonly string[]).includes(word) &&
      !productTypeWords.includes(word),
  );
  const lastIngredientWordIndex = mainNameWords.findLastIndex((word) =>
    productTypeWords.includes(word),
  );
  const isIngredientTheLastNameWord = mainNameWords
    .slice(lastIngredientWordIndex + 1)
    .every(
      (word) =>
        /^\d/.test(word) ||
        (WORDS_ALLOWED_AFTER_INGREDIENT_NAME as readonly string[]).includes(word),
    );
  return (
    containsAllWords(mainNameWords, productTypeWords) &&
    isIngredientTheLastNameWord &&
    !isOnlyFlavoredWithIngredient
  );
}

function isCountedIngredient(ingredient: IngredientRow): boolean {
  return (
    UNIT_DEFINITIONS[ingredient.unit].family === 'count' || EGG_NAME_PATTERN.test(ingredient.name)
  );
}

function calculateRecipeCostWithProduct(
  ingredient: IngredientRow,
  product: KrogerProduct,
): number | null {
  const parsedPackageSize = parsePackageSize(product.sizeText, isCountedIngredient(ingredient));
  if (!parsedPackageSize || product.currentPrice === null) return null;
  const ingredientCost = calculateIngredientCost({
    ...ingredient,
    packageSize: String(parsedPackageSize.size),
    packageUnit: parsedPackageSize.unit,
    packagePrice: String(product.currentPrice),
  });
  return ingredientCost.status === 'priced' ? ingredientCost.cost : null;
}

interface ProductWithRecipeCost {
  product: KrogerProduct;
  recipeCost: number | null;
}

function compareProductsForRecipe(
  firstProduct: ProductWithRecipeCost,
  secondProduct: ProductWithRecipeCost,
): number {
  const firstHasPrice = firstProduct.product.currentPrice !== null;
  const secondHasPrice = secondProduct.product.currentPrice !== null;
  if (firstHasPrice !== secondHasPrice) return firstHasPrice ? -1 : 1;

  const firstHasRecipeCost = firstProduct.recipeCost !== null;
  const secondHasRecipeCost = secondProduct.recipeCost !== null;
  if (firstHasRecipeCost !== secondHasRecipeCost) return firstHasRecipeCost ? -1 : 1;

  const firstComparablePrice = firstProduct.recipeCost ?? firstProduct.product.currentPrice ?? 0;
  const secondComparablePrice = secondProduct.recipeCost ?? secondProduct.product.currentPrice ?? 0;
  return firstComparablePrice - secondComparablePrice;
}

function getSearchWords(ingredient: IngredientRow): {
  brandWords: string[];
  productTypeWords: string[];
} {
  const brandWords = splitIntoSearchWords(ingredient.preferredBrand);
  const productTypeWords = splitIntoSearchWords(
    ingredient.groceryProductSearchTerm || ingredient.name,
  ).filter((searchWord) => !brandWords.includes(searchWord));
  return { brandWords, productTypeWords };
}

export function rankKrogerProductsForIngredient(
  ingredient: IngredientRow,
  products: readonly KrogerProduct[],
): KrogerProduct[] {
  const { productTypeWords } = getSearchWords(ingredient);
  const productsWithNameWords = products.map((product) => ({
    product,
    nameWords: splitProductNameIntoWords(product),
  }));

  const productsThatAreTheIngredient = productsWithNameWords.filter(({ nameWords }) =>
    isProductTheIngredientItself(nameWords, productTypeWords),
  );
  const productsMentioningTheIngredient = productsWithNameWords.filter(({ nameWords }) =>
    containsAllWords(nameWords, productTypeWords),
  );
  const relevantProducts = [
    productsThatAreTheIngredient,
    productsMentioningTheIngredient,
    productsWithNameWords,
  ].find((productGroup) => productGroup.length > 0);

  const rankedProducts: ProductWithRecipeCost[] = (relevantProducts ?? []).map(({ product }) => ({
    product,
    recipeCost: calculateRecipeCostWithProduct(ingredient, product),
  }));
  rankedProducts.sort(compareProductsForRecipe);
  return rankedProducts.map(({ product }) => product);
}

export function chooseBestKrogerProduct(
  ingredient: IngredientRow,
  products: readonly KrogerProduct[],
): KrogerProduct | null {
  const { brandWords } = getSearchWords(ingredient);
  const pricedRankedProducts = rankKrogerProductsForIngredient(ingredient, products).filter(
    (product) => product.currentPrice !== null,
  );
  const preferredBrandProduct =
    brandWords.length > 0
      ? pricedRankedProducts.find((product) =>
          containsAllWords(splitProductNameIntoWords(product), brandWords),
        )
      : undefined;
  return preferredBrandProduct ?? pricedRankedProducts[0] ?? null;
}

function choosePackageUnitGuess(recipeUnit: UnitName): UnitName {
  const recipeUnitFamily = UNIT_DEFINITIONS[recipeUnit].family;
  if (recipeUnitFamily === 'count') return 'each';
  if (recipeUnitFamily === 'mass') return 'oz';
  return 'lb';
}

export function toIngredientRowInput(parsedIngredient: ParsedIngredient): IngredientRowInput {
  return {
    name: parsedIngredient.name,
    amount: String(Number(parsedIngredient.amount.toFixed(2))),
    unit: parsedIngredient.unit,
    estimatedGrams:
      parsedIngredient.estimatedGrams === null
        ? ''
        : String(Math.round(parsedIngredient.estimatedGrams)),
    packageSize: '',
    packageUnit: choosePackageUnitGuess(parsedIngredient.unit),
    packagePrice: '',
    groceryProductSearchTerm: parsedIngredient.groceryProductSearchTerm,
    preferredBrand: parsedIngredient.preferredBrand ?? '',
  };
}

export function describeKrogerProduct(product: KrogerProduct): string {
  const productDetails = [product.description, product.sizeText].filter(Boolean).join(' · ');
  return product.currentPrice === null
    ? `${productDetails} · no price`
    : `${productDetails} · ${formatCurrency(product.currentPrice)}`;
}

export function findSelectedKrogerProduct(ingredient: IngredientRow): KrogerProduct | null {
  return (
    ingredient.krogerProducts.find(
      (product) => product.productId === ingredient.selectedKrogerProductId,
    ) ?? null
  );
}

export function selectKrogerProduct(
  ingredient: IngredientRow,
  productId: string | null,
  isChosenByUser = true,
): IngredientRow {
  const selectedProduct =
    ingredient.krogerProducts.find((product) => product.productId === productId) ?? null;
  if (!selectedProduct) {
    return {
      ...ingredient,
      selectedKrogerProductId: null,
      packagePrice: '',
      isPriceEnteredByUser: false,
    };
  }

  const parsedPackageSize = parsePackageSize(
    selectedProduct.sizeText,
    isCountedIngredient(ingredient),
  );
  const krogerPrice = selectedProduct.currentPrice;

  if (isChosenByUser) {
    return {
      ...ingredient,
      selectedKrogerProductId: selectedProduct.productId,
      packageSize: parsedPackageSize ? String(parsedPackageSize.size) : '',
      packageUnit: parsedPackageSize ? parsedPackageSize.unit : ingredient.packageUnit,
      packagePrice: krogerPrice === null ? '' : krogerPrice.toFixed(2),
      isPriceEnteredByUser: false,
    };
  }

  const shouldUseKrogerPrice = !ingredient.isPriceEnteredByUser && krogerPrice !== null;
  return {
    ...ingredient,
    selectedKrogerProductId: selectedProduct.productId,
    packageSize: parsedPackageSize ? String(parsedPackageSize.size) : ingredient.packageSize,
    packageUnit: parsedPackageSize ? parsedPackageSize.unit : ingredient.packageUnit,
    packagePrice: shouldUseKrogerPrice ? krogerPrice.toFixed(2) : ingredient.packagePrice,
  };
}

export function applyKrogerSearchResults(
  ingredient: IngredientRow,
  products: KrogerProduct[],
): IngredientRow {
  const ingredientWithProducts: IngredientRow = {
    ...ingredient,
    krogerProducts: rankKrogerProductsForIngredient(ingredient, products),
    krogerLookupStatus: products.length > 0 ? 'found' : 'no-match',
    selectedKrogerProductId: null,
  };
  const bestProduct = chooseBestKrogerProduct(ingredientWithProducts, products);
  return bestProduct
    ? selectKrogerProduct(ingredientWithProducts, bestProduct.productId, false)
    : ingredientWithProducts;
}

export function restoreKrogerPrice(ingredient: IngredientRow): IngredientRow {
  const selectedProduct = findSelectedKrogerProduct(ingredient);
  if (!selectedProduct || selectedProduct.currentPrice === null) return ingredient;
  return {
    ...ingredient,
    isPriceEnteredByUser: false,
    packagePrice: selectedProduct.currentPrice.toFixed(2),
  };
}
