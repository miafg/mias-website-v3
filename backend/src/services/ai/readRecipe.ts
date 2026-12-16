import type { ParseRecipeResponse } from '../../../../shared/apiTypes';
import { getAiApiKey, getAiModelName, getConfiguredAiProvider } from '../../config/env';
import { USER_FACING_ERROR_MESSAGES } from '../../config/messages';
import { ApiError } from '../../utils/http';
import { readRecipeWithAnthropic } from './anthropicRecipeReader';
import { readRecipeWithOpenAi } from './openAiRecipeReader';
import { validateParsedRecipe } from './validateParsedRecipe';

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
