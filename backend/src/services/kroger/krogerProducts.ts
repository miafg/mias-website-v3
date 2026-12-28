import type { KrogerProduct } from '../../../../shared/apiTypes.js';
import { KROGER_PRODUCT_RESULT_LIMIT } from '../../config/constants.js';
import {
  NON_FOOD_CATEGORY_WORDS,
  NON_FOOD_PRODUCT_NAME_WORDS,
} from '../../config/productFilters.js';
import { fetchFromKroger } from './krogerClient.js';

interface KrogerProductsBody {
  data?: {
    productId: string;
    description?: string;
    brand?: string;
    items?: { size?: string; price?: { regular?: number; promo?: number } }[];
    images?: { perspective?: string; sizes?: { size?: string; url?: string }[] }[];
    categories?: string[];
    taxonomies?: { department?: { name?: string }; commodity?: { name?: string } }[];
    aisleLocations?: { description?: string }[];
  }[];
}

type KrogerProductData = NonNullable<KrogerProductsBody['data']>[number];

function readPrice(price: number | undefined): number | null {
  return typeof price === 'number' && price > 0 ? price : null;
}

function findFrontThumbnailUrl(productData: KrogerProductData): string | null {
  const frontImage =
    productData.images?.find((image) => image.perspective === 'front') ?? productData.images?.[0];
  const thumbnail =
    frontImage?.sizes?.find((imageSize) => imageSize.size === 'thumbnail') ??
    frontImage?.sizes?.find((imageSize) => imageSize.size === 'small');
  return thumbnail?.url ?? null;
}

function containsAnyPhrase(text: string, phrases: readonly string[]): boolean {
  const lowercaseText = ` ${text.toLowerCase().replace(/[^a-z0-9&]+/g, ' ')} `;
  return phrases.some((phrase) => lowercaseText.includes(` ${phrase} `));
}

export function isLikelyFoodProduct(productData: KrogerProductData): boolean {
  const classificationText = [
    ...(productData.categories ?? []),
    ...(productData.taxonomies ?? []).flatMap((taxonomy) => [
      taxonomy.department?.name ?? '',
      taxonomy.commodity?.name ?? '',
    ]),
    ...(productData.aisleLocations ?? []).map((aisleLocation) => aisleLocation.description ?? ''),
  ].join(' | ');

  return (
    !containsAnyPhrase(classificationText, NON_FOOD_CATEGORY_WORDS) &&
    !containsAnyPhrase(productData.description ?? '', NON_FOOD_PRODUCT_NAME_WORDS)
  );
}

export function toKrogerProduct(productData: KrogerProductData): KrogerProduct {
  const firstItem = productData.items?.[0];
  const regularPrice = readPrice(firstItem?.price?.regular);
  const promoPrice = readPrice(firstItem?.price?.promo);
  const isOnSale = promoPrice !== null && regularPrice !== null && promoPrice < regularPrice;

  return {
    productId: productData.productId,
    description: productData.description ?? 'Kroger product',
    brand: productData.brand ?? null,
    sizeText: firstItem?.size ?? null,
    currentPrice: isOnSale ? promoPrice : (regularPrice ?? promoPrice),
    regularPrice,
    isOnSale,
    imageUrl: findFrontThumbnailUrl(productData),
  };
}

export async function searchKrogerProducts(
  searchTerm: string,
  locationId: string,
): Promise<KrogerProduct[]> {
  const productsBody = await fetchFromKroger<KrogerProductsBody>('/products', {
    'filter.term': searchTerm,
    'filter.locationId': locationId,
    'filter.limit': KROGER_PRODUCT_RESULT_LIMIT,
  });

  const products = (productsBody.data ?? []).filter(isLikelyFoodProduct).map(toKrogerProduct);
  return [
    ...products.filter((product) => product.currentPrice !== null),
    ...products.filter((product) => product.currentPrice === null),
  ];
}
