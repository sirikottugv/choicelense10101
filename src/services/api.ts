import type {
  AIAnalysisResult,
  ExchangeRateSnapshot,
  PlatformStatus,
  ProductListing,
  SearchResponse,
} from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(
      (errBody as { error?: string }).error || `API request failed (${response.status})`
    );
  }

  return (await response.json()) as T;
}

export async function fetchPlatforms(countryCode: string): Promise<{
  countryCode: string;
  geminiConfigured: boolean;
  geminiModel: string;
  platforms: PlatformStatus[];
}> {
  return apiFetch(`/api/platforms?country=${encodeURIComponent(countryCode)}`);
}

export async function searchProducts(params: {
  query: string;
  countryCode: string;
  displayCurrency: string;
}): Promise<SearchResponse> {
  const qs = new URLSearchParams({
    q: params.query,
    country: params.countryCode,
    displayCurrency: params.displayCurrency,
  });
  return apiFetch(`/api/search?${qs.toString()}`);
}

export async function fetchProductDetails(
  platformId: string,
  itemId: string,
  countryCode: string,
  displayCurrency: string
): Promise<{ product: ProductListing; variations: ProductListing[] }> {
  const qs = new URLSearchParams({
    country: countryCode,
    displayCurrency,
  });
  return apiFetch(
    `/api/product/${encodeURIComponent(platformId)}/${encodeURIComponent(itemId)}?${qs.toString()}`
  );
}

export async function fetchExchangeRates(
  baseCurrency: string
): Promise<ExchangeRateSnapshot> {
  return apiFetch(`/api/fx?base=${encodeURIComponent(baseCurrency)}`);
}

export async function requestAIAnalysis(params: {
  items: ProductListing[];
  countryCode: string;
  displayCurrency: string;
  userPriority?: string;
}): Promise<AIAnalysisResult> {
  const payload = {
    countryCode: params.countryCode,
    displayCurrency: params.displayCurrency,
    userPriority: params.userPriority,
    items: params.items.map((item) => ({
      id: item.id,
      title: item.title,
      brand: item.brand,
      model: item.model,
      platformName: item.platformName,
      productUrl: item.productUrl,
      originalPrice: item.originalPrice,
      originalCurrency: item.originalCurrency,
      convertedPrice: item.convertedPrice?.amount ?? null,
      displayCurrency: item.convertedPrice?.currency || params.displayCurrency,
      exchangeRate: item.convertedPrice?.exchangeRate ?? null,
      conversionDate: item.convertedPrice?.rateDate ?? null,
      rating: item.rating ?? null,
      reviewCount: item.reviewCount ?? null,
      availability: item.availability,
      specs: item.specs,
      variant: item.variant,
      sourceType: item.sourceType,
    })),
  };

  return apiFetch('/api/ai/analyze', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function checkBackendHealth(): Promise<{
  ok: boolean;
  geminiConfigured: boolean;
}> {
  return apiFetch('/api/health');
}
