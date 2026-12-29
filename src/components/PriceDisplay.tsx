import React from 'react';
import { ArrowRightLeft, Info } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import {
  computeConvertedPrice,
  formatMoney,
  formatRateTimestamp,
} from '../services/currency';
import type { ProductListing } from '../types';

interface PriceDisplayProps {
  listing: ProductListing;
  compact?: boolean;
}

/**
 * Strictly preserves and highlights the retailer's ORIGINAL price and currency.
 * If the user's global display currency differs, displays the converted estimate
 * SEPARATELY alongside the verified exchange rate and conversion date/timestamp.
 */
export const PriceDisplay: React.FC<PriceDisplayProps> = ({
  listing,
  compact = false,
}) => {
  const { preferences, exchangeRates } = usePreferences();
  const displayCurrency = preferences.currencyCode.toUpperCase();
  const origCurrency = listing.originalCurrency.toUpperCase();
  const sameCurrency = origCurrency === displayCurrency;

  const converted = !sameCurrency
    ? listing.convertedPrice &&
      listing.convertedPrice.currency.toUpperCase() === displayCurrency
      ? listing.convertedPrice
      : computeConvertedPrice(
          listing.originalPrice,
          origCurrency,
          displayCurrency,
          exchangeRates
        )
    : null;

  return (
    <div className={compact ? 'space-y-0.5' : 'space-y-1'}>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span
          className={
            compact
              ? 'text-base font-extrabold text-[#2F3A34]'
              : 'text-xl font-extrabold text-[#2F3A34]'
          }
        >
          {formatMoney(listing.originalPrice, origCurrency)}
        </span>
        <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#E9ECE7] text-[#2F3A34] border border-[#A1A79E]">
          {origCurrency}
        </span>
        {listing.listPrice &&
          listing.originalPrice !== null &&
          listing.listPrice > listing.originalPrice && (
            <span className="text-xs text-[#66726B] line-through">
              {formatMoney(listing.listPrice, origCurrency)}
            </span>
          )}
      </div>

      {!sameCurrency && converted && (
        <div className="rounded-lg bg-[#F4ECE4] border border-[#C7AE98] px-2 py-1 text-[11px] text-[#4C3426] space-y-0.5">
          <div className="flex items-center gap-1 font-semibold text-[#754433]">
            <ArrowRightLeft className="w-3 h-3 flex-shrink-0 text-[#8F5642]" />
            <span>
              Est. {formatMoney(converted.amount, converted.currency)}{' '}
              <span className="text-[#5C3A21] font-normal">({converted.currency})</span>
            </span>
          </div>
          {!compact && (
            <p className="text-[10px] text-[#5C3A21] flex items-center gap-1">
              <Info className="w-3 h-3 flex-shrink-0 text-[#8F5642]" />
              <span>
                1 {origCurrency} ≈ {converted.exchangeRate} {converted.currency} · Rate:{' '}
                {converted.rateDate || formatRateTimestamp(converted.convertedAt)}
              </span>
            </p>
          )}
        </div>
      )}

      {!sameCurrency && !converted && listing.originalPrice !== null && (
        <p className="text-[10.5px] text-[#754433] font-medium">
          Listed in {origCurrency} (live conversion to {displayCurrency} unavailable)
        </p>
      )}
    </div>
  );
};
