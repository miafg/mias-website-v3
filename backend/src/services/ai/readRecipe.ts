import type { ParseRecipeResponse } from '../../../../shared/apiTypes.js';
import { getAiApiKey, getAiModelName, getConfiguredAiProvider } from '../../config/env.js';
import { USER_FACING_ERROR_MESSAGES } from '../../config/messages.js';
import { ApiError } from '../../utils/http.js';
import { readRecipeWithAnthropic } from './anthropicRecipeReader.js';
import { readRecipeWithOpenAi } from './openAiRecipeReader.js';
import { validateParsedRecipe } from './validateParsedRecipe.js';

export async function readRecipe(
  recipeText: string,
  environment: Record<string, string | undefined> = process.env,
): Promise<ParseRecipeResponse> {
  const aiProvider = getConfiguredAiProvider(environment);
  if (!aiProvider) {
    throw new ApiError('not-configured', USER_FACING_ERROR_MESSAGES.recipeReaderNotConfigured);
  }

  const apiKey = getAiApiKey(aiProvider, environment);
  const modelName = getAiModelName(aiProvider, environment);
  const modelOutput =
    aiProvider === 'openai'
      ? await readRecipeWithOpenAi(recipeText, apiKey, modelName)
      : await readRecipeWithAnthropic(recipeText, apiKey, modelName);

  return validateParsedRecipe(modelOutput);
}
