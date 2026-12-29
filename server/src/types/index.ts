export type AdapterConnectionStatus =
  | 'connected'
  | 'not_configured'
  | 'awaiting_integration';

export type SearchPlatformState =
  | 'results_received'
  | 'no_matches'
  | 'not_configured'
  | 'awaiting_integration'
  | 'error';

export interface VariantAttributes {
  storage?: string;
  ram?: string;
  color?: string;
  size?: string;
  modelNumber?: string;
  edition?: string;
}

export interface ProductIdentifiers {
  asin?: string;
  fsn?: string;
  gtin?: string;
  ean?: string;
  upc?: string;
  mpn?: string;
  sku?: string;
}

export interface ConvertedPrice {
  amount: number;
  currency: string;
  exchangeRate: number;
  rateDate: string;
  convertedAt: string;
  source: string;
}

export interface NormalizedProductListing {
  id: string;
  itemId: string;
  platformId: string;
  platformName: string;
  platformDomain: string;
  countryCode: string;
  title: string;
  brand: string;
  model: string;
  description?: string;
  imageUrl?: string;
  productUrl: string;
  originalPrice: number | null;
  originalCurrency: string;
  listPrice?: number | null;
  convertedPrice?: ConvertedPrice | null;
  rating?: number | null;
  reviewCount?: number | null;
  availability?: string;
  inStock?: boolean | null;
  specs: Record<string, string>;
  variant: VariantAttributes;
  identifiers: ProductIdentifiers;
  offers?: string[];
  lastUpdated: string;
  sourceType: 'live_api' | 'manual_entry';
}

export type MatchConfidenceLevel =
  | 'exact'
  | 'high'
  | 'possible'
  | 'single_listing';

export interface ProductGroup {
  groupId: string;
  canonicalTitle: string;
  brand: string;
  model: string;
  variantKey: string;
  variantSummary: string;
  imageUrl?: string;
  confidenceLevel: MatchConfidenceLevel;
  confidenceScore: number; // 0-100
  matchReasons: string[];
  distinctVariantWarnings: string[];
  listings: NormalizedProductListing[];
  lowestOriginalPriceInDisplay?: {
    amount: number;
    currency: string;
    isConverted: boolean;
    platformName: string;
  } | null;
  platformCount: number;
}

export interface PlatformSearchStatus {
  platformId: string;
  platformName: string;
  connectionStatus: AdapterConnectionStatus;
  state: SearchPlatformState;
  resultCount: number;
  message: string;
  durationMs?: number;
  docsUrl?: string;
  requiredEnvVars?: string[];
}

export interface ExchangeRateSnapshot {
  base: string;
  rates: Record<string, number>;
  date: string;
  fetchedAt: string;
  source: string;
  available: boolean;
  error?: string;
}

export interface SearchResponse {
  query: string;
  countryCode: string;
  displayCurrency: string;
  searchedAt: string;
  platforms: PlatformSearchStatus[];
  groups: ProductGroup[];
  listings: NormalizedProductListing[];
  exchangeRates: ExchangeRateSnapshot | null;
  totalListings: number;
  totalGroups: number;
  liveSourcesConnected: number;
}

export interface AIAnalysisItemInput {
  id: string;
  title: string;
  brand: string;
  model: string;
  platformName: string;
  productUrl: string;
  originalPrice: number | null;
  originalCurrency: string;
  convertedPrice?: number | null;
  displayCurrency?: string;
  exchangeRate?: number | null;
  conversionDate?: string | null;
  rating?: number | null;
  reviewCount?: number | null;
  availability?: string;
  specs: Record<string, string>;
  variant?: VariantAttributes;
  sourceType?: 'live_api' | 'manual_entry';
}

export interface AIAnalysisRequest {
  items: AIAnalysisItemInput[];
  countryCode: string;
  displayCurrency: string;
  userPriority?: string;
}

export interface AIItemBreakdown {
  id: string;
  title: string;
  platformName: string;
  strengths: string[];
  weaknesses: string[];
  bestFor: string;
}

export interface AIAnalysisResponse {
  configured: boolean;
  model?: string;
  generatedAt: string;
  executiveSummary: string;
  recommendedPick?: {
    id: string;
    title: string;
    platformName: string;
    reason: string;
  };
  bestValuePick?: {
    id: string;
    title: string;
    platformName: string;
    reason: string;
  };
  keyDifferences: string[];
  priceAndCurrencyNotes: string;
  itemBreakdowns: AIItemBreakdown[];
  limitationsAndCaveats: string[];
  error?: string;
}
