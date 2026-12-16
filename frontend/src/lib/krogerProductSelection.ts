import type { KrogerProduct, ParsedIngredient } from '../../../shared/apiTypes';
import { UNIT_DEFINITIONS, type UnitName } from '../../../shared/units';
import type { IngredientRow, IngredientRowInput } from '../types/calculator';
import { calculateIngredientCost } from './costMath';
import { formatCurrency } from './formatCurrency';
import { parsePackageSize } from './parsePackageSize';

const MINIMUM_SEARCH_WORD_LENGTH = 2;

function splitIntoSearchWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((searchWord) => searchWord.length >= MINIMUM_SEARCH_WORD_LENGTH);
}

function productMatchesAllWords(product: KrogerProduct, requiredWords: readonly string[]): boolean {
  const productWords = new Set(
    splitIntoSearchWords(`${product.brand ?? ''} ${product.description}`),
  );
  return requiredWords.every((requiredWord) => productWords.has(requiredWord));
}

function calculateRecipeCostWithProduct(
  ingredient: IngredientRow,
  product: KrogerProduct,
): number | null {
  const parsedPackageSize = parsePackageSize(product.sizeText);
  if (!parsedPackageSize || product.currentPrice === null) return null;
  const ingredientCost = calculateIngredientCost({
    ...ingredient,
    packageSize: String(parsedPackageSize.size),
    packageUnit: parsedPackageSize.unit,
    packagePrice: String(product.currentPrice),
  });
  return ingredientCost.status === 'priced' ? ingredientCost.cost : null;
}

function findCheapest<Candidate>(
  candidates: readonly Candidate[],
  readPrice: (candidate: Candidate) => number | null,
): Candidate | null {
  let cheapestCandidate: Candidate | null = null;
  let cheapestPrice = Number.POSITIVE_INFINITY;
  for (const candidate of candidates) {
    const candidatePrice = readPrice(candidate);
    if (candidatePrice !== null && candidatePrice < cheapestPrice) {
      cheapestCandidate = candidate;
      cheapestPrice = candidatePrice;
    }
  }
  return cheapestCandidate;
}

export function chooseBestKrogerProduct(
  ingredient: IngredientRow,
  products: readonly KrogerProduct[],
): KrogerProduct | null {
  const pricedProducts = products.filter((product) => product.currentPrice !== null);
  const brandWords = splitIntoSearchWords(ingredient.preferredBrand);
  const productTypeWords = splitIntoSearchWords(
    ingredient.groceryProductSearchTerm || ingredient.name,
  ).filter((searchWord) => !brandWords.includes(searchWord));

  const matchingProducts = pricedProducts.filter((product) =>
    productMatchesAllWords(product, productTypeWords),
  );
  const relevantProducts = matchingProducts.length > 0 ? matchingProducts : pricedProducts;
  const preferredBrandProducts =
    brandWords.length > 0
      ? relevantProducts.filter((product) => productMatchesAllWords(product, brandWords))
      : [];
  const candidates = preferredBrandProducts.length > 0 ? preferredBrandProducts : relevantProducts;

  return (
    findCheapest(candidates, (product) => calculateRecipeCostWithProduct(ingredient, product)) ??
    findCheapest(candidates, (product) => product.currentPrice)
  );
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
): IngredientRow {
  const selectedProduct =
    ingredient.krogerProducts.find((product) => product.productId === productId) ?? null;
  if (!selectedProduct) return { ...ingredient, selectedKrogerProductId: null };

  const parsedPackageSize = parsePackageSize(selectedProduct.sizeText);
  const krogerPrice = selectedProduct.currentPrice;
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
    krogerProducts: products,
    krogerLookupStatus: products.length > 0 ? 'found' : 'no-match',
    selectedKrogerProductId: null,
  };
  const bestProduct = chooseBestKrogerProduct(ingredientWithProducts, products);
  return bestProduct
    ? selectKrogerProduct(ingredientWithProducts, bestProduct.productId)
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
