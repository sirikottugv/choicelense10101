import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Coins,
  Globe2,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export const HowItWorksPage: React.FC = () => {
  const pillars = [
    {
      icon: Globe2,
      title: '1. Global Country & Currency Preferences',
      body: 'Choose your shopping country and display currency once. That setting is persisted to Cloud Firestore (or local storage when Firebase is unconfigured) and automatically synchronizes search marketplaces, price filters, sorting, comparison tables, saved items, and AI prompts.',
    },
    {
      icon: Search,
      title: '2. Concurrent Multi-Platform Search',
      body: 'Each search runs server-side across every connected adapter supported in your selected country—Amazon Creators API, Flipkart Affiliate API, and optional multi-retailer feeds—in parallel. If one platform fails or is awaiting approval, others keep returning results and each platform reports its real status.',
    },
    {
      icon: Layers,
      title: '3. Variant-Aware Product Matching',
      body: 'ChoiceLens groups listings of the exact same product across platforms using brand, model number, global identifiers (GTIN/EAN/UPC), storage, RAM, and size. It never merges 256GB and 512GB variants together, and flags uncertain matches so you can verify before buying.',
    },
    {
      icon: Coins,
      title: '4. Honest Currency Conversion',
      body: "A retailer's actual listed price and currency are always preserved intact. When your chosen display currency differs, ChoiceLens computes a separate converted estimate using live Frankfurter reference rates and displays the exchange rate and rate date explicitly.",
    },
    {
      icon: Sparkles,
      title: '5. Grounded Gemini AI Analysis',
      body: 'Clicking "Analyse with AI" sends only the retrieved product listings, specifications, original currencies, and any converted estimates to Google Gemini via the backend server. The prompt instructs Gemini to avoid inventing specs or ratings and to call out missing data honestly.',
    },
    {
      icon: ShieldCheck,
      title: '6. Security & Direct Retailer Links',
      body: 'API secrets stay strictly in backend environment variables—never in frontend bundles. Every product card links directly to the original listing on the retailer platform using a clear "View on [Platform]" button.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-3 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
          How ChoiceLens Works
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
          Built for transparency across marketplaces, currencies, and AI.
        </h1>
        <p className="text-base text-navy-600 leading-relaxed">
          Compare Clearly. Decide Confidently. Here is how ChoiceLens discovers products,
          matches exact variants, handles currency conversion, and keeps API credentials
          secure.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {pillars.map(({ icon: Icon, title, body }) => (
          <div
            key={title}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-3"
          >
            <div className="w-11 h-11 rounded-xl bg-lavender border border-brand-200 text-brand-700 flex items-center justify-center">
              <Icon className="w-5 h-5" />
            </div>
            <h2 className="text-base font-extrabold text-navy-900">{title}</h2>
            <p className="text-sm text-navy-600 leading-relaxed">{body}</p>
          </div>
        ))}
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-[#2F3A34] via-[#505D55] to-[#68756D] text-[#F4F3F1] p-8 flex flex-wrap items-center justify-between gap-4 shadow-card">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-white">Ready to compare?</h2>
          <p className="text-sm text-[#E9ECE7]">
            Search products across platforms or check your marketplace API status.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/"
            className="px-5 py-2.5 rounded-xl text-sm font-bold btn-terracotta inline-flex items-center gap-2"
          >
            Start Searching <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/settings"
            className="px-5 py-2.5 rounded-xl text-sm font-bold bg-white/15 hover:bg-white/25 border border-[#DECEBF]/40 text-[#F4F3F1]"
          >
            Integration Status
          </Link>
        </div>
      </div>
    </div>
  );
};
