import { env } from '../config/env.js';
import type { ConvertedPrice, ExchangeRateSnapshot } from '../types/index.js';

const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const cache = new Map<string, { snapshot: ExchangeRateSnapshot; expiresAt: number }>();

/**
 * Fetches latest live exchange rates from Frankfurter (free, no API key required).
 * Never invents fallback rates: if unavailable, returns available: false.
 */
export async function getExchangeRates(baseCurrency: string): Promise<ExchangeRateSnapshot> {
  const base = baseCurrency.toUpperCase();
  const cached = cache.get(base);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.snapshot;
  }

  try {
    const url = new URL(env.fxApiUrl);
    url.searchParams.set('base', base);

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`FX API returned HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      base?: string;
      date?: string;
      rates?: Record<string, number>;
    };

    const snapshot: ExchangeRateSnapshot = {
      base: data.base || base,
      rates: { ...(data.rates || {}), [base]: 1 },
      date: data.date || new Date().toISOString().slice(0, 10),
      fetchedAt: new Date().toISOString(),
      source: 'Frankfurter (European Central Bank reference rates)',
      available: true,
    };

    cache.set(base, {
      snapshot,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return snapshot;
  } catch (err) {
    return {
      base,
      rates: { [base]: 1 },
      date: '',
      fetchedAt: new Date().toISOString(),
      source: 'Frankfurter Exchange Rate API',
      available: false,
      error:
        err instanceof Error
          ? `Exchange rate lookup unavailable: ${err.message}`
          : 'Exchange rate lookup unavailable.',
    };
  }
}

/**
 * Converts an amount using an ExchangeRateSnapshot whose base equals fromCurrency.
 * Returns null if no verified live rate is available.
 */
export function convertWithSnapshot(
  amount: number | null,
  fromCurrency: string,
  toCurrency: string,
  snapshot: ExchangeRateSnapshot | null
): ConvertedPrice | null {
  if (amount === null || !Number.isFinite(amount)) return null;
  const from = fromCurrency.toUpperCase();
  const to = toCurrency.toUpperCase();
  if (from === to) return null;
  if (!snapshot || !snapshot.available) return null;

  const base = snapshot.base.toUpperCase();
  let rate: number | undefined;

  if (base === from) {
    rate = snapshot.rates[to];
  } else if (base === to) {
    const inverse = snapshot.rates[from];
    if (inverse && inverse > 0) rate = 1 / inverse;
  } else {
    const toRate = snapshot.rates[to];
    const fromRate = snapshot.rates[from];
    if (toRate && fromRate && fromRate > 0) rate = toRate / fromRate;
  }

  if (!rate || !Number.isFinite(rate)) return null;

  return {
    amount: Number((amount * rate).toFixed(2)),
    currency: to,
    exchangeRate: Number(rate.toFixed(6)),
    rateDate: snapshot.date,
    convertedAt: snapshot.fetchedAt,
    source: snapshot.source,
  };
}
