import { handleIngredientWeightsRequest } from '../backend/src/handlers/ingredientWeights.js';

export function GET(): Response {
  return handleIngredientWeightsRequest();
}
