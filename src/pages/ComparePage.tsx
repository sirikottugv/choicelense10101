import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Package,
  Plus,
  Scale,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { AIAnalysisPanel } from '../components/AIAnalysisPanel';
import { ManualListingModal } from '../components/ManualListingModal';
import { PriceDisplay } from '../components/PriceDisplay';
import { Badge, EmptyState, Spinner } from '../components/UI';
import { useComparison } from '../context/ComparisonContext';
import { usePreferences } from '../context/PreferencesContext';
import { requestAIAnalysis } from '../services/api';
import { formatRateTimestamp } from '../services/currency';

export const ComparePage: React.FC = () => {
  const {
    compareItems,
    removeCompareItem,
    clearCompareItems,
    aiAnalysis,
    setAiAnalysis,
    saveCurrentComparison,
  } = useComparison();
  const { country, currency } = usePreferences();

  const [userPriority, setUserPriority] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  const [showSaveBar, setShowSaveBar] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [manualOpen, setManualOpen] = useState(false);

  const allSpecKeys = useMemo(() => {
    const keys = new Set<string>();
    compareItems.forEach((item) => {
      Object.keys(item.specs || {}).forEach((k) => keys.add(k));
    });
    return [...keys];
  }, [compareItems]);

  // Warn user if selected products appear to have different storage / RAM / size variants
  const variantMismatchWarning = useMemo(() => {
    if (compareItems.length < 2) return '';
    const storages = [...new Set(compareItems.map((i) => i.variant.storage).filter(Boolean))];
    const rams = [...new Set(compareItems.map((i) => i.variant.ram).filter(Boolean))];
    const notes: string[] = [];
    if (storages.length > 1) notes.push(`storage (${storages.join(' vs ')})`);
    if (rams.length > 1) notes.push(`RAM (${rams.join(' vs ')})`);
    return notes.length > 0
      ? `Selected items include different variants: ${notes.join(' and ')}. Compare prices carefully.`
      : '';
  }, [compareItems]);

  const handleAnalyze = async () => {
    if (compareItems.length < 2) return;
    setAnalyzing(true);
    setAnalyzeError('');
    try {
      const result = await requestAIAnalysis({
        items: compareItems,
        countryCode: country.code,
        displayCurrency: currency.code,
        userPriority: userPriority.trim() || undefined,
      });
      setAiAnalysis(result);
    } catch (err) {
      setAnalyzeError(
        err instanceof Error
          ? err.message
          : 'Failed to contact the ChoiceLens Gemini AI endpoint.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveNotice('');
    try {
      const defaultTitle = compareItems
        .map((i) => `${i.brand || i.platformName} ${i.model || i.variant.storage || ''}`.trim())
        .join(' vs ');
      await saveCurrentComparison(saveTitle.trim() || defaultTitle);
      setSaveNotice('Comparison saved to your account.');
      setShowSaveBar(false);
      setSaveTitle('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
            {country.flag} {country.name} · Display currency: {currency.code} ({currency.symbol})
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-0.5">
            Side-by-Side Comparison
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setManualOpen(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white text-navy-900 hover:border-brand-400 hover:bg-lavender-soft inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 text-brand-700" />
            Add Listing
          </button>

          {compareItems.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => setShowSaveBar((v) => !v)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white text-navy-900 hover:bg-slate-50 inline-flex items-center gap-1.5"
              >
                <Bookmark className="w-4 h-4 text-brand-700" />
                Save Comparison
              </button>
              <button
                type="button"
                onClick={clearCompareItems}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            </>
          )}
        </div>
      </div>

      {saveNotice && (
        <div className="rounded-xl bg-[#E4EDE7] border border-[#96B8A2] px-4 py-2.5 text-sm font-medium text-[#284A36] flex items-center justify-between">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#2F6A47]" />
            {saveNotice}
          </span>
          <Link to="/saved" className="text-xs font-bold underline">
            View Saved
          </Link>
        </div>
      )}

      {showSaveBar && compareItems.length > 0 && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-brand-200 bg-lavender-soft p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
        >
          <input
            type="text"
            value={saveTitle}
            onChange={(e) => setSaveTitle(e.target.value)}
            placeholder="Name this comparison (e.g., Galaxy S25 Ultra 256GB — India Retailers)"
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
          />
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl text-sm font-bold btn-primary disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Confirm Save'}
          </button>
        </form>
      )}

      {compareItems.length === 0 ? (
        <EmptyState
          icon={<Scale className="w-6 h-6" />}
          title="No products selected yet"
          description="Search across supported shopping platforms to add up to 4 listings, or paste genuine retailer product URLs manually to build your side-by-side table and run Gemini AI analysis."
          action={
            <div className="flex flex-wrap gap-2.5 justify-center">
              <Link
                to="/search?q=smartphone"
                className="px-5 py-2.5 rounded-xl text-sm font-bold btn-purple inline-flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                Search Products
              </Link>
              <button
                type="button"
                onClick={() => setManualOpen(true)}
                className="px-5 py-2.5 rounded-xl text-sm font-bold border border-slate-200 bg-white text-navy-900 hover:bg-slate-50 inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Add Listing Manually
              </button>
            </div>
          }
        />
      ) : (
        <>
          {variantMismatchWarning && (
            <div className="rounded-xl border-2 border-[#B57B66] bg-[#F5EAE5] px-4 py-3 text-xs sm:text-sm font-medium text-[#4C2B20] flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#8F5642] flex-shrink-0 mt-0.5" />
              <span>{variantMismatchWarning}</span>
            </div>
          )}

          {/* Analyse with AI Bar */}
          <div className="rounded-2xl border border-[#B57B66] bg-[#F5EAE5] p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            <div className="flex-1 space-y-1">
              <p className="text-sm font-extrabold text-[#2F3A34] inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#8F5642]" />
                Gemini AI Comparison Analysis
              </p>
              <p className="text-xs text-[#4C2B20]">
                Analyse only the retrieved listings, original currencies, specs, and
                variant differences in your table.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 lg:w-[54%]">
              <input
                type="text"
                value={userPriority}
                onChange={(e) => setUserPriority(e.target.value)}
                placeholder="Optional focus (e.g., best battery, lowest cost, camera)"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#D9B1A1] bg-[#FFFFFF] text-xs sm:text-sm"
              />
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={analyzing || compareItems.length < 2}
                className="px-5 py-2.5 rounded-xl text-sm font-bold btn-terracotta inline-flex items-center justify-center gap-2 flex-shrink-0 disabled:opacity-50"
              >
                {analyzing ? (
                  <Spinner className="w-4 h-4 text-white" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Analyse with AI
              </button>
            </div>
          </div>

          {analyzeError && (
            <div className="rounded-xl bg-[#F5EAE5] border border-[#B57B66] px-4 py-3 text-xs font-semibold text-[#7A3528]">
              {analyzeError}
            </div>
          )}

          {aiAnalysis && <AIAnalysisPanel analysis={aiAnalysis} />}

          {/* Desktop / Tablet horizontally scrollable comparison table */}
          <div className="hidden md:block rounded-2xl border border-slate-200 bg-white shadow-soft overflow-hidden">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full text-sm text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-lavender-soft/60">
                    <th className="w-48 p-4 text-xs font-extrabold uppercase tracking-wider text-navy-500 align-top">
                      Attribute
                    </th>
                    {compareItems.map((item, idx) => {
                      const isOptionA = idx % 2 === 0;
                      const optionLabel = `Option ${String.fromCharCode(65 + idx)}`;
                      return (
                        <th
                          key={item.id}
                          className={`p-4 align-top border-l border-[#D5DBD2] min-w-[230px] ${
                            isOptionA ? 'bg-[#E9ECE7]/75' : 'bg-[#F4ECE4]/85'
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex flex-wrap gap-1.5">
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                                    isOptionA ? 'option-a-badge' : 'option-b-badge'
                                  }`}
                                >
                                  {optionLabel}
                                </span>
                                <Badge variant="navy">{item.platformName}</Badge>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeCompareItem(item.id)}
                                className="p-1 rounded-lg text-[#505D55] hover:bg-[#FFFFFF]/80 hover:text-[#8F5642]"
                                aria-label={`Remove ${item.title}`}
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="h-32 rounded-xl bg-white border border-[#D5DBD2] flex items-center justify-center p-2">
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.title}
                                  className="max-h-full max-w-full object-contain"
                                />
                              ) : (
                                <Package className="w-8 h-8 text-[#A1A79E]" />
                              )}
                            </div>

                            <div className="space-y-1">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-[#505D55]">
                                {item.brand || 'Brand N/A'}
                              </p>
                              <h3 className="text-sm font-extrabold text-[#2F3A34] leading-snug line-clamp-2">
                                {item.title}
                              </h3>
                              {item.sourceType === 'manual_entry' && (
                                <Badge variant="terracotta">Manual Entry</Badge>
                              )}
                            </div>

                            <a
                              href={item.productUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full py-2 px-3 rounded-xl text-xs font-bold btn-evergreen inline-flex items-center justify-center gap-1.5"
                            >
                              View on {item.platformName}
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="p-4 text-xs font-bold text-navy-600 bg-slate-50/70">
                      Price
                    </td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-4 border-l border-slate-100 align-top">
                        <PriceDisplay listing={item} />
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 text-xs font-bold text-navy-600 bg-slate-50/70">
                      Rating &amp; Reviews
                    </td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-4 border-l border-slate-100 text-xs">
                        {item.rating !== null && item.rating !== undefined ? (
                          <span className="inline-flex items-center gap-1 font-bold text-navy-900">
                            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                            {item.rating.toFixed(1)}
                            {item.reviewCount
                              ? ` (${item.reviewCount.toLocaleString()} reviews)`
                              : ''}
                          </span>
                        ) : (
                          <span className="text-slate-400">Not provided by source</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 text-xs font-bold text-navy-600 bg-slate-50/70">
                      Variant Details
                    </td>
                    {compareItems.map((item) => (
                      <td
                        key={item.id}
                        className="p-4 border-l border-slate-100 text-xs text-navy-700"
                      >
                        {[
                          item.variant.storage && `Storage: ${item.variant.storage}`,
                          item.variant.ram && `RAM: ${item.variant.ram}`,
                          item.variant.size && `Size: ${item.variant.size}`,
                          item.variant.color && `Color: ${item.variant.color}`,
                          item.model && `Model: ${item.model}`,
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'Standard / unspecified'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 text-xs font-bold text-navy-600 bg-slate-50/70">
                      Availability
                    </td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-4 border-l border-slate-100 text-xs">
                        {item.availability || 'Check retailer page'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 text-xs font-bold text-navy-600 bg-slate-50/70">
                      Last Updated
                    </td>
                    {compareItems.map((item) => (
                      <td
                        key={item.id}
                        className="p-4 border-l border-slate-100 text-xs text-navy-500"
                      >
                        {formatRateTimestamp(item.lastUpdated)}
                      </td>
                    ))}
                  </tr>
                  {allSpecKeys.map((key) => {
                    const vals = compareItems.map((i) => i.specs[key] || '—');
                    const differs = new Set(vals).size > 1;
                    return (
                      <tr key={key} className={differs ? 'bg-[#F5EAE5]/55' : ''}>
                        <td className="p-4 text-xs font-bold text-[#2F3A34] bg-[#FAF9F7]">
                          <span className="inline-flex items-center gap-1.5">
                            {key}
                            {differs && (
                              <span
                                className="inline-block w-2 h-2 rounded-full bg-[#B57B66]"
                                title="Trade-off / differs between options"
                              />
                            )}
                          </span>
                        </td>
                        {vals.map((val, idx) => (
                          <td
                            key={compareItems[idx].id}
                            className="p-4 border-l border-[#D5DBD2] text-xs text-[#2F3A34]"
                          >
                            {val}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile comparison card layout */}
          <div className="md:hidden space-y-4">
            {compareItems.map((item, idx) => {
              const isOptionA = idx % 2 === 0;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 shadow-soft space-y-3 ${
                    isOptionA ? 'option-a-surface' : 'option-b-surface'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                          isOptionA ? 'option-a-badge' : 'option-b-badge'
                        }`}
                      >
                        {`Option ${String.fromCharCode(65 + idx)}`}
                      </span>
                      <Badge variant="navy">{item.platformName}</Badge>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCompareItem(item.id)}
                      className="p-1.5 rounded-lg text-[#505D55] hover:text-[#8F5642]"
                      aria-label="Remove item"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#2F3A34]">{item.title}</h3>
                  <PriceDisplay listing={item} />
                  {Object.keys(item.specs).length > 0 && (
                    <dl className="divide-y divide-[#D5DBD2]/70 text-xs border-t border-[#D5DBD2] pt-2">
                      {Object.entries(item.specs).map(([k, v]) => (
                        <div key={k} className="py-1.5 flex justify-between gap-3">
                          <dt className="font-semibold text-[#505D55]">{k}</dt>
                          <dd className="text-[#2F3A34] text-right">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <a
                    href={item.productUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-xl text-xs font-bold btn-evergreen inline-flex items-center justify-center gap-1.5"
                  >
                    View on {item.platformName}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              );
            })}
          </div>
        </>
      )}

      <ManualListingModal open={manualOpen} onClose={() => setManualOpen(false)} />
    </div>
  );
};
