import { env } from '../config/env.js';
import { getCountryMeta } from '../config/marketplaces.js';
import type {
  AdapterConnectionStatus,
  NormalizedProductListing,
} from '../types/index.js';
import type { MarketplaceAdapter } from './types.js';

const CREATORS_API_BASE = 'https://creatorsapi.amazon/catalog/v1';

interface CachedToken {
  accessToken: string;
  expiresAt: number;
}

const tokenCache = new Map<string, CachedToken>();

function getTokenEndpoint(): string {
  switch (env.amazonCreators.region) {
    case 'na':
      return 'https://api.amazon.com/auth/o2/token';
    case 'fe':
      return 'https://api.amazon.co.jp/auth/o2/token';
    case 'eu-in':
    default:
      return 'https://api.amazon.co.uk/auth/o2/token';
  }
}

async function getAccessToken(): Promise<string> {
  const endpoint = getTokenEndpoint();
  const cached = tokenCache.get(endpoint);
  // Reuse token while it still has at least 60s before expiry
  if (cached && cached.expiresAt > Date.now() + 60_000) {
    return cached.accessToken;
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: env.amazonCreators.credentialId,
      client_secret: env.amazonCreators.credentialSecret,
      scope: 'creatorsapi::default',
    }),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(
      `Amazon Creators OAuth token failed (${response.status}): ${body.slice(0, 200)}`
    );
  }

  const data = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
  };

  if (!data.access_token) {
    throw new Error('Amazon Creators OAuth response missing access_token.');
  }

  const expiresInMs = Math.max((data.expires_in || 3600) * 1000, 120_000);
  tokenCache.set(endpoint, {
    accessToken: data.access_token,
    expiresAt: Date.now() + expiresInMs,
  });

  return data.access_token;
}

interface AmazonCreatorItem {
  asin?: string;
  detailPageURL?: string;
  images?: {
    primary?: {
      large?: { url?: string };
      medium?: { url?: string };
      small?: { url?: string };
    };
  };
  itemInfo?: {
    title?: { displayValue?: string };
    byLineInfo?: { brand?: { displayValue?: string } };
    manufactureInfo?: { model?: { displayValue?: string } };
    features?: { displayValues?: string[] };
    externalIds?: {
      eans?: { displayValues?: string[] };
      upcs?: { displayValues?: string[] };
    };
    productInfo?: {
      color?: { displayValue?: string };
      size?: { displayValue?: string };
    };
  };
  offers?: {
    listings?: Array<{
      price?: {
        amount?: number;
        currency?: string;
      };
      savingBasis?: {
        amount?: number;
        currency?: string;
      };
      availability?: {
        message?: string;
        type?: string;
      };
      promotions?: Array<{ type?: string }>;
    }>;
  };
}

