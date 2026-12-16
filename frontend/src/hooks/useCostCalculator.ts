import { useMemo, useState } from 'react';
import { DEFAULT_BATCH_SETTINGS, EMPTY_INGREDIENT_ROW } from '../constants/calculator';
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

  function lookUpKrogerPrices(ingredientsToPrice: readonly IngredientRow[], locationId: string) {
    for (const ingredient of ingredientsToPrice) {
      const searchTerm = (ingredient.groceryProductSearchTerm || ingredient.name).trim();
      if (searchTerm.length < 2) continue;

      transformIngredient(ingredient.id, (currentIngredient) => ({
        ...currentIngredient,
        krogerLookupStatus: 'searching',
      }));
      searchKrogerProducts(searchTerm, locationId)
        .then((products) =>
          transformIngredient(ingredient.id, (currentIngredient) =>
            applyKrogerSearchResults(currentIngredient, products),
          ),
        )
        .catch(() =>
          transformIngredient(ingredient.id, (currentIngredient) => ({
            ...currentIngredient,
            krogerLookupStatus: 'failed',
          })),
        );
    }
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
