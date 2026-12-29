import { getAdaptersForCountry } from '../adapters/registry.js';
import type {
  NormalizedProductListing,
  PlatformSearchStatus,
  SearchResponse,
} from '../types/index.js';
import { convertWithSnapshot, getExchangeRates } from './exchangeRates.js';
import { matchAndGroupListings } from './productMatcher.js';

export async function runMultiPlatformSearch(params: {
  query: string;
  countryCode: string;
  displayCurrency: string;
}): Promise<SearchResponse> {
  const query = params.query.trim();
  const countryCode = params.countryCode.toUpperCase();
  const displayCurrency = params.displayCurrency.toUpperCase();
  const adapters = getAdaptersForCountry(countryCode);

  const platformStatuses: PlatformSearchStatus[] = [];
  const runnableAdapters = [];

  for (const adapter of adapters) {
    const connStatus = adapter.getConnectionStatus(countryCode);
    if (connStatus !== 'connected') {
      platformStatuses.push({
        platformId: adapter.id,
        platformName: adapter.getDisplayName(countryCode),
        connectionStatus: connStatus,
        state: connStatus,
        resultCount: 0,
        message: adapter.getStatusMessage(countryCode),
        docsUrl: adapter.docsUrl,
        requiredEnvVars: adapter.requiredEnvVars,
      });
    } else {
      runnableAdapters.push(adapter);
    }
  }

  // Kick off live FX lookup concurrently with marketplace searches
  const fxPromise = getExchangeRates(displayCurrency);

  const adapterPromises = runnableAdapters.map(async (adapter) => {
    const startedAt = Date.now();
    try {
      const items = await adapter.search(query, countryCode);
      const durationMs = Date.now() - startedAt;
      return {
        status: {
          platformId: adapter.id,
          platformName: adapter.getDisplayName(countryCode),
          connectionStatus: 'connected' as const,
          state:
            items.length > 0
              ? ('results_received' as const)
              : ('no_matches' as const),
          resultCount: items.length,
          message:
            items.length > 0
              ? `Results received (${items.length})`
              : 'No matching listings returned for this query.',
          durationMs,
          docsUrl: adapter.docsUrl,
        },
        items,
      };
    } catch (err) {
      const durationMs = Date.now() - startedAt;
      return {
        status: {
          platformId: adapter.id,
          platformName: adapter.getDisplayName(countryCode),
          connectionStatus: 'connected' as const,
          state: 'error' as const,
          resultCount: 0,
          message:
            err instanceof Error
              ? `Request failed: ${err.message}`
              : 'Marketplace request failed unexpectedly.',
          durationMs,
          docsUrl: adapter.docsUrl,
        },
        items: [] as NormalizedProductListing[],
      };
    }
  });

  const [fxSnapshot, settled] = await Promise.all([
    fxPromise,
    Promise.all(adapterPromises),
  ]);

  const rawListings: NormalizedProductListing[] = [];
  for (const entry of settled) {
    platformStatuses.push(entry.status);
    rawListings.push(...entry.items);
  }

  // Attach convertedPrice ONLY when original currency differs from displayCurrency
  // Never overwrite originalPrice or originalCurrency!
  const enrichedListings = rawListings.map((listing) => {
    if (listing.originalCurrency.toUpperCase() === displayCurrency) {
      return { ...listing, convertedPrice: null };
    }
    const converted = convertWithSnapshot(
      listing.originalPrice,
      listing.originalCurrency,
      displayCurrency,
      fxSnapshot
    );
    return {
      ...listing,
      convertedPrice: converted,
    };
  });

  const { listings, groups } = matchAndGroupListings(
    enrichedListings,
    displayCurrency
  );

  return {
    query,
    countryCode,
    displayCurrency,
    searchedAt: new Date().toISOString(),
    platforms: platformStatuses,
    groups,
    listings,
    exchangeRates: fxSnapshot,
    totalListings: listings.length,
    totalGroups: groups.length,
    liveSourcesConnected: runnableAdapters.length,
  };
}
