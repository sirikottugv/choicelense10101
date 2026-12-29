import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Clock,
  Cpu,
  Globe2,
  Headphones,
  Home,
  Laptop,
  Layers,
  Package,
  Scale,
  Search,
  ShieldCheck,
  Shirt,
  Smartphone,
  Sparkles,
  Watch,
} from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  SUGGESTED_SEARCHES,
  type CategoryItem,
} from '../config/categories';
import { useComparison } from '../context/ComparisonContext';
import { usePreferences } from '../context/PreferencesContext';
import { formatMoney } from '../services/currency';
import { Badge } from '../components/UI';

const CATEGORY_ICONS: Record<CategoryItem['iconName'], React.FC<{ className?: string }>> = {
  smartphone: Smartphone,
  laptop: Laptop,
  headphones: Headphones,
  watch: Watch,
  cpu: Cpu,
  home: Home,
  shirt: Shirt,
  package: Package,
};

export const DashboardPage: React.FC = () => {
  const { country, currency, platforms } = usePreferences();
  const {
    recentlyViewed,
    recentlyCompared,
    savedComparisons,
    loadComparisonSnapshot,
  } = useComparison();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const connectedCount = platforms.filter((p) => p.connectionStatus === 'connected').length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const goSearch = (q: string) => {
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="space-y-14 pb-10">
      {/* Hero & Search */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-lavender-soft bg-subtle-grid">
        <div
          className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-brand-200/40 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-0 w-80 h-80 rounded-full bg-navy-200/30 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="purple">
                <Globe2 className="w-3 h-3" />
                {country.flag} {country.name} · {currency.code} ({currency.symbol})
              </Badge>
              <Badge variant={connectedCount > 0 ? 'green' : 'amber'}>
                {connectedCount > 0
                  ? `${connectedCount} live marketplace connector${connectedCount === 1 ? '' : 's'} active`
                  : 'Connectors awaiting API credentials'}
              </Badge>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-navy-900 leading-[1.1]">
              Find the best option.{' '}
              <span className="gradient-text-brand">Without the confusion.</span>
            </h1>

            <p className="text-base sm:text-lg text-navy-600 leading-relaxed max-w-2xl">
              Search, compare and discover the right product with AI.
            </p>
          </div>

          <form onSubmit={handleSearch} className="max-w-4xl space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl bg-white border border-slate-200 shadow-card focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/15 transition-all">
              <div className="relative flex-1 flex items-center">
                <Search className="w-5 h-5 text-brand-600 absolute left-4 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for a product, brand or model..."
                  aria-label="Search for a product, brand or model"
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl text-sm sm:text-base text-navy-900 placeholder:text-slate-400 bg-transparent focus:outline-none focus:ring-0"
                />
              </div>
              <button
                type="submit"
                className="px-7 py-3.5 rounded-xl text-sm sm:text-base font-bold btn-purple inline-flex items-center justify-center gap-2 flex-shrink-0"
              >
                <Search className="w-4 h-4" />
                Search Products
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-navy-600">Try searching:</span>
              {SUGGESTED_SEARCHES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => goSearch(item)}
                  className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-navy-700 font-medium hover:border-brand-300 hover:bg-lavender hover:text-brand-800 transition-colors"
                >
                  {item}
                </button>
              ))}
            </div>
          </form>

          <p className="text-xs text-[#505D55]">
            Targeting marketplaces for{' '}
            <span className="font-semibold text-[#2F3A34]">{country.name}</span>:{' '}
            {country.supportedMarketplaces.join(' · ')}
          </p>

          {/* Consistent Option A vs Option B & Terracotta Trade-off legend cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-2">
            <div className="rounded-2xl border option-a-surface p-4 flex items-start gap-3">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase option-a-badge flex-shrink-0 mt-0.5">
                Option A
              </span>
              <div>
                <p className="text-sm font-bold text-[#2F3A34]">Multi-Platform Matching</p>
                <p className="text-xs text-[#505D55] mt-0.5">
                  Groups identical variants across marketplaces with match confidence.
                </p>
              </div>
            </div>
            <div className="rounded-2xl border option-b-surface p-4 flex items-start gap-3">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase option-b-badge flex-shrink-0 mt-0.5">
                Option B
              </span>
              <div>
                <p className="text-sm font-bold text-[#2F3A34]">Currency-Honest Pricing</p>
                <p className="text-xs text-[#4C3426] mt-0.5">
                  Preserves original retailer currency alongside verified FX estimates.
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-[#B57B66] bg-[#F5EAE5] p-4 flex items-start gap-3">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-[#8F5642] text-white flex-shrink-0 mt-0.5">
                AI Callout
              </span>
              <div>
                <p className="text-sm font-bold text-[#2F3A34]">Grounded Trade-offs</p>
                <p className="text-xs text-[#4C2B20] mt-0.5">
                  Server-side Gemini highlights pros, trade-offs &amp; missing specs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
              Neutral Category Directory
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-0.5">
              Popular Categories
            </h2>
          </div>
          <Link
            to="/search?q=smartphone"
            className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-800"
          >
            Start searching <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {PRODUCT_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.iconName];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => goSearch(cat.query)}
                className="group text-left rounded-2xl border border-slate-200 bg-white p-5 shadow-soft hover:shadow-card hover:border-brand-300 hover:bg-lavender-soft/60 transition-all space-y-3"
              >
                <div className="w-11 h-11 rounded-xl bg-lavender border border-brand-200 text-brand-700 flex items-center justify-center group-hover:bg-brand-700 group-hover:text-white transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-navy-900">
                    {cat.label}
                  </h3>
                  <p className="text-xs text-navy-500 mt-1 leading-relaxed line-clamp-2">
                    {cat.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Personal Activity: Recently Compared, Recently Viewed, Saved Comparisons */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-navy-900 inline-flex items-center gap-2">
              <Scale className="w-5 h-5 text-brand-700" />
              Recently Compared
            </h2>
            <Link to="/compare" className="text-xs font-bold text-brand-700 hover:underline">
              Open
            </Link>
          </div>
          {recentlyCompared.length === 0 ? (
            <p className="text-sm text-navy-500 leading-relaxed">
              Products you add to side-by-side comparison will appear here for quick
              access.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentlyCompared.slice(0, 4).map((item) => (
                <li key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-navy-900 truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-navy-500">{item.platformName}</p>
                  </div>
                  <span className="text-xs font-bold text-navy-800 whitespace-nowrap">
                    {formatMoney(item.originalPrice, item.originalCurrency)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-navy-600" />
            <h2 className="text-base font-extrabold text-navy-900">Recently Viewed</h2>
          </div>
          {recentlyViewed.length === 0 ? (
            <p className="text-sm text-navy-500 leading-relaxed">
              Inspect any search result to track your browsing history across sessions.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentlyViewed.slice(0, 4).map((item) => (
                <li key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                  <Link
                    to={`/product/${encodeURIComponent(item.platformId)}/${encodeURIComponent(item.itemId)}`}
                    state={{ listing: item }}
                    className="min-w-0 hover:text-brand-700"
                  >
                    <p className="text-sm font-semibold text-navy-900 truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-navy-500">{item.platformName}</p>
                  </Link>
                  <span className="text-xs font-bold text-navy-800 whitespace-nowrap">
                    {formatMoney(item.originalPrice, item.originalCurrency)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-navy-900 inline-flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-brand-700" />
              Saved Comparisons
            </h2>
            <Link to="/saved" className="text-xs font-bold text-brand-700 hover:underline">
              View all
            </Link>
          </div>
          {savedComparisons.length === 0 ? (
            <p className="text-sm text-navy-500 leading-relaxed">
              Save any comparison along with its currency snapshot and AI insights to
              reopen later.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {savedComparisons.slice(0, 4).map((cmp) => (
                <li key={cmp.id} className="py-2.5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      loadComparisonSnapshot(cmp);
                      navigate('/compare');
                    }}
                    className="text-left min-w-0 hover:text-brand-700"
                  >
                    <p className="text-sm font-semibold text-navy-900 truncate">
                      {cmp.title}
                    </p>
                    <p className="text-xs text-navy-500">
                      {cmp.items.length} items · {cmp.displayCurrency}
                    </p>
                  </button>
                  <ArrowRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* How ChoiceLens Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
              Transparent Workflow
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-0.5">
              How ChoiceLens Works
            </h2>
          </div>
          <Link
            to="/how-it-works"
            className="text-sm font-bold text-brand-700 hover:text-brand-800 inline-flex items-center gap-1"
          >
            Read full guide <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            {
              step: '01',
              title: 'Choose Country & Currency',
              desc: 'Set your global shopping market and preferred currency once. Every page stays synchronized.',
            },
            {
              step: '02',
              title: 'Search Multiple Platforms',
              desc: 'ChoiceLens queries all connected marketplaces for your country concurrently and reports real status.',
            },
            {
              step: '03',
              title: 'Match Exact Variants',
              desc: 'Listings are grouped by brand, model, storage, RAM, and size—flagging distinct variants separately.',
            },
            {
              step: '04',
              title: 'Analyse with Gemini AI',
              desc: 'Get an objective breakdown grounded in the actual prices, currency notes, and retrieved specifications.',
            },
          ].map((card) => (
            <div
              key={card.step}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft space-y-2.5"
            >
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-navy-900 text-white text-xs font-extrabold">
                {card.step}
              </span>
              <h3 className="text-base font-bold text-navy-900">{card.title}</h3>
              <p className="text-xs sm:text-sm text-navy-500 leading-relaxed">
                {card.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits of AI-powered Comparisons */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#2F3A34] via-[#505D55] to-[#68756D] text-[#F4F3F1] p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-card">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-[#DECEBF]/40 text-xs font-bold text-[#F4ECE4]">
              <Sparkles className="w-3.5 h-3.5 text-[#DECEBF]" />
              Benefits of AI-Powered Comparisons
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight text-white">
              Objective trade-offs, zero marketing fluff.
            </h2>
            <p className="text-sm sm:text-base text-[#E9ECE7] leading-relaxed">
              Instead of guessing across open browser tabs, ChoiceLens sends only the
              retrieved product specs, verified original prices, and exchange-rate context
              to Google Gemini—surfacing strengths, trade-offs, missing data, and value
              picks clearly.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/compare"
                className="px-5 py-2.5 rounded-xl text-sm font-bold btn-terracotta inline-flex items-center gap-2"
              >
                <Scale className="w-4 h-4" />
                Go to Comparison Table
              </Link>
              <Link
                to="/settings"
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-white/15 hover:bg-white/25 border border-[#DECEBF]/40 text-[#F4F3F1] transition-colors"
              >
                View Platform Integrations
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 gap-3">
            {[
              {
                icon: ShieldCheck,
                title: 'Original Price Integrity',
                desc: 'Converted estimates are always shown separately with rate and timestamp.',
              },
              {
                icon: Layers,
                title: 'Confidence-Scored Matching',
                desc: 'Uncertain matches are clearly labeled so you can verify variants before buying.',
              },
              {
                icon: Globe2,
                title: 'Direct Retailer Links',
                desc: 'Every product card links straight to the genuine listing on that platform.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex items-start gap-3 rounded-2xl bg-white/10 border border-[#DECEBF]/25 p-4"
              >
                <Icon className="w-5 h-5 text-[#DECEBF] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-white">{title}</p>
                  <p className="text-xs text-[#E9ECE7] mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
