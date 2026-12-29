import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getCountryInfo, type CountryInfo } from '../config/countries';
import { getCurrencyInfo, type CurrencyInfo } from '../config/currencies';
import { fetchExchangeRates, fetchPlatforms } from '../services/api';
import {
  DEFAULT_PREFERENCES,
  loadUserPreferences,
  saveUserPreferences,
} from '../services/preferences';
import type { ExchangeRateSnapshot, PlatformStatus, UserPreferences } from '../types';
import { useAuth } from './AuthContext';

interface PreferencesContextValue {
  preferences: UserPreferences;
  loading: boolean;
  country: CountryInfo;
  currency: CurrencyInfo;
  exchangeRates: ExchangeRateSnapshot | null;
  platforms: PlatformStatus[];
  geminiConfigured: boolean;
  preferenceVersion: number;
  updatePreferences: (next: {
    countryCode: string;
    currencyCode: string;
    onboardingCompleted?: boolean;
  }) => Promise<void>;
  refreshMarketData: () => Promise<void>;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, loading: authLoading } = useAuth();
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [loading, setLoading] = useState(true);
  const [exchangeRates, setExchangeRates] = useState<ExchangeRateSnapshot | null>(null);
  const [platforms, setPlatforms] = useState<PlatformStatus[]>([]);
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [preferenceVersion, setPreferenceVersion] = useState(0);

  // Load user preferences from Firestore (with localStorage mirror) when auth resolves
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setPreferences(DEFAULT_PREFERENCES);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    loadUserPreferences(user.uid)
      .then((loaded) => {
        if (!cancelled) {
          setPreferences(loaded);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPreferences(DEFAULT_PREFERENCES);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const refreshMarketData = useCallback(async () => {
    const code = preferences.countryCode;
    const base = preferences.currencyCode;

    const [fxRes, platRes] = await Promise.allSettled([
      fetchExchangeRates(base),
      fetchPlatforms(code),
    ]);

    if (fxRes.status === 'fulfilled') {
      setExchangeRates(fxRes.value);
    }
    if (platRes.status === 'fulfilled') {
      setPlatforms(platRes.value.platforms);
      setGeminiConfigured(platRes.value.geminiConfigured);
    }
  }, [preferences.countryCode, preferences.currencyCode]);

  // Refresh platforms and live FX whenever global country/currency changes
  useEffect(() => {
    void refreshMarketData();
  }, [refreshMarketData]);

  const updatePreferences = useCallback(
    async (next: {
      countryCode: string;
      currencyCode: string;
      onboardingCompleted?: boolean;
    }) => {
      const merged: UserPreferences = {
        countryCode: next.countryCode.toUpperCase(),
        currencyCode: next.currencyCode.toUpperCase(),
        onboardingCompleted:
          next.onboardingCompleted ?? preferences.onboardingCompleted ?? true,
        updatedAt: new Date().toISOString(),
      };

      setPreferences(merged);
      setPreferenceVersion((v) => v + 1);

      if (user) {
        await saveUserPreferences(user.uid, merged);
      }
    },
    [user, preferences.onboardingCompleted]
  );

  const country = getCountryInfo(preferences.countryCode);
  const currency = getCurrencyInfo(preferences.currencyCode);

  return (
    <PreferencesContext.Provider
      value={{
        preferences,
        loading,
        country,
        currency,
        exchangeRates,
        platforms,
        geminiConfigured,
        preferenceVersion,
        updatePreferences,
        refreshMarketData,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
};

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used inside PreferencesProvider');
  return ctx;
}
