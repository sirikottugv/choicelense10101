import React, { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { SUPPORTED_CURRENCIES } from '../config/currencies';
import { useComparison } from '../context/ComparisonContext';
import { usePreferences } from '../context/PreferencesContext';
import type { ProductListing } from '../types';

interface ManualListingModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Lets users add a real product listing they are viewing on any retailer site
 * so they can compare side by side and run Gemini AI even before affiliate API
 * credentials are approved. Always tagged transparently as "manual_entry".
 */
export const ManualListingModal: React.FC<ManualListingModalProps> = ({
  open,
  onClose,
}) => {
  const { preferences } = usePreferences();
  const { addCustomListing } = useComparison();

  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [platformName, setPlatformName] = useState('');
  const [productUrl, setProductUrl] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState(preferences.currencyCode);
  const [storage, setStorage] = useState('');
  const [ram, setRam] = useState('');
  const [color, setColor] = useState('');
  const [rating, setRating] = useState('');
  const [specsText, setSpecsText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setCurrency(preferences.currencyCode);
    }
  }, [open, preferences.currencyCode]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !platformName.trim() || !productUrl.trim()) {
      setError('Product title, platform name, and genuine product URL are required.');
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(productUrl.trim());
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        throw new Error('Must be http or https');
      }
    } catch {
      setError('Please enter a valid https:// product listing URL.');
      return;
    }

    const specs: Record<string, string> = {};
    specsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line, idx) => {
        const colon = line.indexOf(':');
        if (colon > 0) {
          specs[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
        } else {
          specs[`Spec ${idx + 1}`] = line;
        }
      });

    if (storage.trim()) specs.Storage = storage.trim();
    if (ram.trim()) specs.RAM = ram.trim();
    if (color.trim()) specs.Color = color.trim();

    const parsedPrice = price.trim() ? Number(price) : null;
    const parsedRating = rating.trim() ? Number(rating) : null;
    const itemId = `manual-${Date.now()}`;

    const listing: ProductListing = {
      id: itemId,
      itemId,
      platformId: 'manual',
      platformName: platformName.trim(),
      platformDomain: parsedUrl.hostname.replace(/^www\./, ''),
      countryCode: preferences.countryCode,
      title: title.trim(),
      brand: brand.trim(),
      model: model.trim(),
      productUrl: parsedUrl.toString(),
      originalPrice: parsedPrice !== null && Number.isFinite(parsedPrice) ? parsedPrice : null,
      originalCurrency: currency.toUpperCase(),
      rating:
        parsedRating !== null && Number.isFinite(parsedRating)
          ? Math.max(0, Math.min(5, parsedRating))
          : null,
      availability: 'Entered by user',
      inStock: null,
      specs,
      variant: {
        storage: storage.trim() || undefined,
        ram: ram.trim() || undefined,
        color: color.trim() || undefined,
        modelNumber: model.trim() || undefined,
      },
      identifiers: {},
      lastUpdated: new Date().toISOString(),
      sourceType: 'manual_entry',
    };

    addCustomListing(listing);
    setTitle('');
    setBrand('');
    setModel('');
    setPlatformName('');
    setProductUrl('');
    setPrice('');
    setStorage('');
    setRam('');
    setColor('');
    setRating('');
    setSpecsText('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Add product listing manually"
    >
      <div className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-lavender-soft">
          <div>
            <h2 className="text-base font-bold text-navy-900">
              Add Product Listing to Compare
            </h2>
            <p className="text-xs text-navy-500">
              Paste a genuine product listing from any retailer (tagged as Manual Entry)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-navy-500 hover:bg-slate-200/70"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto scrollbar-thin">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-navy-700 mb-1">
                Product Name *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Samsung Galaxy S25 Ultra 256GB"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-700 mb-1">
                Shopping Platform *
              </label>
              <input
                type="text"
                value={platformName}
                onChange={(e) => setPlatformName(e.target.value)}
                placeholder="e.g., Amazon India / Flipkart"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-700 mb-1">
                Brand
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g., Samsung"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-navy-700 mb-1">
                Original Product URL *
              </label>
              <input
                type="url"
                value={productUrl}
                onChange={(e) => setProductUrl(e.target.value)}
                placeholder="https://www.amazon.in/dp/..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-700 mb-1">
                Original Listed Price
              </label>
              <input
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g., 129999"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-700 mb-1">
                Original Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-700 mb-1">
                Model Number
              </label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g., SM-S938B"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-700 mb-1">
                Rating (0–5)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                placeholder="e.g., 4.6"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-700 mb-1">
                Storage Variant
              </label>
              <input
                type="text"
                value={storage}
                onChange={(e) => setStorage(e.target.value)}
                placeholder="e.g., 256GB"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-700 mb-1">
                RAM / Color
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={ram}
                  onChange={(e) => setRam(e.target.value)}
                  placeholder="12GB"
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="Black"
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-navy-700 mb-1">
                Key Specifications (one per line, `Key: Value`)
              </label>
              <textarea
                rows={3}
                value={specsText}
                onChange={(e) => setSpecsText(e.target.value)}
                placeholder={'Display: 6.9-inch AMOLED 120Hz\nChipset: Snapdragon 8 Elite\nBattery: 5000mAh'}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-navy-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-bold btn-purple inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add to Comparison
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
