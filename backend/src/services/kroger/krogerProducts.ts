import type { KrogerProduct } from '../../../../shared/apiTypes.js';
import { KROGER_PRODUCT_RESULT_LIMIT } from '../../config/constants.js';
import { fetchFromKroger } from './krogerClient.js';

interface KrogerProductsBody {
  data?: {
    productId: string;
    description?: string;
    brand?: string;
    items?: { size?: string; price?: { regular?: number; promo?: number } }[];
    images?: { perspective?: string; sizes?: { size?: string; url?: string }[] }[];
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

  const products = (productsBody.data ?? []).map(toKrogerProduct);
  return [
    ...products.filter((product) => product.currentPrice !== null),
    ...products.filter((product) => product.currentPrice === null),
  ];
}
