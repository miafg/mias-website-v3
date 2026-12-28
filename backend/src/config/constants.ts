export const CHEAPEST_MODEL_BY_PROVIDER = {
  openai: 'gpt-6-luna',
  anthropic: 'claude-haiku-5-5',
} as const;

export const OPENAI_RESPONSES_URL = 'https://api.openai.com/v1/responses';
export const ANTHROPIC_MESSAGES_URL = 'https://api.anthropic.com/v1/messages';
export const ANTHROPIC_API_VERSION = '2023-06-01';
export const AI_MAX_OUTPUT_TOKENS = 4000;
export const AI_REQUEST_TIMEOUT_MILLISECONDS = 30_000;

export const KROGER_API_BASE_URL = 'https://api.kroger.com/v1';
export const KROGER_TOKEN_URL = `${KROGER_API_BASE_URL}/connect/oauth2/token`;
export const KROGER_PRODUCT_SCOPE = 'product.compact';
export const KROGER_TOKEN_REFRESH_MARGIN_SECONDS = 60;
export const KROGER_REQUEST_TIMEOUT_MILLISECONDS = 10_000;
export const KROGER_STORE_SEARCH_RADIUS_MILES = 15;
export const KROGER_STORE_RESULT_LIMIT = 8;
export const KROGER_PRODUCT_RESULT_LIMIT = 10;

export const RECIPE_TEXT_MAX_CHARACTERS = 8000;
export const PARSED_INGREDIENTS_MAX_COUNT = 60;
export const PRODUCT_SEARCH_TERM_MAX_CHARACTERS = 80;
export const PREFERRED_BRAND_MAX_CHARACTERS = 40;

export const RATE_LIMITS = {
  parseRecipe: { maximumRequests: 20, windowSeconds: 60 * 60 },
  kroger: { maximumRequests: 400, windowSeconds: 60 * 60 },
} as const;

export const RESPONSE_CACHE_SECONDS = {
  krogerStores: 24 * 60 * 60,
  krogerProducts: 60 * 60,
  ingredientWeights: 24 * 60 * 60,
} as const;
