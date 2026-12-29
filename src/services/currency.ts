import { getCurrencyInfo } from '../config/currencies';
import type { ConvertedPrice, ExchangeRateSnapshot, ProductListing } from '../types';

export function formatMoney(amount: number | null | undefined, currencyCode: string): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return 'Price unavailable';
  }
  const info = getCurrencyInfo(currencyCode);
  try {
    return new Intl.NumberFormat(info.locale, {
      style: 'currency',
      currency: info.code,
      maximumFractionDigits: info.decimals,
      minimumFractionDigits: info.decimals === 0 ? 0 : amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${info.symbol} ${amount.toLocaleString()}`;
  }
}

export function formatRateTimestamp(isoOrDate: string | undefined): string {
  if (!isoOrDate) return '';
  const date = new Date(isoOrDate);
  if (Number.isNaN(date.getTime())) return isoOrDate;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Computes a separate converted estimate strictly from a verified ExchangeRateSnapshot.
 * Never mutates originalPrice or originalCurrency.
 */
export function computeConvertedPrice(
  originalPrice: number | null,
  originalCurrency: string,
  displayCurrency: string,
  snapshot: ExchangeRateSnapshot | null
): ConvertedPrice | null {
  if (originalPrice === null || !Number.isFinite(originalPrice)) return null;
  const from = originalCurrency.toUpperCase();
  const to = displayCurrency.toUpperCase();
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
    amount: Number((originalPrice * rate).toFixed(2)),
    currency: to,
    exchangeRate: Number(rate.toFixed(6)),
    rateDate: snapshot.date,
    convertedAt: snapshot.fetchedAt,
    source: snapshot.source,
  };
}

/**
 * Returns a listing's numeric price in the active display currency for sorting/filtering,
 * returning null when no verified conversion rate exists.
 */
export function getComparablePrice(
  listing: ProductListing,
  displayCurrency: string,
  snapshot: ExchangeRateSnapshot | null
): number | null {
  if (listing.originalPrice === null) return null;
  if (listing.originalCurrency.toUpperCase() === displayCurrency.toUpperCase()) {
    return listing.originalPrice;
  }
  if (
    listing.convertedPrice &&
    listing.convertedPrice.currency.toUpperCase() === displayCurrency.toUpperCase()
  ) {
    return listing.convertedPrice.amount;
  }
  const computed = computeConvertedPrice(
    listing.originalPrice,
    listing.originalCurrency,
    displayCurrency,
    snapshot
  );
  return computed ? computed.amount : null;
}
