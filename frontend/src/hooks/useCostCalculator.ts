import { useMemo, useState } from 'react';
import { DEFAULT_BATCH_SETTINGS, EMPTY_INGREDIENT_ROW } from '../constants/calculator';
import { calculateBatchTotals, calculateIngredientCost } from '../lib/costMath';
import type { BatchSettings, IngredientRow } from '../types/calculator';

export function useCostCalculator() {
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

  function updateIngredient(ingredientId: string, changes: Partial<IngredientRow>) {
    setIngredients((currentIngredients) =>
      currentIngredients.map((ingredient) =>
        ingredient.id === ingredientId ? { ...ingredient, ...changes } : ingredient,
      ),
    );
  }

  function addEmptyIngredient() {
    setIngredients((currentIngredients) => [
      ...currentIngredients,
      { ...EMPTY_INGREDIENT_ROW, id: crypto.randomUUID() },
    ]);
  }

  function removeIngredient(ingredientId: string) {
    setIngredients((currentIngredients) =>
      currentIngredients.filter((ingredient) => ingredient.id !== ingredientId),
    );
  }

  function replaceIngredients(newIngredients: readonly Omit<IngredientRow, 'id'>[]) {
    setIngredients(
      newIngredients.map((ingredient) => ({ ...ingredient, id: crypto.randomUUID() })),
    );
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
    updateBatchSettings,
  };
}
