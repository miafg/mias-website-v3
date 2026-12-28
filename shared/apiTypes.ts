import type { UnitName } from './units.js';

export interface ApiErrorResponse {
  error: { code: ApiErrorCode; message: string };
}

export type ApiErrorCode =
  | 'invalid-request'
  | 'too-many-requests'
  | 'not-configured'
  | 'upstream-failed'
  | 'could-not-read-recipe';

export interface ParseRecipeRequest {
  recipeText: string;
}

export interface ParsedIngredient {
  name: string;
  amount: number;
  unit: UnitName;
  estimatedGrams: number | null;
  groceryProductSearchTerm: string;
  preferredBrand: string | null;
}

export interface ParseRecipeResponse {
  ingredients: ParsedIngredient[];
  itemsPerBatch: number | null;
}

export interface KrogerStore {
  locationId: string;
  name: string;
  address: string;
}

export interface KrogerStoresResponse {
  stores: KrogerStore[];
}

export interface KrogerProduct {
  productId: string;
  description: string;
  brand: string | null;
  sizeText: string | null;
  currentPrice: number | null;
  regularPrice: number | null;
  isOnSale: boolean;
  imageUrl: string | null;
}

export interface KrogerProductsResponse {
  products: KrogerProduct[];
}
