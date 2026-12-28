import { useMemo, useState } from 'react';
import {
  DEFAULT_BATCH_SETTINGS,
  EMPTY_INGREDIENT_ROW,
  MINIMUM_PRODUCT_SEARCH_TERM_LENGTH,
} from '../constants/calculator';
import { searchKrogerProducts } from '../lib/apiClient';
import { calculateBatchTotals, calculateIngredientCost } from '../lib/costMath';
import { applyIngredientChanges, createIngredientRow } from '../lib/ingredientWeight';
import {
  applyKrogerSearchResults,
  restoreKrogerPrice,
  selectKrogerProduct,
} from '../lib/krogerProductSelection';
import type { IngredientWeightReference } from '../../../shared/ingredientWeightTypes';
import type { BatchSettings, IngredientRow, IngredientRowInput } from '../types/calculator';

export function useCostCalculator(ingredientWeights: readonly IngredientWeightReference[]) {
  const [ingredients, setIngredients] = useState<IngredientRow[]>([]);
  const [batchSettings, setBatchSettings] = useState<BatchSettings>(DEFAULT_BATCH_SETTINGS);
  const [isGettingPrices, setIsGettingPrices] = useState(false);

  const ingredientCostsById = useMemo(
    () =>
      new Map(
        ingredients.map((ingredient) => [ingredient.id, calculateIngredientCost(ingredient)]),
      ),
    [ingredients],
  );
  const batchTotals = useMemo(
    () => calculateBatchTotals(ingredients, batchSettings),
    [ingredients, batchSettings],
  );

  function transformIngredient(
    ingredientId: string,
    transform: (ingredient: IngredientRow) => IngredientRow,
  ) {
    setIngredients((currentIngredients) =>
      currentIngredients.map((ingredient) =>
        ingredient.id === ingredientId ? transform(ingredient) : ingredient,
      ),
    );
  }

  function updateIngredient(ingredientId: string, changes: Partial<IngredientRowInput>) {
    transformIngredient(ingredientId, (ingredient) =>
      applyIngredientChanges(ingredient, changes, ingredientWeights),
    );
  }

  function addEmptyIngredient() {
    setIngredients((currentIngredients) => [
      ...currentIngredients,
      createIngredientRow(EMPTY_INGREDIENT_ROW),
    ]);
  }

  function removeIngredient(ingredientId: string) {
    setIngredients((currentIngredients) =>
      currentIngredients.filter((ingredient) => ingredient.id !== ingredientId),
    );
  }

  function replaceIngredients(newIngredients: readonly IngredientRowInput[]): IngredientRow[] {
    const createdIngredients = newIngredients.map(createIngredientRow);
    setIngredients(createdIngredients);
    return createdIngredients;
  }

  async function lookUpKrogerPrices(
    ingredientsToPrice: readonly IngredientRow[],
    locationId: string,
  ): Promise<void> {
    const searchableIngredients = ingredientsToPrice
      .map((ingredient) => ({
        ingredient,
        searchTerm: (ingredient.groceryProductSearchTerm || ingredient.name).trim(),
      }))
      .filter(({ searchTerm }) => searchTerm.length >= MINIMUM_PRODUCT_SEARCH_TERM_LENGTH);
    if (searchableIngredients.length === 0) return;

    const searchedIngredientIds = new Set(
      searchableIngredients.map(({ ingredient }) => ingredient.id),
    );
    const isPricingSeveralIngredients = searchableIngredients.length > 1;
    if (isPricingSeveralIngredients) setIsGettingPrices(true);
    setIngredients((currentIngredients) =>
      currentIngredients.map((ingredient) =>
        searchedIngredientIds.has(ingredient.id)
          ? { ...ingredient, krogerLookupStatus: 'searching' }
          : ingredient,
      ),
    );

    const searchResults = await Promise.allSettled(
      searchableIngredients.map(({ searchTerm }) => searchKrogerProducts(searchTerm, locationId)),
    );
    const searchResultsById = new Map(
      searchableIngredients.map(({ ingredient }, index) => [ingredient.id, searchResults[index]]),
    );

    setIngredients((currentIngredients) =>
      currentIngredients.map((ingredient) => {
        const searchResult = searchResultsById.get(ingredient.id);
        if (!searchResult) return ingredient;
        return searchResult.status === 'fulfilled'
          ? applyKrogerSearchResults(ingredient, searchResult.value)
          : { ...ingredient, krogerLookupStatus: 'failed' };
      }),
    );
    if (isPricingSeveralIngredients) setIsGettingPrices(false);
  }

  function chooseKrogerProduct(ingredientId: string, productId: string | null) {
    transformIngredient(ingredientId, (ingredient) => selectKrogerProduct(ingredient, productId));
  }

  function restoreKrogerPriceFor(ingredientId: string) {
    transformIngredient(ingredientId, restoreKrogerPrice);
  }

  function updateBatchSettings(changes: Partial<BatchSettings>) {
    setBatchSettings((currentSettings) => ({ ...currentSettings, ...changes }));
  }

  return {
    ingredients,
    isGettingPrices,
    ingredientCostsById,
    batchSettings,
    batchTotals,
    updateIngredient,
    addEmptyIngredient,
    removeIngredient,
    replaceIngredients,
    lookUpKrogerPrices,
    chooseKrogerProduct,
    restoreKrogerPriceFor,
    updateBatchSettings,
  };
}
