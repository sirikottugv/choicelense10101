import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Clock,
  ExternalLink,
  Package,
  Scale,
  Star,
} from 'lucide-react';
import { PriceDisplay } from '../components/PriceDisplay';
import { Badge, EmptyState, Spinner } from '../components/UI';
import { useComparison } from '../context/ComparisonContext';
import { usePreferences } from '../context/PreferencesContext';
import { fetchProductDetails } from '../services/api';
import { formatRateTimestamp } from '../services/currency';
import type { ProductGroup, ProductListing } from '../types';

export const ProductDetailPage: React.FC = () => {
  const { platformId = '', itemId = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { listing?: ProductListing; group?: ProductGroup } | null;

  const { country, currency } = usePreferences();
  const { isInCompare, toggleCompareItem, markViewed } = useComparison();

  const [listing, setListing] = useState<ProductListing | null>(state?.listing || null);
  const [variations, setVariations] = useState<ProductListing[]>([]);
  const [loading, setLoading] = useState(!state?.listing);
  const [error, setError] = useState('');

  useEffect(() => {
    if (state?.listing) {
      setListing(state.listing);
      markViewed(state.listing);
      setLoading(false);
    }

    if (platformId === 'manual' || !platformId || !itemId) return;

    let cancelled = false;
    fetchProductDetails(platformId, itemId, country.code, currency.code)
      .then((res) => {
        if (cancelled) return;
        setListing(res.product);
        setVariations(res.variations || []);
        markViewed(res.product);
      })
      .catch((err) => {
        if (cancelled || state?.listing) return;
        setError(err instanceof Error ? err.message : 'Unable to load product details.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [platformId, itemId, country.code, currency.code, state?.listing, markViewed]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 flex justify-center">
        <Spinner className="w-7 h-7 text-brand-700" label="Loading product details..." />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          icon={<Package className="w-6 h-6" />}
          title="Product details unavailable"
          description={
            error ||
            'Open this product directly from your search results to view cached specifications and live offers.'
          }
          action={
            <Link
              to="/"
              className="px-4 py-2 rounded-xl text-sm font-bold btn-primary"
            >
              Back to Home
            </Link>
          }
        />
      </div>
    );
  }

  const selected = isInCompare(listing.id);
  const groupListings = state?.group?.listings || [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-600 hover:text-navy-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="rounded-3xl border border-slate-200 bg-white shadow-soft p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 h-72 sm:h-96 rounded-2xl bg-lavender-soft border border-slate-100 flex items-center justify-center p-6">
          {listing.imageUrl ? (
            <img
              src={listing.imageUrl}
              alt={listing.title}
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            <Package className="w-16 h-16 text-slate-300" />
          )}
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="navy">{listing.platformName}</Badge>
            {listing.brand && <Badge variant="purple">{listing.brand}</Badge>}
            {listing.model && (
              <span className="text-xs font-semibold text-navy-500">
                Model: {listing.model}
              </span>
            )}
            {listing.sourceType === 'manual_entry' && (
              <Badge variant="amber">Manual Entry</Badge>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 leading-tight">
            {listing.title}
          </h1>

          {listing.rating !== null && listing.rating !== undefined && (
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-900">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              {listing.rating.toFixed(1)}
              {listing.reviewCount ? (
                <span className="text-navy-500 font-medium">
                  ({listing.reviewCount.toLocaleString()} reviews)
                </span>
              ) : null}
            </div>
          )}

          <div className="rounded-2xl bg-lavender-soft border border-lavender-border p-4 space-y-2">
            <PriceDisplay listing={listing} />
            <div className="flex flex-wrap items-center gap-4 text-xs text-navy-600 pt-1">
              <span>
                Availability:{' '}
                <strong className="text-navy-900">
                  {listing.availability || 'Check retailer site'}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Updated {formatRateTimestamp(listing.lastUpdated)}
              </span>
            </div>
          </div>

          {listing.description && (
            <p className="text-sm text-navy-600 leading-relaxed">{listing.description}</p>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={listing.productUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl text-sm font-bold btn-purple inline-flex items-center gap-2"
            >
              View on {listing.platformName}
              <ExternalLink className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => toggleCompareItem(listing)}
              className={`px-6 py-3 rounded-xl text-sm font-bold inline-flex items-center gap-2 border transition-colors ${
                selected
                  ? 'bg-brand-100 border-brand-300 text-brand-800'
                  : 'bg-navy-900 border-navy-900 text-white hover:bg-navy-800'
              }`}
            >
              {selected ? <Check className="w-4 h-4" /> : <Scale className="w-4 h-4" />}
              {selected ? 'Added to Comparison' : 'Add to Comparison'}
            </button>
          </div>
        </div>
      </div>

      {/* Multi-platform offers for the same matched group */}
      {groupListings.length > 1 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-4">
          <h2 className="text-lg font-extrabold text-navy-900">
            Matched Listings Across Platforms
          </h2>
          <div className="divide-y divide-slate-100">
            {groupListings.map((offer) => (
              <div
                key={offer.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-bold text-navy-900">{offer.platformName}</p>
                  <p className="text-xs text-navy-500 line-clamp-1 max-w-md">
                    {offer.title}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <PriceDisplay listing={offer} compact />
                  <a
                    href={offer.productUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 hover:bg-lavender-soft inline-flex items-center gap-1"
                  >
                    View on {offer.platformName}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Specifications */}
      {Object.keys(listing.specs || {}).length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-4">
          <h2 className="text-lg font-extrabold text-navy-900">Specifications</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
            {Object.entries(listing.specs).map(([k, v]) => (
              <div
                key={k}
                className="flex justify-between gap-4 border-b border-slate-100 pb-2"
              >
                <dt className="font-semibold text-navy-500">{k}</dt>
                <dd className="font-medium text-navy-900 text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {variations.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-4">
          <h2 className="text-lg font-extrabold text-navy-900">Other Variations</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {variations.map((v) => (
              <div
                key={v.id}
                className="rounded-xl border border-slate-200 p-3.5 space-y-1.5"
              >
                <p className="text-xs font-bold text-navy-900 line-clamp-2">{v.title}</p>
                <PriceDisplay listing={v} compact />
                <a
                  href={v.productUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-brand-700 hover:underline inline-flex items-center gap-1"
                >
                  Open listing <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
