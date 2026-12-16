import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handleParseRecipeRequest } from '../src/handlers/parseRecipe.js';
import { resetRateLimitsForTests } from '../src/middleware/rateLimit.js';
import { validateParsedRecipe } from '../src/services/ai/validateParsedRecipe.js';

const sampleModelOutput = {
  itemsPerBatch: 12,
  ingredients: [
    {
      name: 'All-purpose flour',
      amount: 3.33,
      unit: 'cup',
      estimatedGrams: 400,
      groceryProductSearchTerm: 'all purpose flour',
      preferredBrand: null,
    },
    {
      name: 'Large egg',
      amount: 1,
      unit: 'each',
      estimatedGrams: 50,
      groceryProductSearchTerm: 'large eggs',
      preferredBrand: "Eggland's Best",
    },
  ],
};

function buildParseRequest(body: unknown, clientIpAddress = '203.0.113.1'): Request {
  return new Request('https://example.test/api/parse-recipe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': clientIpAddress },
    body: JSON.stringify(body),
  });
}

function stubOpenAiReturning(modelOutput: unknown, status = 'completed') {
  const fakeFetch = vi.fn(async () =>
    Response.json({
      status,
      output: [
        { type: 'reasoning' },
        {
          type: 'message',
          content: [{ type: 'output_text', text: JSON.stringify(modelOutput) }],
        },
      ],
    }),
  );
  vi.stubGlobal('fetch', fakeFetch);
  return fakeFetch;
}

