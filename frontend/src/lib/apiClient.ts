import type {
  ApiErrorResponse,
  KrogerProduct,
  KrogerProductsResponse,
  KrogerStore,
  KrogerStoresResponse,
  ParseRecipeResponse,
} from '../../../shared/apiTypes';
import type { IngredientWeightsResponse } from '../../../shared/ingredientWeightTypes';
import { API_ROUTES } from '../constants/apiRoutes';

const FALLBACK_ERROR_MESSAGE = 'Something went wrong. Please try again.';

export class ApiRequestError extends Error {}

async function requestJson<ResponseBody>(
  url: string,
  requestInit?: RequestInit,
): Promise<ResponseBody> {
  let response: Response;
  try {
    response = await fetch(url, requestInit);
  } catch {
    throw new ApiRequestError("Couldn't connect. Check your internet connection and try again.");
  }

  const responseBody: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const errorMessage = (responseBody as ApiErrorResponse | null)?.error?.message;
    throw new ApiRequestError(errorMessage ?? FALLBACK_ERROR_MESSAGE);
  }
  return responseBody as ResponseBody;
}

export function readRecipeIngredients(recipeText: string): Promise<ParseRecipeResponse> {
  return requestJson<ParseRecipeResponse>(API_ROUTES.parseRecipe, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipeText }),
  });
}

export async function findKrogerStores(zipCode: string): Promise<KrogerStore[]> {
  const searchParameters = new URLSearchParams({ zipCode });
  const { stores } = await requestJson<KrogerStoresResponse>(
    `${API_ROUTES.krogerStores}?${searchParameters}`,
  );
  return stores;
}

export async function searchKrogerProducts(
  searchTerm: string,
  locationId: string,
): Promise<KrogerProduct[]> {
  const searchParameters = new URLSearchParams({ searchTerm, locationId });
  const { products } = await requestJson<KrogerProductsResponse>(
    `${API_ROUTES.krogerProducts}?${searchParameters}`,
  );
  return products;
}

export function getIngredientWeights(): Promise<IngredientWeightsResponse> {
  return requestJson<IngredientWeightsResponse>(API_ROUTES.ingredientWeights);
}
