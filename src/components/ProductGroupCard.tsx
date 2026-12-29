import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  ExternalLink,
  Layers,
  Package,
  Scale,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useComparison } from '../context/ComparisonContext';
import { formatRateTimestamp } from '../services/currency';
import type { ProductGroup } from '../types';
import { PriceDisplay } from './PriceDisplay';
import { Badge } from './UI';

interface ProductGroupCardProps {
  group: ProductGroup;
}

export const ProductGroupCard: React.FC<ProductGroupCardProps> = ({ group }) => {
  const { isInCompare, toggleCompareItem, compareItems, markViewed } = useComparison();

  const confidenceBadge = (() => {
    switch (group.confidenceLevel) {
      case 'exact':
        return (
          <Badge variant="green">
            <ShieldCheck className="w-3 h-3" />
            Exact Match ({group.confidenceScore}%)
          </Badge>
        );
      case 'high':
        return (
          <Badge variant="purple">
            <ShieldCheck className="w-3 h-3" />
            High Match ({group.confidenceScore}%)
          </Badge>
        );
      case 'possible':
        return (
          <Badge variant="amber">
            <AlertTriangle className="w-3 h-3" />
            Possible Match — Verify Variant ({group.confidenceScore}%)
          </Badge>
        );
      default:
        return (
          <Badge variant="slate">
            <Layers className="w-3 h-3" />
            Single Platform Listing
          </Badge>
        );
    }
  })();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-soft overflow-hidden">
      <div className="p-5 flex flex-col md:flex-row gap-5 border-b border-slate-100 bg-lavender-soft/50">
        <div className="w-full md:w-32 h-32 rounded-xl bg-white border border-slate-200 flex items-center justify-center p-2 flex-shrink-0">
          {group.imageUrl ? (
            <img
              src={group.imageUrl}
              alt={group.canonicalTitle}
              className="max-h-full max-w-full object-contain"
              loading="lazy"
            />
          ) : (
            <Package className="w-9 h-9 text-slate-300" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {group.brand && (
              <span className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
                {group.brand}
              </span>
            )}
            {group.model && (
              <span className="text-xs font-semibold text-navy-500">
                Model: {group.model}
              </span>
            )}
            {confidenceBadge}
            <Badge variant="navy">
              {group.platformCount} Platform{group.platformCount === 1 ? '' : 's'}
            </Badge>
          </div>

          <h3 className="text-lg font-extrabold text-navy-900 leading-snug">
            {group.canonicalTitle}
          </h3>

          <p className="text-xs font-semibold text-navy-600">
            Variant: <span className="text-brand-700">{group.variantSummary}</span>
          </p>

          {group.matchReasons.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {group.matchReasons.slice(0, 4).map((reason) => (
                <span
                  key={reason}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-white border border-slate-200 text-navy-600"
                >
                  {reason}
                </span>
              ))}
            </div>
          )}

          {group.distinctVariantWarnings.length > 0 && (
            <div className="space-y-1 pt-1">
              {group.distinctVariantWarnings.map((warn) => (
                <p
                  key={warn}
                  className="text-[11.5px] font-medium text-[#4C2B20] bg-[#F5EAE5] border border-[#B57B66] rounded-lg px-2.5 py-1 inline-flex items-center gap-1.5 mr-2"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-[#8F5642] flex-shrink-0" />
                  {warn}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm text-left min-w-[680px]">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-navy-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-bold">Shopping Platform</th>
              <th className="py-3 px-4 font-bold">Price (Original + Estimate)</th>
              <th className="py-3 px-4 font-bold">Rating</th>
              <th className="py-3 px-4 font-bold">Availability</th>
              <th className="py-3 px-4 font-bold">Updated</th>
              <th className="py-3 px-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D5DBD2]/70">
            {group.listings.map((listing, idx) => {
              const selected = isInCompare(listing.id);
              const full = !selected && compareItems.length >= 4;
              const isOptionA = idx % 2 === 0;

              return (
                <tr
                  key={listing.id}
                  className={`transition-colors ${
                    isOptionA
                      ? 'hover:bg-[#E9ECE7]/60'
                      : 'bg-[#F4ECE4]/30 hover:bg-[#F4ECE4]/70'
                  }`}
                >
                  <td className="py-3.5 px-4">
                    <div className="space-y-0.5">
                      <Link
                        to={`/product/${encodeURIComponent(listing.platformId)}/${encodeURIComponent(listing.itemId)}`}
                        state={{ listing, group }}
                        onClick={() => markViewed(listing)}
                        className="font-bold text-navy-900 hover:text-brand-700"
                      >
                        {listing.platformName}
                      </Link>
                      <p className="text-[11px] text-navy-500 line-clamp-1 max-w-[220px]">
                        {listing.title}
                      </p>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <PriceDisplay listing={listing} compact />
                  </td>
                  <td className="py-3.5 px-4">
                    {listing.rating !== null && listing.rating !== undefined ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-navy-900">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        {listing.rating.toFixed(1)}
                        {listing.reviewCount ? (
                          <span className="text-navy-400 font-normal">
                            ({listing.reviewCount.toLocaleString()})
                          </span>
                        ) : null}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">Not listed</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    {listing.availability ? (
                      <span
                        className={
                          listing.inStock === false
                            ? 'text-rose-600 font-semibold'
                            : listing.inStock === true
                              ? 'text-emerald-700 font-semibold'
                              : 'text-navy-600'
                        }
                      >
                        {listing.availability}
                      </span>
                    ) : (
                      <span className="text-slate-400">Check site</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-navy-500 whitespace-nowrap">
                    {formatRateTimestamp(listing.lastUpdated)}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={full}
                        onClick={() => toggleCompareItem(listing)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition-all disabled:opacity-40 ${
                          selected
                            ? 'btn-terracotta'
                            : 'btn-evergreen'
                        }`}
                      >
                        {selected ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Scale className="w-3.5 h-3.5" />
                        )}
                        {selected ? 'Added' : 'Compare'}
                      </button>
                      <a
                        href={listing.productUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 bg-white text-navy-900 hover:border-brand-400 hover:bg-lavender-soft inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        View on {listing.platformName}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
