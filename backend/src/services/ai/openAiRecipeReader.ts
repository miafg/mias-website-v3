import {
  AI_MAX_OUTPUT_TOKENS,
  AI_REQUEST_TIMEOUT_MILLISECONDS,
  OPENAI_RESPONSES_URL,
} from '../../config/constants.js';
import { USER_FACING_ERROR_MESSAGES } from '../../config/messages.js';
import {
  PARSE_RECIPE_INSTRUCTIONS,
  PARSE_RECIPE_JSON_SCHEMA,
  PARSE_RECIPE_SCHEMA_NAME,
} from '../../prompts/parseRecipe.js';
import { ApiError, fetchWithTimeout } from '../../utils/http.js';

interface OpenAiResponseBody {
  status?: string;
  output?: { type: string; content?: { type: string; text?: string }[] }[];
}

export async function readRecipeWithOpenAi(
  recipeText: string,
  apiKey: string,
  modelName: string,
): Promise<unknown> {
  const response = await fetchWithTimeout(
    OPENAI_RESPONSES_URL,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: modelName,
        max_output_tokens: AI_MAX_OUTPUT_TOKENS,
        input: [
          { role: 'system', content: PARSE_RECIPE_INSTRUCTIONS },
          { role: 'user', content: recipeText },
        ],
        text: {
          format: {
            type: 'json_schema',
            name: PARSE_RECIPE_SCHEMA_NAME,
            schema: PARSE_RECIPE_JSON_SCHEMA,
            strict: true,
          },
        },
      }),
    },
    AI_REQUEST_TIMEOUT_MILLISECONDS,
  );

  if (!response.ok) {
    console.error('OpenAI request failed', response.status, await response.text());
    throw new ApiError('upstream-failed', USER_FACING_ERROR_MESSAGES.recipeReaderUnavailable);
  }

  const responseBody = (await response.json()) as OpenAiResponseBody;
  const generatedText = (responseBody.output ?? [])
    .filter((outputItem) => outputItem.type === 'message')
    .flatMap((outputItem) => outputItem.content ?? [])
    .filter((contentPart) => contentPart.type === 'output_text')
    .map((contentPart) => contentPart.text ?? '')
    .join('');

  if (responseBody.status !== 'completed' || !generatedText) {
    throw new ApiError('could-not-read-recipe', USER_FACING_ERROR_MESSAGES.recipeUnreadable);
  }

  try {
    return JSON.parse(generatedText);
  } catch {
    throw new ApiError('could-not-read-recipe', USER_FACING_ERROR_MESSAGES.recipeUnreadable);
  }
}
