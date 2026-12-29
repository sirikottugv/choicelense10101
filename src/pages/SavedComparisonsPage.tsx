import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Bookmark, Clock, Sparkles, Trash2 } from 'lucide-react';
import { Badge, EmptyState } from '../components/UI';
import { useComparison } from '../context/ComparisonContext';
import { getCountryInfo } from '../config/countries';
import { formatMoney, formatRateTimestamp } from '../services/currency';

export const SavedComparisonsPage: React.FC = () => {
  const { savedComparisons, loadComparisonSnapshot, deleteSavedComparison } =
    useComparison();
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
          Your Private Library
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-0.5">
          Saved Comparisons
        </h1>
        <p className="text-sm text-navy-500 mt-1">
          Each saved comparison preserves its original country, currency context, product
          prices, and Gemini AI analysis.
        </p>
      </div>

      {savedComparisons.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="w-6 h-6" />}
          title="No saved comparisons yet"
          description="Select 2 to 4 products on the Comparison page and save them to reopen your shortlist and AI insights anytime."
          action={
            <Link
              to="/compare"
              className="px-5 py-2.5 rounded-xl text-sm font-bold btn-purple inline-flex items-center gap-2"
            >
              Go to Comparison Table
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {savedComparisons.map((cmp) => {
            const info = getCountryInfo(cmp.countryCode);
            return (
              <article
                key={cmp.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft flex flex-col gap-4 justify-between"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="purple">
                        {info.flag} {info.name} · {cmp.displayCurrency}
                      </Badge>
                      {cmp.aiAnalysis?.configured && !cmp.aiAnalysis.error && (
                        <Badge variant="green">
                          <Sparkles className="w-3 h-3" />
                          AI Included
                        </Badge>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteSavedComparison(cmp.id)}
                      className="p-1.5 rounded-lg text-[#5A665F] hover:bg-[#F5EAE5] hover:text-[#7A3528] transition-colors"
                      aria-label={`Delete ${cmp.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h2 className="text-lg font-extrabold text-navy-900">{cmp.title}</h2>

                  <ul className="divide-y divide-slate-100 text-xs">
                    {cmp.items.map((item) => (
                      <li
                        key={item.id}
                        className="py-2 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-navy-800 truncate">
                            {item.title}
                          </p>
                          <p className="text-navy-500">{item.platformName}</p>
                        </div>
                        <span className="font-bold text-navy-900 whitespace-nowrap">
                          {formatMoney(item.originalPrice, item.originalCurrency)}{' '}
                          <span className="text-navy-400 font-normal">
                            ({item.originalCurrency})
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-navy-500 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    Saved {formatRateTimestamp(cmp.updatedAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      loadComparisonSnapshot(cmp);
                      navigate('/compare');
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-bold btn-primary inline-flex items-center gap-1.5"
                  >
                    Open Comparison
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
