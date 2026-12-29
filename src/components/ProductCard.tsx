import React from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Clock,
  ExternalLink,
  Package,
  Scale,
  Star,
  Store,
} from 'lucide-react';
import { useComparison } from '../context/ComparisonContext';
import { formatRateTimestamp } from '../services/currency';
import type { ProductListing } from '../types';
import { PriceDisplay } from './PriceDisplay';
import { Badge } from './UI';

interface ProductCardProps {
  listing: ProductListing;
}

export const ProductCard: React.FC<ProductCardProps> = ({ listing }) => {
  const { isInCompare, toggleCompareItem, compareItems, markViewed } = useComparison();
  const selected = isInCompare(listing.id);
  const full = !selected && compareItems.length >= 4;

  const variantPills = [
    listing.variant.storage,
    listing.variant.ram ? `${listing.variant.ram} RAM` : undefined,
    listing.variant.size,
    listing.variant.color,
  ].filter(Boolean) as string[];

  const specEntries = Object.entries(listing.specs || {}).slice(0, 3);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft hover:shadow-card hover:border-brand-300 transition-all flex flex-col gap-3">
      <div className="relative h-44 rounded-xl bg-lavender-soft border border-slate-100 flex items-center justify-center overflow-hidden p-3">
        {listing.imageUrl ? (
          <img
            src={listing.imageUrl}
            alt={listing.title}
            className="max-h-full max-w-full object-contain"
            loading="lazy"
          />
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-slate-400">
            <Package className="w-10 h-10" />
            <span className="text-[11px] font-medium">No image provided</span>
          </div>
        )}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          <Badge variant="navy">
            <Store className="w-3 h-3" />
            {listing.platformName}
          </Badge>
          {listing.sourceType === 'manual_entry' && (
            <Badge variant="purple">Manual Entry</Badge>
          )}
        </div>
      </div>

      <div className="space-y-1.5 flex-1">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-bold uppercase tracking-wider text-brand-700 truncate">
            {listing.brand || 'Brand N/A'}
            {listing.model ? ` · ${listing.model}` : ''}
          </span>
          {listing.rating !== null && listing.rating !== undefined && (
            <span className="inline-flex items-center gap-1 font-bold text-navy-900 flex-shrink-0">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {listing.rating.toFixed(1)}
              {listing.reviewCount ? (
                <span className="text-navy-400 font-normal">
                  ({listing.reviewCount.toLocaleString()})
                </span>
              ) : null}
            </span>
          )}
        </div>

        <Link
          to={`/product/${encodeURIComponent(listing.platformId)}/${encodeURIComponent(listing.itemId)}`}
          state={{ listing }}
          onClick={() => markViewed(listing)}
          className="block text-sm font-bold text-navy-900 hover:text-brand-700 transition-colors line-clamp-2 leading-snug"
        >
          {listing.title}
        </Link>

        {variantPills.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {variantPills.map((v) => (
              <span
                key={v}
                className="px-2 py-0.5 rounded-md bg-lavender text-brand-800 border border-brand-200/70 text-[10.5px] font-semibold capitalize"
              >
                {v}
              </span>
            ))}
          </div>
        )}

        {specEntries.length > 0 && (
          <dl className="pt-1 space-y-0.5 text-[11.5px] text-navy-600">
            {specEntries.map(([k, v]) => (
              <div key={k} className="flex gap-1.5 truncate">
                <dt className="font-semibold text-navy-700 flex-shrink-0">{k}:</dt>
                <dd className="truncate">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <div className="pt-3 border-t border-slate-100 space-y-2.5">
        <PriceDisplay listing={listing} compact />

        <div className="flex items-center justify-between gap-2 text-[11px] text-navy-500">
          <span>
            {listing.availability ? (
              <span
                className={
                  listing.inStock === false
                    ? 'text-rose-600 font-semibold'
                    : listing.inStock === true
                      ? 'text-emerald-700 font-semibold'
                      : ''
                }
              >
                {listing.availability}
              </span>
            ) : (
              'Availability on retailer site'
            )}
          </span>
          <span className="inline-flex items-center gap-1 flex-shrink-0">
            <Clock className="w-3 h-3" />
            {formatRateTimestamp(listing.lastUpdated).split(',')[0]}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={full}
            onClick={() => toggleCompareItem(listing)}
            className={`py-2 px-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all disabled:opacity-40 ${
              selected
                ? 'btn-terracotta'
                : 'btn-evergreen'
            }`}
          >
            {selected ? <Check className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
            {selected ? 'Selected' : 'Compare'}
          </button>

          <a
            href={listing.productUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2 px-2.5 rounded-xl text-xs font-bold border border-slate-200 bg-white text-navy-900 hover:border-brand-400 hover:bg-lavender-soft inline-flex items-center justify-center gap-1 truncate transition-colors"
            title={`View on ${listing.platformName}`}
          >
            <span className="truncate">View on {listing.platformName}</span>
            <ExternalLink className="w-3 h-3 flex-shrink-0" />
          </a>
        </div>
      </div>
    </article>
  );
};
