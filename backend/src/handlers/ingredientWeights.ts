import type { IngredientWeightsResponse } from '../../../shared/ingredientWeightTypes.js';
import { RESPONSE_CACHE_SECONDS } from '../config/constants.js';
import {
  INGREDIENT_WEIGHT_SOURCE,
  INGREDIENT_WEIGHTS_BY_KEY,
} from '../config/ingredientWeights.js';
import { jsonResponse } from '../utils/http.js';

export function handleIngredientWeightsRequest(): Response {
  const responseBody: IngredientWeightsResponse = {
    source: INGREDIENT_WEIGHT_SOURCE,
    ingredientWeights: Object.values(INGREDIENT_WEIGHTS_BY_KEY),
  };
  return jsonResponse(responseBody, RESPONSE_CACHE_SECONDS.ingredientWeights);
}
