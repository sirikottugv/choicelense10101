import { env } from '../config/env.js';
import type {
  AdapterConnectionStatus,
  NormalizedProductListing,
} from '../types/index.js';
import type { MarketplaceAdapter } from './types.js';

const FLIPKART_SEARCH_ENDPOINT =
  'https://affiliate-api.flipkart.net/affiliate/1.0/search.json';
const FLIPKART_PRODUCT_ENDPOINT =
  'https://affiliate-api.flipkart.net/affiliate/1.0/product.json';

// Simple rate-limit guard (min 250ms spacing between calls)
let lastFlipkartCallAt = 0;

async function respectFlipkartRateLimit() {
  const now = Date.now();
  const elapsed = now - lastFlipkartCallAt;
  if (elapsed < 250) {
    await new Promise((resolve) => setTimeout(resolve, 250 - elapsed));
  }
  lastFlipkartCallAt = Date.now();
}

interface FlipkartProduct {
  productBaseInfoV1?: {
    productId?: string;
    title?: string;
    productDescription?: string;
    imageUrls?: Record<string, string>;
    maximumRetailPrice?: { amount?: number; currency?: string };
    flipkartSellingPrice?: { amount?: number; currency?: string };
    flipkartSpecialPrice?: { amount?: number; currency?: string };
    productUrl?: string;
    productBrand?: string;
    inStock?: boolean;
    codAvailable?: boolean;
    offers?: string[];
    attributes?: {
      size?: string;
      color?: string;
      storage?: string;
      sizeUnit?: string;
    };
  };
  categorySpecificInfoV1?: {
    keySpecs?: string[];
    detailedSpecs?: string[];
  };
}

function normalizeFlipkartProduct(
  raw: FlipkartProduct
): NormalizedProductListing | null {
  const info = raw.productBaseInfoV1;
  if (!info?.productId || !info.title || !info.productUrl) {
    return null;
  }

  const priceObj = info.flipkartSpecialPrice || info.flipkartSellingPrice;
  const amount = typeof priceObj?.amount === 'number' ? priceObj.amount : null;
  const currency = priceObj?.currency || 'INR';
  const listPrice =
    typeof info.maximumRetailPrice?.amount === 'number'
      ? info.maximumRetailPrice.amount
      : null;

  const specs: Record<string, string> = {};
  const keySpecs = raw.categorySpecificInfoV1?.keySpecs || [];
  keySpecs.slice(0, 6).forEach((spec, idx) => {
    const colonIdx = spec.indexOf(':');
    if (colonIdx > 1 && colonIdx < 32) {
      specs[spec.slice(0, colonIdx).trim()] = spec.slice(colonIdx + 1).trim();
    } else {
      specs[`Feature ${idx + 1}`] = spec;
    }
  });

  if (info.attributes?.color) specs.Color = info.attributes.color;
  if (info.attributes?.storage) specs.Storage = info.attributes.storage;
  if (info.attributes?.size) specs.Size = info.attributes.size;

  const img =
    info.imageUrls?.['400x400'] ||
    info.imageUrls?.['800x800'] ||
    info.imageUrls?.['200x200'] ||
    Object.values(info.imageUrls || {})[0];

  return {
    id: `flipkart-in-${info.productId}`,
    itemId: info.productId,
    platformId: 'flipkart',
    platformName: 'Flipkart',
    platformDomain: 'www.flipkart.com',
    countryCode: 'IN',
    title: info.title.trim(),
    brand: info.productBrand?.trim() || '',
    model: '',
    description: info.productDescription?.trim(),
    imageUrl: img,
    productUrl: info.productUrl,
    originalPrice: amount,
    originalCurrency: currency,
    listPrice,
    rating: null,
    reviewCount: null,
    availability:
      typeof info.inStock === 'boolean'
        ? info.inStock
          ? 'In Stock'
          : 'Out of Stock'
        : undefined,
    inStock: typeof info.inStock === 'boolean' ? info.inStock : null,
    specs,
    variant: {
      color: info.attributes?.color,
      storage: info.attributes?.storage,
      size: info.attributes?.size,
    },
    identifiers: {
      fsn: info.productId,
    },
    offers: info.offers || [],
    lastUpdated: new Date().toISOString(),
    sourceType: 'live_api',
  };
}

export const flipkartAffiliateAdapter: MarketplaceAdapter = {
  id: 'flipkart',
  getDisplayName() {
    return 'Flipkart';
  },
  supportedCountries: ['IN'],
  docsUrl: 'https://affiliate.flipkart.com/api-docs/',
  requiredEnvVars: ['FLIPKART_AFFILIATE_ID', 'FLIPKART_AFFILIATE_TOKEN'],

  getConnectionStatus(): AdapterConnectionStatus {
    return env.flipkart.affiliateId && env.flipkart.affiliateToken
      ? 'connected'
      : 'not_configured';
  },

  getStatusMessage(): string {
    if (!env.flipkart.affiliateId || !env.flipkart.affiliateToken) {
      return 'Awaiting integration — add FLIPKART_AFFILIATE_ID and FLIPKART_AFFILIATE_TOKEN in server/.env.';
    }
    return 'Connected to Flipkart Affiliate API.';
  },

  async search(query: string): Promise<NormalizedProductListing[]> {
    if (!env.flipkart.affiliateId || !env.flipkart.affiliateToken) {
      return [];
    }

    await respectFlipkartRateLimit();
    const url = new URL(FLIPKART_SEARCH_ENDPOINT);
    url.searchParams.set('query', query);
    url.searchParams.set('resultCount', '10'); // Flipkart API max is 10 per request

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Fk-Affiliate-Id': env.flipkart.affiliateId,
        'Fk-Affiliate-Token': env.flipkart.affiliateToken,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(
        `Flipkart Affiliate API failed (${response.status}): ${body.slice(0, 220)}`
      );
    }

    const data = (await response.json()) as {
      products?: FlipkartProduct[];
    };

    return (data.products || [])
      .map(normalizeFlipkartProduct)
      .filter((item): item is NormalizedProductListing => item !== null);
  },

  async getProductDetails(itemId: string): Promise<NormalizedProductListing | null> {
    if (!env.flipkart.affiliateId || !env.flipkart.affiliateToken) {
      return null;
    }

    await respectFlipkartRateLimit();
    const url = new URL(FLIPKART_PRODUCT_ENDPOINT);
    url.searchParams.set('id', itemId);

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Fk-Affiliate-Id': env.flipkart.affiliateId,
        'Fk-Affiliate-Token': env.flipkart.affiliateToken,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as FlipkartProduct;
    return normalizeFlipkartProduct(data);
  },
};
