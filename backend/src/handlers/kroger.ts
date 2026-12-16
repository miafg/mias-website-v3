import {
  PRODUCT_SEARCH_TERM_MAX_CHARACTERS,
  RATE_LIMITS,
  RESPONSE_CACHE_SECONDS,
} from '../config/constants.js';
import { USER_FACING_ERROR_MESSAGES } from '../config/messages.js';
import { enforceRateLimit } from '../middleware/rateLimit.js';
import { searchKrogerProducts } from '../services/kroger/krogerProducts.js';
import { findKrogerStoresNearZipCode } from '../services/kroger/krogerStores.js';
import { ApiError, errorResponse, getClientIpAddress, jsonResponse } from '../utils/http.js';

const ZIP_CODE_PATTERN = /^\d{5}$/;
const KROGER_LOCATION_ID_PATTERN = /^[A-Za-z0-9]{8}$/;

export async function handleKrogerStoresRequest(request: Request): Promise<Response> {
  try {
    const zipCode = new URL(request.url).searchParams.get('zipCode')?.trim() ?? '';
    if (!ZIP_CODE_PATTERN.test(zipCode)) {
      throw new ApiError('invalid-request', USER_FACING_ERROR_MESSAGES.invalidZipCode);
    }
    enforceRateLimit('kroger', getClientIpAddress(request), RATE_LIMITS.kroger);
    const stores = await findKrogerStoresNearZipCode(zipCode);
    return jsonResponse({ stores }, RESPONSE_CACHE_SECONDS.krogerStores);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function handleKrogerProductsRequest(request: Request): Promise<Response> {
  try {
    const searchParameters = new URL(request.url).searchParams;
    const searchTerm = searchParameters.get('searchTerm')?.trim() ?? '';
    const locationId = searchParameters.get('locationId')?.trim() ?? '';

    if (!KROGER_LOCATION_ID_PATTERN.test(locationId)) {
      throw new ApiError('invalid-request', USER_FACING_ERROR_MESSAGES.invalidStore);
    }
    if (searchTerm.length < 2 || searchTerm.length > PRODUCT_SEARCH_TERM_MAX_CHARACTERS) {
      throw new ApiError('invalid-request', USER_FACING_ERROR_MESSAGES.invalidSearchTerm);
    }

    enforceRateLimit('kroger', getClientIpAddress(request), RATE_LIMITS.kroger);
    const products = await searchKrogerProducts(searchTerm, locationId);
    return jsonResponse({ products }, RESPONSE_CACHE_SECONDS.krogerProducts);
  } catch (error) {
    return errorResponse(error);
  }
}
