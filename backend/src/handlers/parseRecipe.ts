import type { ParseRecipeRequest } from '../../../shared/apiTypes.js';
import { RATE_LIMITS, RECIPE_TEXT_MAX_CHARACTERS } from '../config/constants.js';
import { USER_FACING_ERROR_MESSAGES } from '../config/messages.js';
import { enforceRateLimit } from '../middleware/rateLimit.js';
import { readRecipe } from '../services/ai/readRecipe.js';
import { ApiError, errorResponse, getClientIpAddress, jsonResponse } from '../utils/http.js';

async function readRecipeTextFromRequest(request: Request): Promise<string> {
  const requestBody = (await request
    .json()
    .catch(() => null)) as Partial<ParseRecipeRequest> | null;
  const recipeText =
    typeof requestBody?.recipeText === 'string' ? requestBody.recipeText.trim() : '';

  if (!recipeText) throw new ApiError('invalid-request', USER_FACING_ERROR_MESSAGES.recipeMissing);
  if (recipeText.length > RECIPE_TEXT_MAX_CHARACTERS) {
    throw new ApiError('invalid-request', USER_FACING_ERROR_MESSAGES.recipeTooLong);
  }
  return recipeText;
}

export async function handleParseRecipeRequest(request: Request): Promise<Response> {
  try {
    const recipeText = await readRecipeTextFromRequest(request);
    enforceRateLimit('parse-recipe', getClientIpAddress(request), RATE_LIMITS.parseRecipe);
    return jsonResponse(await readRecipe(recipeText));
  } catch (error) {
    return errorResponse(error);
  }
}
