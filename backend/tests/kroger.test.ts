import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handleKrogerProductsRequest, handleKrogerStoresRequest } from '../src/handlers/kroger.js';
import { resetRateLimitsForTests } from '../src/middleware/rateLimit.js';
import { clearKrogerTokenForTests } from '../src/services/kroger/krogerClient.js';

const KROGER_LOCATIONS_BODY = {
  data: [
    {
      locationId: '01800123',
      name: 'Kroger Woodward',
      chain: 'KROGER',
      address: { addressLine1: '123 Main St', city: 'Detroit', state: 'MI', zipCode: '48201' },
    },
  ],
};

const KROGER_PRODUCTS_BODY = {
  data: [
    {
      productId: 'no-price',
      description: 'Seasonal flour',
      items: [{ size: '2 lb', price: {} }],
    },
    {
      productId: '0001111050325',
      description: 'Kroger® All Purpose Flour',
      brand: 'Kroger',
      items: [{ size: '5 lb', price: { regular: 3.29, promo: 2.99 } }],
      images: [
        {
          perspective: 'front',
          sizes: [{ size: 'thumbnail', url: 'https://www.kroger.com/thumb.jpg' }],
        },
      ],
    },
  ],
};

function stubKroger(dataBody: unknown) {
  const fakeFetch = vi.fn(async (requestUrl: string) =>
    requestUrl.includes('/oauth2/token')
      ? Response.json({ access_token: 'test-token', expires_in: 1800 })
      : Response.json(dataBody),
  );
  vi.stubGlobal('fetch', fakeFetch);
  return fakeFetch;
}

