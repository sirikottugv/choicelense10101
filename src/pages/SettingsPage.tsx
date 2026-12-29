import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Globe2,
  LogOut,
  PlugZap,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { Badge } from '../components/UI';
import { SUPPORTED_COUNTRIES, getCountryInfo } from '../config/countries';
import { SUPPORTED_CURRENCIES } from '../config/currencies';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { formatRateTimestamp } from '../services/currency';

export const SettingsPage: React.FC = () => {
  const { user, signOut, isFirebaseConfigured } = useAuth();
  const {
    preferences,
    country,
    currency,
    platforms,
    geminiConfigured,
    exchangeRates,
    updatePreferences,
    refreshMarketData,
  } = usePreferences();

  const [selectedCountry, setSelectedCountry] = useState(preferences.countryCode);
  const [selectedCurrency, setSelectedCurrency] = useState(preferences.currencyCode);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    setSelectedCountry(preferences.countryCode);
    setSelectedCurrency(preferences.currencyCode);
  }, [preferences.countryCode, preferences.currencyCode]);

  const handleCountryChange = (code: string) => {
    setSelectedCountry(code);
    setSelectedCurrency(getCountryInfo(code).defaultCurrency);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice('');
    try {
      await updatePreferences({
        countryCode: selectedCountry,
        currencyCode: selectedCurrency,
        onboardingCompleted: true,
      });
      setSavedNotice(
        `Global preferences updated to ${getCountryInfo(selectedCountry).name} (${selectedCurrency}).`
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
          Account &amp; System Preferences
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-0.5">
          Profile &amp; Global Settings
        </h1>
      </div>

      {/* Account Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-navy-900 text-white flex items-center justify-center text-xl font-extrabold">
            {user?.displayName?.charAt(0).toUpperCase() || <User className="w-6 h-6" />}
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-navy-900">{user?.displayName}</h2>
            <p className="text-sm text-navy-500">{user?.email}</p>
            <div className="mt-1.5">
              <Badge variant={isFirebaseConfigured ? 'green' : 'amber'}>
                {isFirebaseConfigured
                  ? 'Firebase Auth & Cloud Firestore Connected'
                  : 'Local Session Mode (Configure VITE_FIREBASE_*)'}
              </Badge>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={signOut}
          className="px-4 py-2 rounded-xl text-sm font-bold border border-[#B57B66] bg-[#F5EAE5] text-[#754433] hover:bg-[#EBDDD5] inline-flex items-center gap-2 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </section>

      {/* Global Country & Currency */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-lavender border border-brand-200 text-brand-700 flex items-center justify-center">
            <Globe2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-navy-900">
              Global Country &amp; Currency
            </h2>
            <p className="text-xs text-navy-500">
              Persisted in {isFirebaseConfigured ? 'Cloud Firestore' : 'local storage'}{' '}
              and applied automatically across every ChoiceLens page.
            </p>
          </div>
        </div>

        {savedNotice && (
          <div className="rounded-xl bg-[#E4EDE7] border border-[#96B8A2] px-4 py-2.5 text-sm font-medium text-[#284A36] inline-flex items-center gap-2 w-full">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-[#2F6A47]" />
            {savedNotice}
          </div>
        )}

        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="settings-country"
              className="block text-xs font-bold text-navy-700 mb-1.5"
            >
              Country / Shopping Market
            </label>
            <select
              id="settings-country"
              value={selectedCountry}
              onChange={(e) => handleCountryChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-navy-900"
            >
              {SUPPORTED_COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.name} ({c.defaultCurrency})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="settings-currency"
              className="block text-xs font-bold text-navy-700 mb-1.5"
            >
              Preferred Display Currency
            </label>
            <select
              id="settings-currency"
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-navy-900"
            >
              {SUPPORTED_CURRENCIES.map((cur) => (
                <option key={cur.code} value={cur.code}>
                  {cur.code} ({cur.symbol}) — {cur.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-navy-500">
              Active right now: <strong>{country.flag} {country.name}</strong> ·{' '}
              <strong>{currency.code} ({currency.symbol})</strong>
              {exchangeRates?.available
                ? ` · FX rates updated ${formatRateTimestamp(exchangeRates.fetchedAt)}`
                : ' · FX feed unavailable'}
            </p>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl text-sm font-bold btn-purple disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Global Preferences'}
            </button>
          </div>
        </form>
      </section>

      {/* Backend Integrations Status */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-navy-900 text-white flex items-center justify-center">
              <PlugZap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-navy-900">
                Marketplace &amp; AI Integration Status
              </h2>
              <p className="text-xs text-navy-500">
                Live status reported by your Express backend for {country.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => refreshMarketData()}
            className="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 hover:bg-slate-50 inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Status
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-lavender-soft/60 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-brand-700" />
            <div>
              <p className="text-sm font-bold text-navy-900">Google Gemini AI (Server-Side)</p>
              <p className="text-xs text-navy-500">
                Requires <code className="font-mono">GEMINI_API_KEY</code> in{' '}
                <code className="font-mono">server/.env</code>
              </p>
            </div>
          </div>
          <Badge variant={geminiConfigured ? 'green' : 'amber'}>
            {geminiConfigured ? 'Connected' : 'Not Configured'}
          </Badge>
        </div>

        <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
          {platforms.length === 0 ? (
            <div className="p-5 text-sm text-navy-500">
              Could not load backend platform statuses. Start the backend server with{' '}
              <code className="font-mono">npm run server:dev</code>.
            </div>
          ) : (
            platforms.map((p) => (
              <div
                key={p.platformId}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-navy-900">{p.platformName}</p>
                    <Badge
                      variant={
                        p.connectionStatus === 'connected'
                          ? 'green'
                          : p.connectionStatus === 'not_configured'
                            ? 'amber'
                            : 'slate'
                      }
                    >
                      {p.connectionStatus === 'connected'
                        ? 'Connected'
                        : p.connectionStatus === 'not_configured'
                          ? 'Not Connected'
                          : 'Awaiting Integration'}
                    </Badge>
                  </div>
                  <p className="text-xs text-navy-500">{p.message}</p>
                  {p.requiredEnvVars && p.requiredEnvVars.length > 0 && (
                    <p className="text-[11px] font-mono text-navy-600">
                      Env: {p.requiredEnvVars.join(', ')}
                    </p>
                  )}
                </div>
                {p.docsUrl && (
                  <a
                    href={p.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-brand-700 hover:underline inline-flex items-center gap-1 flex-shrink-0"
                  >
                    Official Docs <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))
          )}
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-navy-600 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-brand-700 mt-0.5 flex-shrink-0" />
          <span>
            All marketplace credentials and Gemini API keys live strictly in the backend
            server environment. ChoiceLens never exposes secrets to the browser or
            fabricates live retailer results.
          </span>
        </div>
      </section>
    </div>
  );
};