function normalizeAmazonItem(
  item: AmazonCreatorItem,
  countryCode: string,
  marketplaceDomain: string
): NormalizedProductListing | null {
  const title = item.itemInfo?.title?.displayValue?.trim();
  const url = item.detailPageURL?.trim();
  const asin = item.asin?.trim();

  if (!title || !url || !asin) {
    return null;
  }

  const meta = getCountryMeta(countryCode);
  const firstListing = item.offers?.listings?.[0];
  const amount =
    typeof firstListing?.price?.amount === 'number'
      ? firstListing.price.amount
      : null;
  const currency = firstListing?.price?.currency || meta.defaultCurrency;
  const listPrice =
    typeof firstListing?.savingBasis?.amount === 'number'
      ? firstListing.savingBasis.amount
      : null;

  const features = item.itemInfo?.features?.displayValues || [];
  const specs: Record<string, string> = {};
  features.slice(0, 6).forEach((feat, idx) => {
    const colonIdx = feat.indexOf(':');
    if (colonIdx > 1 && colonIdx < 32) {
      const k = feat.slice(0, colonIdx).trim();
      const v = feat.slice(colonIdx + 1).trim();
      if (k && v) specs[k] = v;
    } else {
      specs[`Highlight ${idx + 1}`] = feat;
    }
  });

  const availabilityMsg = firstListing?.availability?.message || '';
  const availabilityType = firstListing?.availability?.type || '';
  const inStock =
    availabilityType.toLowerCase() === 'now'
      ? true
      : availabilityMsg.toLowerCase().includes('in stock')
        ? true
        : availabilityMsg.toLowerCase().includes('unavailable') ||
            availabilityMsg.toLowerCase().includes('out of stock')
          ? false
          : null;

  return {
    id: `amazon-${countryCode.toLowerCase()}-${asin}`,
    itemId: asin,
    platformId: 'amazon',
    platformName:
      countryCode.toUpperCase() === 'IN' ? 'Amazon India' : `Amazon ${countryCode.toUpperCase()}`,
    platformDomain: marketplaceDomain,
    countryCode: countryCode.toUpperCase(),
    title,
    brand: item.itemInfo?.byLineInfo?.brand?.displayValue?.trim() || '',
    model: item.itemInfo?.manufactureInfo?.model?.displayValue?.trim() || '',
    description: features.slice(0, 2).join(' '),
    imageUrl:
      item.images?.primary?.large?.url ||
      item.images?.primary?.medium?.url ||
      item.images?.primary?.small?.url,
    productUrl: url,
    originalPrice: amount,
    originalCurrency: currency,
    listPrice,
    rating: null, // Amazon Creators catalog API omits customer star ratings on standard offers
    reviewCount: null,
    availability: availabilityMsg || undefined,
    inStock,
    specs,
    variant: {
      color: item.itemInfo?.productInfo?.color?.displayValue?.trim(),
      size: item.itemInfo?.productInfo?.size?.displayValue?.trim(),
      modelNumber: item.itemInfo?.manufactureInfo?.model?.displayValue?.trim(),
    },
    identifiers: {
      asin,
      ean: item.itemInfo?.externalIds?.eans?.displayValues?.[0],
      upc: item.itemInfo?.externalIds?.upcs?.displayValues?.[0],
    },
    lastUpdated: new Date().toISOString(),
    sourceType: 'live_api',
  };
}

