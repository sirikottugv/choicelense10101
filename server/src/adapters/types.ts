import type {
  AdapterConnectionStatus,
  NormalizedProductListing,
} from '../types/index.js';

export interface MarketplaceAdapter {
  id: string;
  getDisplayName(countryCode: string): string;
  supportedCountries: string[];
  docsUrl?: string;
  requiredEnvVars?: string[];
  getConnectionStatus(countryCode: string): AdapterConnectionStatus;
  getStatusMessage(countryCode: string): string;
  search(query: string, countryCode: string): Promise<NormalizedProductListing[]>;
  getProductDetails?(
    itemId: string,
    countryCode: string
  ): Promise<NormalizedProductListing | null>;
}
