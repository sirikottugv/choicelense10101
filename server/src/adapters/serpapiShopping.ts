import { env } from '../config/env.js';
import { getCountryMeta } from '../config/marketplaces.js';
import type {
  AdapterConnectionStatus,
  NormalizedProductListing,
} from '../types/index.js';
import type { MarketplaceAdapter } from './types.js';

const SERPAPI_ENDPOINT = 'https://serpapi.com/search.json';

interface SerpShoppingResult {
  position?: number;
  title?: string;
  product_link?: string;
  link?: string;
  product_id?: string;
  source?: string;
  price?: string;
  extracted_price?: number;
  rating?: number;
  reviews?: number;
  thumbnail?: string;
  delivery?: string;
  extensions?: string[];
}

function detectCurrencyFromPriceString(
  priceText: string | undefined,
  fallbackCurrency: string
): string {
  if (!priceText) return fallbackCurrency;
  if (priceText.includes('₹') || /\bINR\b/i.test(priceText)) return 'INR';
  if (priceText.includes('£') || /\bGBP\b/i.test(priceText)) return 'GBP';
  if (priceText.includes('€') || /\bEUR\b/i.test(priceText)) return 'EUR';
  if (priceText.includes('¥') || /\bJPY\b/i.test(priceText)) return 'JPY';
  if (priceText.includes('CA$') || priceText.includes('C$')) return 'CAD';
  if (priceText.includes('A$') || priceText.includes('AU$')) return 'AUD';
  if (priceText.includes('S$') || /\bSGD\b/i.test(priceText)) return 'SGD';
  if (/\bAED\b/i.test(priceText)) return 'AED';
  if (priceText.includes('$')) return fallbackCurrency === 'CAD' || fallbackCurrency === 'AUD' || fallbackCurrency === 'SGD' ? fallbackCurrency : 'USD';
  return fallbackCurrency;
}

function extractDomain(urlString: string | undefined): string {
  if (!urlString) return 'google.com';
  try {
    return new URL(urlString).hostname.replace(/^www\./, '');
  } catch {
    return 'google.com';
  }
}

export const serpapiShoppingAdapter: MarketplaceAdapter = {
  id: 'google_shopping',
  getDisplayName() {
    return 'Multi-Retailer Web Shopping (SerpAPI)';
  },
  supportedCountries: ['IN', 'US', 'GB', 'CA', 'AU', 'DE', 'FR', 'JP', 'SG', 'AE'],
  docsUrl: 'https://serpapi.com/google-shopping-api',
  requiredEnvVars: ['SERPAPI_KEY'],

  getConnectionStatus(): AdapterConnectionStatus {
    return env.serpapiKey ? 'connected' : 'not_configured';
  },

  getStatusMessage(): string {
    if (!env.serpapiKey) {
      return 'Optional provider not connected — add SERPAPI_KEY in server/.env to search multiple retailers via Google Shopping.';
    }
    return 'Connected to SerpAPI Google Shopping.';
  },

  async search(query: string, countryCode: string): Promise<NormalizedProductListing[]> {
    if (!env.serpapiKey) return [];

    const code = countryCode.toUpperCase();
    const meta = getCountryMeta(code);

    const url = new URL(SERPAPI_ENDPOINT);
    url.searchParams.set('engine', 'google_shopping');
    url.searchParams.set('q', query);
    url.searchParams.set('gl', code.toLowerCase());
    url.searchParams.set('hl', meta.languageCode);
    url.searchParams.set('location', meta.serpapiLocation);
    url.searchParams.set('api_key', env.serpapiKey);

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(
        `SerpAPI Google Shopping failed (${response.status}): ${body.slice(0, 220)}`
      );
    }

    const data = (await response.json()) as {
      shopping_results?: SerpShoppingResult[];
    };

    const results = data.shopping_results || [];
    return results
      .slice(0, 18)
      .map((item, idx): NormalizedProductListing | null => {
        const title = item.title?.trim();
        const productUrl = item.link || item.product_link;
        if (!title || !productUrl) return null;

        const merchant = item.source?.trim() || 'Online Store';
        const price =
          typeof item.extracted_price === 'number' ? item.extracted_price : null;
        const currency = detectCurrencyFromPriceString(
          item.price,
          meta.defaultCurrency
        );

        const specs: Record<string, string> = {};
        if (item.delivery) specs.Delivery = item.delivery;
        (item.extensions || []).slice(0, 4).forEach((ext, i) => {
          specs[`Note ${i + 1}`] = ext;
        });

        const itemId = item.product_id || `serp-${idx}-${Date.now()}`;
        const slug = merchant.toLowerCase().replace(/[^a-z0-9]+/g, '-');

        return {
          id: `serp-${slug}-${itemId}`,
          itemId,
          platformId: `serp_${slug}`,
          platformName: merchant,
          platformDomain: extractDomain(productUrl),
          countryCode: code,
          title,
          brand: '',
          model: '',
          imageUrl: item.thumbnail,
          productUrl,
          originalPrice: price,
          originalCurrency: currency,
          rating: typeof item.rating === 'number' ? item.rating : null,
          reviewCount: typeof item.reviews === 'number' ? item.reviews : null,
          availability: item.delivery || undefined,
          inStock: null,
          specs,
          variant: {},
          identifiers: { sku: item.product_id },
          lastUpdated: new Date().toISOString(),
          sourceType: 'live_api',
        };
      })
      .filter((item): item is NormalizedProductListing => item !== null);
  },
};
