import type { ParsedIngredient, ParseRecipeResponse } from '../../../../shared/apiTypes.js';
import { normalizeUnitName } from '../../../../shared/units.js';
import {
  PARSED_INGREDIENTS_MAX_COUNT,
  PREFERRED_BRAND_MAX_CHARACTERS,
  PRODUCT_SEARCH_TERM_MAX_CHARACTERS,
} from '../../config/constants.js';
import { USER_FACING_ERROR_MESSAGES } from '../../config/messages.js';
import { ApiError } from '../../utils/http.js';

function readPositiveNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}

function readTrimmedText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function validateIngredient(candidate: unknown): ParsedIngredient | null {
  if (typeof candidate !== 'object' || candidate === null) return null;
  const ingredientFields = candidate as Record<string, unknown>;

  const name = readTrimmedText(ingredientFields.name);
  const amount = readPositiveNumber(ingredientFields.amount);
  const unit = normalizeUnitName(readTrimmedText(ingredientFields.unit));
  if (!name || amount === null || unit === null) return null;

  const groceryProductSearchTerm =
    readTrimmedText(ingredientFields.groceryProductSearchTerm) || name;

  return {
    name,
    amount,
    unit,
    estimatedGrams: readPositiveNumber(ingredientFields.estimatedGrams),
    groceryProductSearchTerm: groceryProductSearchTerm.slice(0, PRODUCT_SEARCH_TERM_MAX_CHARACTERS),
    preferredBrand:
      readTrimmedText(ingredientFields.preferredBrand).slice(0, PREFERRED_BRAND_MAX_CHARACTERS) ||
      null,
  };
}

export function validateParsedRecipe(modelOutput: unknown): ParseRecipeResponse {
  const outputFields =
    typeof modelOutput === 'object' && modelOutput !== null
      ? (modelOutput as Record<string, unknown>)
      : {};
  const candidateIngredients = Array.isArray(outputFields.ingredients)
    ? outputFields.ingredients
    : [];

  const ingredients = candidateIngredients
    .map(validateIngredient)
    .filter((ingredient): ingredient is ParsedIngredient => ingredient !== null)
    .slice(0, PARSED_INGREDIENTS_MAX_COUNT);

  if (ingredients.length === 0) {
    throw new ApiError('could-not-read-recipe', USER_FACING_ERROR_MESSAGES.recipeUnreadable);
  }

  const itemsPerBatch = readPositiveNumber(outputFields.itemsPerBatch);
  return { ingredients, itemsPerBatch: itemsPerBatch === null ? null : Math.round(itemsPerBatch) };
}