beforeEach(() => {
  resetRateLimitsForTests();
  clearKrogerTokenForTests();
  vi.stubEnv('KROGER_ACCOUNT_ID', 'client-id');
  vi.stubEnv('KROGER_CLIENT_SECRET', 'client-secret');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('GET /api/kroger/stores', () => {
  it('finds stores near a ZIP code and caches the response', async () => {
    const fakeFetch = stubKroger(KROGER_LOCATIONS_BODY);
    const response = await handleKrogerStoresRequest(
      new Request('https://example.test/api/kroger/stores?zipCode=48201'),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      stores: [
        {
          locationId: '01800123',
          name: 'Kroger Woodward',
          address: '123 Main St, Detroit, MI',
        },
      ],
    });
    expect(response.headers.get('Cache-Control')).toContain('s-maxage=86400');

    const [tokenUrl, tokenRequest] = fakeFetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(tokenUrl).toBe('https://api.kroger.com/v1/connect/oauth2/token');
    expect(new Headers(tokenRequest.headers).get('Authorization')).toBe(
      `Basic ${Buffer.from('client-id:client-secret').toString('base64')}`,
    );
    expect(String(fakeFetch.mock.calls[1]?.[0])).toContain('filter.zipCode.near=48201');
  });

  it('reuses the access token between requests', async () => {
    const fakeFetch = stubKroger(KROGER_LOCATIONS_BODY);
    await handleKrogerStoresRequest(new Request('https://example.test/?zipCode=48201'));
    await handleKrogerStoresRequest(new Request('https://example.test/?zipCode=48202'));
    const tokenRequestCount = fakeFetch.mock.calls.filter(([requestUrl]) =>
      String(requestUrl).includes('oauth2/token'),
    ).length;
    expect(tokenRequestCount).toBe(1);
  });

  it.each(['', '4820', '48201-1234', 'abcde'])('rejects ZIP code "%s"', async (zipCode) => {
    const fakeFetch = stubKroger(KROGER_LOCATIONS_BODY);
    const response = await handleKrogerStoresRequest(
      new Request(`https://example.test/?zipCode=${zipCode}`),
    );
    expect(response.status).toBe(400);
    expect(fakeFetch).not.toHaveBeenCalled();
  });

  it('reports that Kroger is not set up when credentials are missing', async () => {
    vi.stubEnv('KROGER_CLIENT_SECRET', '');
    const response = await handleKrogerStoresRequest(
      new Request('https://example.test/?zipCode=48201'),
    );
    expect(response.status).toBe(503);
  });
});

describe('GET /api/kroger/products', () => {
  it('returns priced products first, using the sale price when an item is on sale', async () => {
    const fakeFetch = stubKroger(KROGER_PRODUCTS_BODY);
    const response = await handleKrogerProductsRequest(
      new Request(
        'https://example.test/api/kroger/products?searchTerm=all%20purpose%20flour&locationId=01800123',
      ),
    );

    expect(response.status).toBe(200);
    const { products } = (await response.json()) as { products: { productId: string }[] };
    expect(products[0]).toEqual({
      productId: '0001111050325',
      description: 'Kroger® All Purpose Flour',
      brand: 'Kroger',
      sizeText: '5 lb',
      currentPrice: 2.99,
      regularPrice: 3.29,
      isOnSale: true,
      imageUrl: 'https://www.kroger.com/thumb.jpg',
    });
    expect(products[1]?.productId).toBe('no-price');

    const productsUrl = new URL(String(fakeFetch.mock.calls[1]?.[0]));
    expect(productsUrl.searchParams.get('filter.term')).toBe('all purpose flour');
    expect(productsUrl.searchParams.get('filter.locationId')).toBe('01800123');
  });

  it('leaves out products that are not food', async () => {
    stubKroger({
      data: [
        {
          productId: 'body-wash',
          description: 'Dove Men+Care ® Body Wash Sandalwood Cardamom',
          categories: ['Health & Beauty'],
          items: [{ size: '26 oz', price: { regular: 11.99 } }],
        },
        {
          productId: 'candle',
          description: 'Cardamom Chai Scented Candle',
          items: [{ size: '1 ct', price: { regular: 9.99 } }],
        },
        {
          productId: 'pet-treat',
          description: 'Cardamom Dog Biscuits',
          taxonomies: [{ department: { name: 'Pet Care' } }],
          items: [{ size: '8 oz', price: { regular: 4.99 } }],
        },
        {
          productId: 'ground-cardamom',
          description: 'Simple Truth Organic® Ground Cardamom Powder',
          categories: ['Baking Goods', 'Natural & Organic'],
          items: [{ size: '1.41 oz', price: { regular: 6.99 } }],
        },
        {
          productId: 'no-categories',
          description: 'Private Selection® Ground Cardamom Shaker',
          items: [{ size: '2.01 oz', price: { regular: 6.99 } }],
        },
      ],
    });
    const response = await handleKrogerProductsRequest(
      new Request('https://example.test/?searchTerm=cardamom&locationId=01800123'),
    );
    const { products } = (await response.json()) as { products: { productId: string }[] };
    expect(products.map((product) => product.productId)).toEqual([
      'ground-cardamom',
      'no-categories',
    ]);
  });

  it('rejects a missing store or search term', async () => {
    stubKroger(KROGER_PRODUCTS_BODY);
    const missingStore = await handleKrogerProductsRequest(
      new Request('https://example.test/?searchTerm=flour'),
    );
    const missingTerm = await handleKrogerProductsRequest(
      new Request('https://example.test/?searchTerm=&locationId=01800123'),
    );
    expect(missingStore.status).toBe(400);
    expect(missingTerm.status).toBe(400);
  });

  it('asks for a new token after Kroger rejects the current one', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    let productRequestCount = 0;
    const fakeFetch = vi.fn(async (requestUrl: string) => {
      if (requestUrl.includes('/oauth2/token')) {
        return Response.json({ access_token: 'test-token', expires_in: 1800 });
      }
      productRequestCount += 1;
      return productRequestCount === 1
        ? new Response('expired', { status: 401 })
        : Response.json(KROGER_PRODUCTS_BODY);
    });
    vi.stubGlobal('fetch', fakeFetch);
    const productsRequestUrl = 'https://example.test/?searchTerm=flour&locationId=01800123';

    const firstResponse = await handleKrogerProductsRequest(new Request(productsRequestUrl));
    const secondResponse = await handleKrogerProductsRequest(new Request(productsRequestUrl));

    expect(firstResponse.status).toBe(502);
    expect(secondResponse.status).toBe(200);
    const tokenRequestCount = fakeFetch.mock.calls.filter(([requestUrl]) =>
      String(requestUrl).includes('oauth2/token'),
    ).length;
    expect(tokenRequestCount).toBe(2);
  });
});
