import type { KrogerStore } from '../../../../shared/apiTypes.js';
import {
  KROGER_STORE_RESULT_LIMIT,
  KROGER_STORE_SEARCH_RADIUS_MILES,
} from '../../config/constants.js';
import { fetchFromKroger } from './krogerClient.js';

interface KrogerLocationsBody {
  data?: {
    locationId: string;
    name?: string;
    chain?: string;
    address?: { addressLine1?: string; city?: string; state?: string; zipCode?: string };
  }[];
}

export async function findKrogerStoresNearZipCode(zipCode: string): Promise<KrogerStore[]> {
  const locationsBody = await fetchFromKroger<KrogerLocationsBody>('/locations', {
    'filter.zipCode.near': zipCode,
    'filter.radiusInMiles': KROGER_STORE_SEARCH_RADIUS_MILES,
    'filter.limit': KROGER_STORE_RESULT_LIMIT,
  });

  return (locationsBody.data ?? []).map((location) => {
    const { addressLine1, city, state } = location.address ?? {};
    return {
      locationId: location.locationId,
      name: location.name ?? location.chain ?? 'Kroger',
      address: [addressLine1, [city, state].filter(Boolean).join(', ')].filter(Boolean).join(', '),
    };
  });
}
