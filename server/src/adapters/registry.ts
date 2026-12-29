import { amazonCreatorsAdapter } from './amazonCreators.js';
import { flipkartAffiliateAdapter } from './flipkartAffiliate.js';
import { serpapiShoppingAdapter } from './serpapiShopping.js';
import { extensibleAdapters } from './extensibleStubs.js';
import type { MarketplaceAdapter } from './types.js';

const ALL_ADAPTERS: MarketplaceAdapter[] = [
  amazonCreatorsAdapter,
  flipkartAffiliateAdapter,
  serpapiShoppingAdapter,
  ...extensibleAdapters,
];

export function getAllAdapters(): MarketplaceAdapter[] {
  return ALL_ADAPTERS;
}

export function getAdaptersForCountry(countryCode: string): MarketplaceAdapter[] {
  const code = countryCode.toUpperCase();
  return ALL_ADAPTERS.filter((adapter) =>
    adapter.supportedCountries.includes(code)
  );
}

export function getAdapterById(id: string): MarketplaceAdapter | undefined {
  return ALL_ADAPTERS.find((adapter) => adapter.id === id);
}
