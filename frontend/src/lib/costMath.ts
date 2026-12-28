import type {
  BatchSettings,
  BatchTotals,
  IngredientCost,
  IngredientRow,
} from '../types/calculator';
import { parsePositiveNumber } from './numberInput';
import { convertQuantity } from './unitConversion';

export function calculateIngredientCost(ingredient: IngredientRow): IngredientCost {
  const amountUsed = parsePositiveNumber(ingredient.amount);
  const packageSize = parsePositiveNumber(ingredient.packageSize);
  const packagePrice = parsePositiveNumber(ingredient.packagePrice);

  if (amountUsed === null || amountUsed === 0)
    return { status: 'unpriced', problem: 'missing-amount' };
  if (packageSize === null || packageSize === 0) {
    return { status: 'unpriced', problem: 'missing-package-size' };
  }
  if (packagePrice === null) return { status: 'unpriced', problem: 'missing-price' };

  const conversion = convertQuantity(
    amountUsed,
    ingredient.unit,
    ingredient.packageUnit,
    parsePositiveNumber(ingredient.estimatedGrams),
  );
  if (conversion.status !== 'converted') {
    return { status: 'unpriced', problem: conversion.status };
  }

  return { status: 'priced', cost: (conversion.quantity / packageSize) * packagePrice };
}

export function calculateBatchTotals(
  ingredients: readonly IngredientRow[],
  batchSettings: BatchSettings,
): BatchTotals {
  const ingredientCosts = ingredients.map(calculateIngredientCost);
  const ingredientsCost = ingredientCosts.reduce(
    (runningTotal, ingredientCost) =>
      ingredientCost.status === 'priced' ? runningTotal + ingredientCost.cost : runningTotal,
    0,
  );
  const unpricedIngredientCount = ingredientCosts.filter(
    (ingredientCost) => ingredientCost.status === 'unpriced',
  ).length;

  const laborCost =
    (parsePositiveNumber(batchSettings.laborHours) ?? 0) *
    (parsePositiveNumber(batchSettings.hourlyRate) ?? 0);

  const overheadInput = parsePositiveNumber(batchSettings.overheadValue) ?? 0;
  const overheadCost =
    batchSettings.overheadMode === 'percent'
      ? ingredientsCost * (overheadInput / 100)
      : overheadInput;

  const batchTotal = ingredientsCost + laborCost + overheadCost;
  const itemsPerBatch = parsePositiveNumber(batchSettings.itemsPerBatch);
  const breakEvenPerItem = itemsPerBatch ? batchTotal / itemsPerBatch : null;
  const sellPricePerItem =
    breakEvenPerItem === null ? null : breakEvenPerItem * (1 + batchSettings.markupPercent / 100);

  return {
    ingredientsCost,
    laborCost,
    overheadCost,
    batchTotal,
    breakEvenPerItem,
    sellPricePerItem,
    profitPerItem:
      breakEvenPerItem === null || sellPricePerItem === null
        ? null
        : sellPricePerItem - breakEvenPerItem,
    batchProfit: batchTotal * (batchSettings.markupPercent / 100),
    unpricedIngredientCount,
  };
}
