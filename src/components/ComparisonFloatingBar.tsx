import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Scale, Trash2, X } from 'lucide-react';
import { useComparison } from '../context/ComparisonContext';

export const ComparisonFloatingBar: React.FC = () => {
  const { compareItems, removeCompareItem, clearCompareItems } = useComparison();
  const navigate = useNavigate();
  const location = useLocation();

  if (compareItems.length === 0 || location.pathname === '/compare') {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl">
      <div className="rounded-2xl bg-[#2F3A34] text-[#F4F3F1] border border-[#505D55] shadow-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-xl bg-[#8F5642] flex items-center justify-center flex-shrink-0">
            <Scale className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#DECEBF] uppercase tracking-wider">
              {compareItems.length} of 4 Selected to Compare
            </p>
            <div className="flex items-center gap-1.5 mt-1 overflow-x-auto scrollbar-thin">
              {compareItems.map((item, idx) => (
                <span
                  key={item.id}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium whitespace-nowrap ${
                    idx % 2 === 0
                      ? 'bg-[#3E4942] border-[#68756D] text-[#F4F3F1]'
                      : 'bg-[#5C3A21]/60 border-[#B57B66]/70 text-[#F4ECE4]'
                  }`}
                >
                  <span className="max-w-[120px] truncate">
                    Opt {String.fromCharCode(65 + idx)}: {item.brand || item.platformName}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCompareItem(item.id)}
                    className="text-[#DECEBF] hover:text-white"
                    aria-label={`Remove ${item.title}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={clearCompareItems}
            className="p-2 rounded-xl text-[#DECEBF] hover:text-white hover:bg-[#3E4942] transition-colors"
            title="Clear selection"
            aria-label="Clear comparison selection"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/compare')}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold btn-terracotta inline-flex items-center gap-1.5"
          >
            Compare Now
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
