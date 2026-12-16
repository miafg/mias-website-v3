import {
  AI_MAX_OUTPUT_TOKENS,
  AI_REQUEST_TIMEOUT_MILLISECONDS,
  ANTHROPIC_API_VERSION,
  ANTHROPIC_MESSAGES_URL,
} from '../../config/constants.js';
import { USER_FACING_ERROR_MESSAGES } from '../../config/messages.js';
import {
  PARSE_RECIPE_INSTRUCTIONS,
  PARSE_RECIPE_JSON_SCHEMA,
  PARSE_RECIPE_SCHEMA_NAME,
} from '../../prompts/parseRecipe.js';
import { ApiError, fetchWithTimeout } from '../../utils/http.js';

interface AnthropicResponseBody {
  content?: { type: string; name?: string; input?: unknown }[];
}

export async function readRecipeWithAnthropic(
  recipeText: string,
  apiKey: string,
  modelName: string,
): Promise<unknown> {
  const response = await fetchWithTimeout(
    ANTHROPIC_MESSAGES_URL,
    {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': ANTHROPIC_API_VERSION,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: modelName,
        max_tokens: AI_MAX_OUTPUT_TOKENS,
        system: PARSE_RECIPE_INSTRUCTIONS,
        messages: [{ role: 'user', content: recipeText }],
        tools: [
          {
            name: PARSE_RECIPE_SCHEMA_NAME,
            description: 'Record the shopping list read from the recipe.',
            input_schema: PARSE_RECIPE_JSON_SCHEMA,
          },
        ],
        tool_choice: { type: 'tool', name: PARSE_RECIPE_SCHEMA_NAME },
      }),
    },
    AI_REQUEST_TIMEOUT_MILLISECONDS,
  );

  if (!response.ok) {
    console.error('Anthropic request failed', response.status, await response.text());
    throw new ApiError('upstream-failed', USER_FACING_ERROR_MESSAGES.recipeReaderUnavailable);
  }

  const responseBody = (await response.json()) as AnthropicResponseBody;
  const toolCall = responseBody.content?.find(
    (contentBlock) =>
      contentBlock.type === 'tool_use' && contentBlock.name === PARSE_RECIPE_SCHEMA_NAME,
  );
  if (!toolCall?.input) {
    throw new ApiError('could-not-read-recipe', USER_FACING_ERROR_MESSAGES.recipeUnreadable);
  }
  return toolCall.input;
}
