import type { MarketplaceAdapter } from './types.js';

function createPlaceholderAdapter(config: {
  id: string;
  name: string;
  supportedCountries: string[];
  docsUrl: string;
  reason: string;
}): MarketplaceAdapter {
  return {
    id: config.id,
    getDisplayName() {
      return config.name;
    },
    supportedCountries: config.supportedCountries,
    docsUrl: config.docsUrl,
    getConnectionStatus() {
      return 'awaiting_integration';
    },
    getStatusMessage() {
      return config.reason;
    },
    async search() {
      return [];
    },
  };
}

/**
 * Extensible regional marketplace adapter slots.
 * Add official API/feed implementations here without modifying search orchestration.
 */
export const extensibleAdapters: MarketplaceAdapter[] = [
  createPlaceholderAdapter({
    id: 'croma',
    name: 'Croma',
    supportedCountries: ['IN'],
    docsUrl: 'https://www.croma.com/',
    reason:
      'Awaiting official partner feed / API integration. No synthetic data is returned.',
  }),
  createPlaceholderAdapter({
    id: 'reliance_digital',
    name: 'Reliance Digital',
    supportedCountries: ['IN'],
    docsUrl: 'https://www.reliancedigital.in/',
    reason:
      'Awaiting official partner feed / API integration. No synthetic data is returned.',
  }),
  createPlaceholderAdapter({
    id: 'bestbuy',
    name: 'Best Buy',
    supportedCountries: ['US', 'CA'],
    docsUrl: 'https://bestbuyapis.github.io/api-documentation/',
    reason:
      'Awaiting Best Buy Developer API key integration. Add a dedicated adapter when approved.',
  }),
  createPlaceholderAdapter({
    id: 'walmart',
    name: 'Walmart',
    supportedCountries: ['US', 'CA'],
    docsUrl: 'https://developer.walmart.com/',
    reason:
      'Awaiting Walmart Affiliate API credentials. No synthetic data is returned.',
  }),
  createPlaceholderAdapter({
    id: 'ebay',
    name: 'eBay',
    supportedCountries: ['US', 'GB', 'DE', 'FR', 'AU', 'CA'],
    docsUrl: 'https://developer.ebay.com/api-docs/buy/browse/overview.html',
    reason:
      'Awaiting eBay Browse API OAuth credentials. Add a dedicated adapter when approved.',
  }),
];
