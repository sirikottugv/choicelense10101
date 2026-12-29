import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Globe2, Search, Sparkles } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { SUPPORTED_COUNTRIES, getCountryInfo } from '../config/countries';
import { SUPPORTED_CURRENCIES } from '../config/currencies';
import { usePreferences } from '../context/PreferencesContext';

export const CountrySetupPage: React.FC = () => {
  const { preferences, updatePreferences } = usePreferences();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(preferences.countryCode || 'IN');
  const [selectedCurrency, setSelectedCurrency] = useState(
    preferences.currencyCode || 'INR'
  );
  const [saving, setSaving] = useState(false);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SUPPORTED_COUNTRIES;
    return SUPPORTED_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.defaultCurrency.toLowerCase().includes(q)
    );
  }, [query]);

  const activeCountry = getCountryInfo(selectedCountry);

  const handleSelectCountry = (code: string) => {
    setSelectedCountry(code);
    setSelectedCurrency(getCountryInfo(code).defaultCurrency);
  };

  const handleContinue = async () => {
    setSaving(true);
    try {
      await updatePreferences({
        countryCode: selectedCountry,
        currencyCode: selectedCurrency,
        onboardingCompleted: true,
      });
      navigate('/', { replace: true });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-lavender-soft bg-subtle-grid flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-2xl rounded-3xl bg-white border border-slate-200 shadow-card overflow-hidden">
        <div className="px-6 sm:px-8 py-6 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3">
          <BrandLogo size="sm" />
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lavender border border-brand-200 text-brand-700 text-xs font-bold">
            <Globe2 className="w-3.5 h-3.5" />
            Global Preference Setup
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-navy-900">
              Where are you shopping from?
            </h1>
            <p className="text-sm text-navy-500 leading-relaxed">
              Your country and preferred currency apply globally across ChoiceLens—to
              supported marketplaces, search results, price filters, sorting, comparisons,
              saved items, and AI analysis.
            </p>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-navy-500">
              Select Country
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country (e.g., India, United States, United Kingdom)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
              {filteredCountries.map((c) => {
                const isSelected = c.code === selectedCountry;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelectCountry(c.code)}
                    className={`flex items-center justify-between gap-2 p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-brand-600 bg-lavender ring-1 ring-brand-600/30 shadow-soft'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-2xl leading-none">{c.flag}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-navy-900 truncate">
                          {c.name}
                        </p>
                        <p className="text-[11px] text-navy-500 truncate">
                          {c.defaultCurrency} · {c.supportedMarketplaces.slice(0, 2).join(', ')}
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-brand-700 text-white flex items-center justify-center flex-shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="setup-currency"
                className="block text-xs font-bold uppercase tracking-wider text-navy-500"
              >
                Preferred Display Currency
              </label>
              <span className="text-xs font-semibold text-brand-700">
                Suggested for {activeCountry.name}: {activeCountry.defaultCurrency}
              </span>
            </div>
            <select
              id="setup-currency"
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-navy-900 focus:border-brand-500"
            >
              {SUPPORTED_CURRENCIES.map((cur) => (
                <option key={cur.code} value={cur.code}>
                  {cur.code} — {cur.symbol} — {cur.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-navy-500 leading-relaxed flex items-start gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-600 mt-0.5 flex-shrink-0" />
              Original retailer listing prices are never silently altered. Cross-currency
              estimates are labeled separately with the exchange rate and conversion date.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-navy-600 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-bold text-navy-900">
                Supported platforms for {activeCountry.flag} {activeCountry.name}:
              </span>{' '}
              {activeCountry.supportedMarketplaces.join(', ')}
            </div>
            <span className="text-navy-400">Can be changed anytime in Settings</span>
          </div>

          <button
            type="button"
            onClick={handleContinue}
            disabled={saving}
            className="w-full py-3 rounded-xl text-sm sm:text-base font-bold btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {saving ? 'Saving preference...' : 'Continue to ChoiceLens'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
