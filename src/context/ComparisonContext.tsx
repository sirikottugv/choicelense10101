import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  deleteComparisonRecord,
  listRecentlyCompared,
  listRecentlyViewed,
  listSavedComparisons,
  recordRecentlyCompared,
  recordRecentlyViewed,
  saveComparisonRecord,
} from '../services/storage';
import type { AIAnalysisResult, ProductListing, SavedComparison } from '../types';
import { useAuth } from './AuthContext';
import { usePreferences } from './PreferencesContext';

const MAX_COMPARE = 4;

interface ComparisonContextValue {
  compareItems: ProductListing[];
  recentlyViewed: ProductListing[];
  recentlyCompared: ProductListing[];
  savedComparisons: SavedComparison[];
  aiAnalysis: AIAnalysisResult | null;
  setAiAnalysis: (result: AIAnalysisResult | null) => void;
  toggleCompareItem: (item: ProductListing) => void;
  addCompareItem: (item: ProductListing) => void;
  removeCompareItem: (id: string) => void;
  clearCompareItems: () => void;
  isInCompare: (id: string) => boolean;
  loadComparisonSnapshot: (snapshot: SavedComparison) => void;
  markViewed: (item: ProductListing) => void;
  saveCurrentComparison: (title: string) => Promise<SavedComparison>;
  deleteSavedComparison: (id: string) => Promise<void>;
  customListings: ProductListing[];
  addCustomListing: (item: ProductListing) => void;
  removeCustomListing: (id: string) => void;
}

const ComparisonContext = createContext<ComparisonContextValue | null>(null);

export const ComparisonProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const { preferences } = usePreferences();
  const [compareItems, setCompareItems] = useState<ProductListing[]>([]);
  const [customListings, setCustomListings] = useState<ProductListing[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<ProductListing[]>([]);
  const [recentlyCompared, setRecentlyCompared] = useState<ProductListing[]>([]);
  const [savedComparisons, setSavedComparisons] = useState<SavedComparison[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);

  useEffect(() => {
    if (!user) {
      setRecentlyViewed([]);
      setRecentlyCompared([]);
      setSavedComparisons([]);
      return;
    }

    let cancelled = false;
    Promise.all([
      listSavedComparisons(user.uid),
      listRecentlyViewed(user.uid),
      listRecentlyCompared(user.uid),
    ]).then(([saved, viewed, compared]) => {
      if (cancelled) return;
      setSavedComparisons(saved);
      setRecentlyViewed(viewed);
      setRecentlyCompared(compared);
    });

    return () => {
      cancelled = true;
    };
  }, [user]);

  const addCompareItem = useCallback(
    (item: ProductListing) => {
      setCompareItems((prev) => {
        if (prev.some((p) => p.id === item.id)) return prev;
        if (prev.length >= MAX_COMPARE) return prev;
        const next = [...prev, item];
        if (user) {
          recordRecentlyCompared(user.uid, next).then(setRecentlyCompared);
        }
        return next;
      });
      setAiAnalysis(null);
    },
    [user]
  );

  const removeCompareItem = useCallback((id: string) => {
    setCompareItems((prev) => prev.filter((p) => p.id !== id));
    setAiAnalysis(null);
  }, []);

  const toggleCompareItem = useCallback(
    (item: ProductListing) => {
      setCompareItems((prev) => {
        if (prev.some((p) => p.id === item.id)) {
          return prev.filter((p) => p.id !== item.id);
        }
        if (prev.length >= MAX_COMPARE) return prev;
        const next = [...prev, item];
        if (user) {
          recordRecentlyCompared(user.uid, next).then(setRecentlyCompared);
        }
        return next;
      });
      setAiAnalysis(null);
    },
    [user]
  );

  const clearCompareItems = useCallback(() => {
    setCompareItems([]);
    setAiAnalysis(null);
  }, []);

  const isInCompare = useCallback(
    (id: string) => compareItems.some((p) => p.id === id),
    [compareItems]
  );

  const loadComparisonSnapshot = useCallback((snapshot: SavedComparison) => {
    setCompareItems(snapshot.items.slice(0, MAX_COMPARE));
    setAiAnalysis(snapshot.aiAnalysis || null);
  }, []);

  const markViewed = useCallback(
    (item: ProductListing) => {
      if (!user) return;
      recordRecentlyViewed(user.uid, item).then(setRecentlyViewed);
    },
    [user]
  );

  const saveCurrentComparison = useCallback(
    async (title: string): Promise<SavedComparison> => {
      if (!user) {
        throw new Error('Sign in to save comparisons.');
      }
      const now = new Date().toISOString();
      const record: SavedComparison = {
        id: `cmp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: title.trim() || compareItems.map((i) => i.brand || i.title).join(' vs '),
        countryCode: preferences.countryCode,
        displayCurrency: preferences.currencyCode,
        items: compareItems,
        aiAnalysis,
        createdAt: now,
        updatedAt: now,
      };
      await saveComparisonRecord(user.uid, record);
      setSavedComparisons((prev) => [record, ...prev.filter((p) => p.id !== record.id)]);
      return record;
    },
    [user, compareItems, aiAnalysis, preferences.countryCode, preferences.currencyCode]
  );

  const deleteSavedComparison = useCallback(
    async (id: string) => {
      if (!user) return;
      await deleteComparisonRecord(user.uid, id);
      setSavedComparisons((prev) => prev.filter((p) => p.id !== id));
    },
    [user]
  );

  const addCustomListing = useCallback((item: ProductListing) => {
    setCustomListings((prev) => [item, ...prev]);
    setCompareItems((prev) => {
      if (prev.length >= MAX_COMPARE || prev.some((p) => p.id === item.id)) return prev;
      return [...prev, item];
    });
  }, []);

  const removeCustomListing = useCallback((id: string) => {
    setCustomListings((prev) => prev.filter((p) => p.id !== id));
    setCompareItems((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return (
    <ComparisonContext.Provider
      value={{
        compareItems,
        recentlyViewed,
        recentlyCompared,
        savedComparisons,
        aiAnalysis,
        setAiAnalysis,
        toggleCompareItem,
        addCompareItem,
        removeCompareItem,
        clearCompareItems,
        isInCompare,
        loadComparisonSnapshot,
        markViewed,
        saveCurrentComparison,
        deleteSavedComparison,
        customListings,
        addCustomListing,
        removeCustomListing,
      }}
    >
      {children}
    </ComparisonContext.Provider>
  );
};

export function useComparison() {
  const ctx = useContext(ComparisonContext);
  if (!ctx) throw new Error('useComparison must be used inside ComparisonProvider');
  return ctx;
}
