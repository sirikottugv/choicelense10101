import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Filter,
  LayoutGrid,
  Layers,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
} from 'lucide-react';
import { ManualListingModal } from '../components/ManualListingModal';
import { PlatformStatusBar } from '../components/PlatformStatusBar';
import { ProductCard } from '../components/ProductCard';
import { ProductGroupCard } from '../components/ProductGroupCard';
import { EmptyState, Spinner } from '../components/UI';
import { useComparison } from '../context/ComparisonContext';
import { usePreferences } from '../context/PreferencesContext';
import { searchProducts } from '../services/api';
import { getComparablePrice } from '../services/currency';
import type { ProductListing, SearchResponse } from '../types';

type SortOption = 'relevant' | 'price_asc' | 'price_desc' | 'rating_desc';
type ViewMode = 'grouped' | 'grid';

export const SearchResultsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeQuery = searchParams.get('q') || '';

  const { country, currency, exchangeRates, preferenceVersion, platforms: configPlatforms } =
    usePreferences();
  const { customListings } = useComparison();

  const [inputQuery, setInputQuery] = useState(activeQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [response, setResponse] = useState<SearchResponse | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('grouped');
  const [manualOpen, setManualOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Filters
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedPlatform, setSelectedPlatform] = useState('all');
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [featureQuery, setFeatureQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('relevant');

  useEffect(() => {
    setInputQuery(activeQuery);
  }, [activeQuery]);

  // Re-run search whenever query OR global country/currency preference changes!
  useEffect(() => {
    if (!activeQuery.trim()) {
      setResponse(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    searchProducts({
      query: activeQuery,
      countryCode: country.code,
      displayCurrency: currency.code,
    })
      .then((data) => {
        if (!cancelled) {
          setResponse(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not reach the ChoiceLens search backend.'
          );
          setResponse(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeQuery, country.code, currency.code, preferenceVersion]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputQuery.trim();
    if (!trimmed) return;
    setSearchParams({ q: trimmed });
  };

  // Combine real API results with any user-entered manual listings (always tagged)
  const combinedListings = useMemo<ProductListing[]>(() => {
    const apiItems = response?.listings || [];
    const matchingManual = customListings.filter((item) => {
      if (!activeQuery.trim()) return true;
      const q = activeQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.platformName.toLowerCase().includes(q)
      );
    });
    return [...apiItems, ...matchingManual];
  }, [response, customListings, activeQuery]);

  const availableBrands = useMemo(
    () =>
      [...new Set(combinedListings.map((l) => l.brand).filter(Boolean))].sort(),
    [combinedListings]
  );

  const availablePlatforms = useMemo(
    () =>
      [...new Set(combinedListings.map((l) => l.platformName).filter(Boolean))].sort(),
    [combinedListings]
  );

  const effectiveRates = response?.exchangeRates || exchangeRates;

  const filteredListings = useMemo(() => {
    const min = minPrice.trim() ? Number(minPrice) : null;
    const max = maxPrice.trim() ? Number(maxPrice) : null;
    const feat = featureQuery.trim().toLowerCase();

    const list = combinedListings.filter((item) => {
      if (selectedBrand !== 'all' && item.brand !== selectedBrand) return false;
      if (selectedPlatform !== 'all' && item.platformName !== selectedPlatform) return false;
      if (minRating > 0 && (item.rating ?? 0) < minRating) return false;
      if (inStockOnly && item.inStock !== true) return false;

      if (min !== null || max !== null) {
        const comparable = getComparablePrice(item, currency.code, effectiveRates);
        if (comparable === null) return false;
        if (min !== null && comparable < min) return false;
        if (max !== null && comparable > max) return false;
      }

      if (feat) {
        const hay = `${item.title} ${item.description || ''} ${Object.entries(item.specs)
          .map(([k, v]) => `${k} ${v}`)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(feat)) return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => {
        const pa = getComparablePrice(a, currency.code, effectiveRates) ?? Infinity;
        const pb = getComparablePrice(b, currency.code, effectiveRates) ?? Infinity;
        return pa - pb;
      });
    } else if (sortBy === 'price_desc') {
      sorted.sort((a, b) => {
        const pa = getComparablePrice(a, currency.code, effectiveRates) ?? -Infinity;
        const pb = getComparablePrice(b, currency.code, effectiveRates) ?? -Infinity;
        return pb - pa;
      });
    } else if (sortBy === 'rating_desc') {
      sorted.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
    }

    return sorted;
  }, [
    combinedListings,
    minPrice,
    maxPrice,
    selectedBrand,
    selectedPlatform,
    minRating,
    inStockOnly,
    featureQuery,
    sortBy,
    currency.code,
    effectiveRates,
  ]);

  const filteredIds = useMemo(
    () => new Set(filteredListings.map((l) => l.id)),
    [filteredListings]
  );

  const filteredGroups = useMemo(() => {
    const groups = response?.groups || [];
    return groups
      .map((g) => ({
        ...g,
        listings: g.listings.filter((l) => filteredIds.has(l.id)),
      }))
      .filter((g) => g.listings.length > 0);
  }, [response, filteredIds]);

  const resetFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setSelectedBrand('all');
    setSelectedPlatform('all');
    setMinRating(0);
    setInStockOnly(false);
    setFeatureQuery('');
    setSortBy('relevant');
  };

  const platformsToDisplay = response?.platforms || configPlatforms;

  const filterPanel = (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5 shadow-soft">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-extrabold text-navy-900 inline-flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-brand-700" />
          Filters
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-semibold text-brand-700 hover:underline"
        >
          Reset
        </button>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-bold text-navy-700">
          Price Range ({currency.code} · {currency.symbol})
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-navy-700">Brand</label>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
        >
          <option value="all">All Brands</option>
          {availableBrands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-navy-700">
          Shopping Platform
        </label>
        <select
          value={selectedPlatform}
          onChange={(e) => setSelectedPlatform(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
        >
          <option value="all">All Platforms</option>
          {availablePlatforms.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-navy-700">Minimum Rating</label>
        <select
          value={minRating}
          onChange={(e) => setMinRating(Number(e.target.value))}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
        >
          <option value={0}>Any rating</option>
          <option value={3}>3.0+ stars</option>
          <option value={4}>4.0+ stars</option>
          <option value={4.5}>4.5+ stars</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-navy-700">
          Product Features
        </label>
        <input
          type="text"
          value={featureQuery}
          onChange={(e) => setFeatureQuery(e.target.value)}
          placeholder="e.g., 256GB, AMOLED, ANC..."
          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
        />
      </div>

      <label className="flex items-center gap-2 text-xs font-semibold text-navy-700 cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="rounded border-slate-300 text-brand-700"
        />
        In stock only
      </label>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Search bar header */}
      <div className="space-y-4">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-brand-600 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Search for a product, brand or model..."
              className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm sm:text-base shadow-soft focus:border-brand-500"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-2xl text-sm font-bold btn-purple flex-shrink-0"
          >
            Search Products
          </button>
          <button
            type="button"
            onClick={() => setManualOpen(true)}
            className="px-4 py-3 rounded-2xl text-sm font-bold border border-slate-200 bg-white text-navy-900 hover:border-brand-400 hover:bg-lavender-soft inline-flex items-center justify-center gap-1.5 flex-shrink-0"
          >
            <Plus className="w-4 h-4 text-brand-700" />
            Add Listing
          </button>
        </form>

        <PlatformStatusBar
          platforms={platformsToDisplay}
          countryName={country.name}
        />
      </div>

      {error && (
        <div className="rounded-2xl border-2 border-[#B57B66] bg-[#F5EAE5] p-4 flex items-start gap-3 text-sm text-[#4C2B20]">
          <AlertCircle className="w-5 h-5 text-[#8F5642] flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-[#5C3426]">Search backend error</p>
            <p className="text-xs mt-0.5">{error}</p>
            <p className="text-xs mt-1 text-[#754433]">
              Ensure the Node.js server is running (<code className="font-mono">npm run server:dev</code>) on port 3001.
            </p>
          </div>
        </div>
      )}

      {/* Results Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 sticky top-20">
          {filterPanel}
        </aside>

        <div className="lg:col-span-9 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-navy-900">
                {activeQuery ? `Results for “${activeQuery}”` : 'Multi-Platform Product Search'}
              </h1>
              <p className="text-xs text-navy-500">
                {loading
                  ? `Searching supported ${country.name} platforms concurrently...`
                  : `${filteredListings.length} listing${filteredListings.length === 1 ? '' : 's'} · Prices shown in original currency (display: ${currency.code})`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                className="lg:hidden px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-navy-700 inline-flex items-center gap-1.5"
              >
                <Filter className="w-3.5 h-3.5" />
                Filters
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort results"
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-navy-800"
              >
                <option value="relevant">Most Relevant</option>
                <option value="price_asc">Price: Low to High ({currency.code})</option>
                <option value="price_desc">Price: High to Low ({currency.code})</option>
                <option value="rating_desc">Highest Rated</option>
              </select>

              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('grouped')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 ${
                    viewMode === 'grouped'
                      ? 'bg-white text-brand-700 shadow-sm'
                      : 'text-navy-500'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  Grouped
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 ${
                    viewMode === 'grid'
                      ? 'bg-white text-brand-700 shadow-sm'
                      : 'text-navy-500'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  Cards
                </button>
              </div>
            </div>
          </div>

          {mobileFiltersOpen && <div className="lg:hidden">{filterPanel}</div>}

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-14 flex flex-col items-center justify-center gap-3">
              <Spinner
                className="w-7 h-7 text-brand-700"
                label={`Querying connected ${country.name} marketplaces...`}
              />
            </div>
          ) : filteredListings.length === 0 ? (
            <EmptyState
              icon={<Search className="w-6 h-6" />}
              title={
                response && response.liveSourcesConnected === 0
                  ? 'No live marketplace APIs connected yet'
                  : 'No matching listings found'
              }
              description={
                response && response.liveSourcesConnected === 0
                  ? `ChoiceLens never fabricates live product data. Connect Amazon Creators API, Flipkart Affiliate API, or SerpAPI Google Shopping in server/.env to search ${country.name} live—or add real product URLs manually below to test side-by-side comparison and Gemini AI right now.`
                  : 'Try broadening your search terms, adjusting filters, or switching your country preference.'
              }
              action={
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setManualOpen(true)}
                    className="px-4 py-2 rounded-xl text-xs font-bold btn-purple inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Add Real Listing Manually
                  </button>
                  <Link
                    to="/settings"
                    className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white text-navy-900 hover:bg-slate-50 inline-flex items-center gap-1.5"
                  >
                    <Settings className="w-4 h-4" />
                    API Integration Status
                  </Link>
                </div>
              }
            />
          ) : viewMode === 'grouped' && filteredGroups.length > 0 ? (
            <div className="space-y-5">
              {filteredGroups.map((group) => (
                <ProductGroupCard key={group.groupId} group={group} />
              ))}
              {customListings.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h2 className="text-sm font-extrabold text-navy-900">
                    Manually Added Listings
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filteredListings
                      .filter((l) => l.sourceType === 'manual_entry')
                      .map((item) => (
                        <ProductCard key={item.id} listing={item} />
                      ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredListings.map((item) => (
                <ProductCard key={item.id} listing={item} />
              ))}
            </div>
          )}
        </div>
      </div>

      <ManualListingModal open={manualOpen} onClose={() => setManualOpen(false)} />
    </div>
  );
};