beforeEach(() => {
  resetRateLimitsForTests();
  vi.stubEnv('OPEN_AI_API_KEY', 'test-openai-key');
  vi.stubEnv('ANTHROPIC_API_KEY', '');
  vi.stubEnv('OPEN_AI_MODEL', '');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('POST /api/parse-recipe', () => {
  it('returns ingredients read by OpenAI using the cheapest model and a strict schema', async () => {
    const fakeFetch = stubOpenAiReturning(sampleModelOutput);

    const response = await handleParseRecipeRequest(
      buildParseRequest({ recipeText: '3 cups flour\n1 egg' }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(sampleModelOutput);
    const [requestedUrl, requestInit] = fakeFetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(requestedUrl).toBe('https://api.openai.com/v1/responses');
    const sentBody = JSON.parse(String(requestInit.body));
    expect(sentBody.model).toBe('gpt-6-luna');
    expect(sentBody.text.format.strict).toBe(true);
    expect(sentBody.input[1]).toEqual({ role: 'user', content: '3 cups flour\n1 egg' });
    expect(new Headers(requestInit.headers).get('Authorization')).toBe('Bearer test-openai-key');
  });

  it('uses Claude when only an Anthropic key is set', async () => {
    vi.stubEnv('OPEN_AI_API_KEY', '');
    vi.stubEnv('ANTHROPIC_API_KEY', 'test-anthropic-key');
    const fakeFetch = vi.fn(async () =>
      Response.json({
        content: [{ type: 'tool_use', name: 'recipe_ingredients', input: sampleModelOutput }],
      }),
    );
    vi.stubGlobal('fetch', fakeFetch);

    const response = await handleParseRecipeRequest(buildParseRequest({ recipeText: '1 egg' }));

    expect(response.status).toBe(200);
    const [requestedUrl, requestInit] = fakeFetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(requestedUrl).toBe('https://api.anthropic.com/v1/messages');
    expect(JSON.parse(String(requestInit.body)).model).toBe('claude-haiku-5-5');
  });

  it('rejects an empty recipe without calling the AI', async () => {
    const fakeFetch = stubOpenAiReturning(sampleModelOutput);
    const response = await handleParseRecipeRequest(buildParseRequest({ recipeText: '   ' }));
    expect(response.status).toBe(400);
    expect(fakeFetch).not.toHaveBeenCalled();
  });

  it('rejects a recipe that is too long', async () => {
    stubOpenAiReturning(sampleModelOutput);
    const response = await handleParseRecipeRequest(
      buildParseRequest({ recipeText: 'a'.repeat(8001) }),
    );
    expect(response.status).toBe(400);
  });

  it('reports that reading is not set up when no AI key exists', async () => {
    vi.stubEnv('OPEN_AI_API_KEY', '');
    const response = await handleParseRecipeRequest(buildParseRequest({ recipeText: '1 egg' }));
    expect(response.status).toBe(503);
  });

  it('returns a friendly error when OpenAI fails, without leaking details', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('internal details', { status: 500 })),
    );
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const response = await handleParseRecipeRequest(buildParseRequest({ recipeText: '1 egg' }));
    expect(response.status).toBe(502);
    expect(JSON.stringify(await response.json())).not.toContain('internal details');
  });

  it('reports an unreadable recipe when the response is incomplete', async () => {
    stubOpenAiReturning(sampleModelOutput, 'incomplete');
    const response = await handleParseRecipeRequest(buildParseRequest({ recipeText: '1 egg' }));
    expect(response.status).toBe(422);
  });

  it('limits each visitor to 20 recipe reads per hour', async () => {
    stubOpenAiReturning(sampleModelOutput);
    for (let requestNumber = 0; requestNumber < 20; requestNumber += 1) {
      const response = await handleParseRecipeRequest(buildParseRequest({ recipeText: '1 egg' }));
      expect(response.status).toBe(200);
    }
    const blockedResponse = await handleParseRecipeRequest(
      buildParseRequest({ recipeText: '1 egg' }),
    );
    expect(blockedResponse.status).toBe(429);
    const otherVisitorResponse = await handleParseRecipeRequest(
      buildParseRequest({ recipeText: '1 egg' }, '198.51.100.7'),
    );
    expect(otherVisitorResponse.status).toBe(200);
  });
});

describe('reference weights', () => {
  it("replaces the AI's gram estimate with King Arthur's weight when the ingredient matches", async () => {
    stubOpenAiReturning({
      itemsPerBatch: null,
      ingredients: [
        {
          name: 'Light brown sugar',
          amount: 0.25,
          unit: 'cup',
          estimatedGrams: 55,
          groceryProductSearchTerm: 'light brown sugar',
          preferredBrand: null,
        },
        {
          name: 'Cardamom seeds',
          amount: 5,
          unit: 'tsp',
          estimatedGrams: 10,
          groceryProductSearchTerm: 'cardamom',
          preferredBrand: null,
        },
      ],
    });
    const response = await handleParseRecipeRequest(buildParseRequest({ recipeText: 'sugar' }));
    const { ingredients } = (await response.json()) as {
      ingredients: { name: string; estimatedGrams: number }[];
    };
    expect(ingredients[0]?.estimatedGrams).toBe(53);
    expect(ingredients[1]?.estimatedGrams).toBe(10);
  });
});

describe('validateParsedRecipe', () => {
  it('normalizes units and drops ingredients that are missing a name, amount or unit', () => {
    const validatedRecipe = validateParsedRecipe({
      itemsPerBatch: 11.6,
      ingredients: [
        {
          name: 'Sugar',
          amount: 2,
          unit: 'tablespoons',
          estimatedGrams: 25,
          groceryProductSearchTerm: '',
        },
        { name: '', amount: 1, unit: 'cup', estimatedGrams: null, groceryProductSearchTerm: 'x' },
        {
          name: 'Mystery',
          amount: 1,
          unit: 'handful',
          estimatedGrams: null,
          groceryProductSearchTerm: 'x',
        },
        {
          name: 'Butter',
          amount: -1,
          unit: 'tbsp',
          estimatedGrams: null,
          groceryProductSearchTerm: 'butter',
        },
      ],
    });
    expect(validatedRecipe.itemsPerBatch).toBe(12);
    expect(validatedRecipe.ingredients).toEqual([
      {
        name: 'Sugar',
        amount: 2,
        unit: 'tbsp',
        estimatedGrams: 25,
        groceryProductSearchTerm: 'Sugar',
        preferredBrand: null,
      },
    ]);
  });

  it('throws when nothing usable comes back', () => {
    expect(() => validateParsedRecipe({ ingredients: [] })).toThrow();
    expect(() => validateParsedRecipe('not an object')).toThrow();
  });
});
