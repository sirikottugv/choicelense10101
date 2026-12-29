import React, { useEffect, useMemo, useState } from 'react';
import { Check, Globe2, Search, X } from 'lucide-react';
import { SUPPORTED_COUNTRIES, getCountryInfo } from '../config/countries';
import { SUPPORTED_CURRENCIES } from '../config/currencies';
import { usePreferences } from '../context/PreferencesContext';

interface CountryCurrencyModalProps {
  open: boolean;
  onClose: () => void;
}

export const CountryCurrencyModal: React.FC<CountryCurrencyModalProps> = ({
  open,
  onClose,
}) => {
  const { preferences, updatePreferences } = usePreferences();
  const [search, setSearch] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(preferences.countryCode);
  const [selectedCurrency, setSelectedCurrency] = useState(preferences.currencyCode);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedCountry(preferences.countryCode);
      setSelectedCurrency(preferences.currencyCode);
      setSearch('');
    }
  }, [open, preferences.countryCode, preferences.currencyCode]);

  const filteredCountries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SUPPORTED_COUNTRIES;
    return SUPPORTED_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.defaultCurrency.toLowerCase().includes(q)
    );
  }, [search]);

  if (!open) return null;

  const handleSelectCountry = (code: string) => {
    setSelectedCountry(code);
    const info = getCountryInfo(code);
    setSelectedCurrency(info.defaultCurrency);
  };

  const handleApply = async () => {
    setSaving(true);
    try {
      await updatePreferences({
        countryCode: selectedCountry,
        currencyCode: selectedCurrency,
        onboardingCompleted: true,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const activeCountryInfo = getCountryInfo(selectedCountry);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Global country and currency settings"
    >
      <div className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-lavender-soft">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-700 text-white flex items-center justify-center">
              <Globe2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-navy-900">
                Global Country &amp; Currency
              </h2>
              <p className="text-xs text-navy-500">
                Applies across search, filters, comparisons, AI &amp; saved items
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-navy-500 hover:bg-slate-200/70 hover:text-navy-900 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto scrollbar-thin">
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-navy-500">
              1. Shopping Country
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search country, code, or currency..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
              {filteredCountries.map((c) => {
                const isSelected = c.code === selectedCountry;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelectCountry(c.code)}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-brand-600 bg-lavender ring-1 ring-brand-600/30'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xl leading-none">{c.flag}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-navy-900 truncate">
                          {c.name}
                        </p>
                        <p className="text-[11px] text-navy-500 truncate">
                          {c.defaultCurrency} · {c.regionLabel}
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-brand-700 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="modal-currency-select"
                className="text-xs font-bold uppercase tracking-wider text-navy-500"
              >
                2. Preferred Display Currency
              </label>
              <span className="text-[11px] font-medium text-brand-700">
                Auto-suggested: {activeCountryInfo.defaultCurrency}
              </span>
            </div>
            <select
              id="modal-currency-select"
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-navy-900 focus:border-brand-500"
            >
              {SUPPORTED_CURRENCIES.map((cur) => (
                <option key={cur.code} value={cur.code}>
                  {cur.code} ({cur.symbol}) — {cur.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-navy-500 leading-relaxed">
              Retailer listing prices are always preserved in their original currency. If
              your display currency differs, ChoiceLens shows a separate converted
              estimate with the exchange rate and date.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-navy-600">
            <span className="font-bold text-navy-900">
              Marketplaces targeted for {activeCountryInfo.name}:
            </span>{' '}
            {activeCountryInfo.supportedMarketplaces.join(', ')}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-slate-200 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-navy-600 hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            disabled={saving}
            className="px-5 py-2 rounded-xl text-sm font-bold btn-purple disabled:opacity-60"
          >
            {saving ? 'Updating...' : 'Apply Globally'}
          </button>
        </div>
      </div>
    </div>
  );
};