export const amazonCreatorsAdapter: MarketplaceAdapter = {
  id: 'amazon',
  getDisplayName(countryCode: string) {
    const code = countryCode.toUpperCase();
    return code === 'IN' ? 'Amazon India' : `Amazon ${code}`;
  },
  supportedCountries: ['IN', 'US', 'GB', 'CA', 'AU', 'DE', 'FR', 'JP', 'SG', 'AE'],
  docsUrl: 'https://affiliate-program.amazon.in/creatorsapi/docs/',
  requiredEnvVars: [
    'AMAZON_CREATORS_CREDENTIAL_ID',
    'AMAZON_CREATORS_CREDENTIAL_SECRET',
    'AMAZON_PARTNER_TAG_<COUNTRY>',
  ],

  getConnectionStatus(countryCode: string): AdapterConnectionStatus {
    const code = countryCode.toUpperCase();
    const hasCreds = Boolean(
      env.amazonCreators.credentialId && env.amazonCreators.credentialSecret
    );
    const hasTag = Boolean(env.amazonCreators.partnerTags[code]);
    return hasCreds && hasTag ? 'connected' : 'not_configured';
  },

  getStatusMessage(countryCode: string): string {
    const code = countryCode.toUpperCase();
    const hasCreds = Boolean(
      env.amazonCreators.credentialId && env.amazonCreators.credentialSecret
    );
    const hasTag = Boolean(env.amazonCreators.partnerTags[code]);
    if (!hasCreds) {
      return 'Not connected — add Amazon Creators API credentials in server/.env.';
    }
    if (!hasTag) {
      return `Not connected — add AMAZON_PARTNER_TAG_${code} in server/.env.`;
    }
    return 'Connected to Amazon Creators API.';
  },

  async search(query: string, countryCode: string): Promise<NormalizedProductListing[]> {
    const code = countryCode.toUpperCase();
    const meta = getCountryMeta(code);
    const marketplace = meta.amazonDomain;
    const partnerTag = env.amazonCreators.partnerTags[code];

    if (!marketplace || !partnerTag) {
      return [];
    }

    const accessToken = await getAccessToken();
    const response = await fetch(`${CREATORS_API_BASE}/searchItems`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'x-marketplace': marketplace,
      },
      body: JSON.stringify({
        keywords: query,
        partnerTag,
        marketplace,
        itemCount: 10,
        resources: [
          'images.primary.medium',
          'images.primary.large',
          'itemInfo.title',
          'itemInfo.byLineInfo',
          'itemInfo.features',
          'itemInfo.manufactureInfo',
          'itemInfo.externalIds',
          'itemInfo.productInfo',
          'offers.listings.price',
          'offers.listings.savingBasis',
          'offers.listings.availability.message',
          'offers.listings.availability.type',
        ],
      }),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(
        `Amazon Creators SearchItems failed (${response.status}): ${body.slice(0, 240)}`
      );
    }

    const data = (await response.json()) as {
      searchResult?: { items?: AmazonCreatorItem[] };
    };

    const items = data.searchResult?.items || [];
    return items
      .map((item) => normalizeAmazonItem(item, code, marketplace))
      .filter((item): item is NormalizedProductListing => item !== null);
  },

  async getProductDetails(
    itemId: string,
    countryCode: string
  ): Promise<NormalizedProductListing | null> {
    const code = countryCode.toUpperCase();
    const meta = getCountryMeta(code);
    const marketplace = meta.amazonDomain;
    const partnerTag = env.amazonCreators.partnerTags[code];

    if (!marketplace || !partnerTag) {
      return null;
    }

    const accessToken = await getAccessToken();
    const response = await fetch(`${CREATORS_API_BASE}/getItems`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'x-marketplace': marketplace,
      },
      body: JSON.stringify({
        itemIds: [itemId],
        itemIdType: 'ASIN',
        partnerTag,
        marketplace,
        resources: [
          'images.primary.large',
          'itemInfo.title',
          'itemInfo.byLineInfo',
          'itemInfo.features',
          'itemInfo.manufactureInfo',
          'itemInfo.externalIds',
          'itemInfo.productInfo',
          'offers.listings.price',
          'offers.listings.savingBasis',
          'offers.listings.availability.message',
          'offers.listings.availability.type',
        ],
      }),
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as {
      itemsResult?: { items?: AmazonCreatorItem[] };
    };
    const item = data.itemsResult?.items?.[0];
    return item ? normalizeAmazonItem(item, code, marketplace) : null;
  },
};

/**
 * Helper to call Amazon Creators GetVariations endpoint for an ASIN.
 * Available for server routes when inspecting parent/child product variants.
 */
export async function getAmazonVariations(asin: string, countryCode: string) {
  const code = countryCode.toUpperCase();
  const meta = getCountryMeta(code);
  const marketplace = meta.amazonDomain;
  const partnerTag = env.amazonCreators.partnerTags[code];
  if (!marketplace || !partnerTag) return [];

  const accessToken = await getAccessToken();
  const response = await fetch(`${CREATORS_API_BASE}/getVariations`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'x-marketplace': marketplace,
    },
    body: JSON.stringify({
      asin,
      variationCount: 10,
      variationPage: 1,
      partnerTag,
      marketplace,
      resources: [
        'itemInfo.title',
        'itemInfo.productInfo',
        'images.primary.medium',
        'variationSummary.price.lowestPrice',
        'variationSummary.price.highestPrice',
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Amazon GetVariations failed (${response.status})`);
  }

  const data = (await response.json()) as {
    variationsResult?: { items?: AmazonCreatorItem[] };
  };
  return (data.variationsResult?.items || [])
    .map((item) => normalizeAmazonItem(item, code, marketplace))
    .filter((item): item is NormalizedProductListing => item !== null);
}
