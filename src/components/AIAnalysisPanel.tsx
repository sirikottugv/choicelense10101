import React from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Coins,
  Info,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { formatRateTimestamp } from '../services/currency';
import type { AIAnalysisResult } from '../types';
import { Badge } from './UI';

interface AIAnalysisPanelProps {
  analysis: AIAnalysisResult;
}

export const AIAnalysisPanel: React.FC<AIAnalysisPanelProps> = ({ analysis }) => {
  if (!analysis.configured || analysis.error) {
    return (
      <div className="rounded-2xl border-2 border-[#B57B66] bg-[#F5EAE5] p-6 space-y-2">
        <div className="flex items-center gap-2 text-[#5C3426] font-bold text-base">
          <AlertCircle className="w-5 h-5 text-[#8F5642]" />
          Gemini AI Analysis Status
        </div>
        <p className="text-sm text-[#4C2B20] leading-relaxed">
          {analysis.executiveSummary}
        </p>
        {analysis.error && (
          <p className="text-xs font-mono text-[#5C3426] bg-[#FAF9F7] border border-[#D9B1A1] rounded-lg px-3 py-2">
            {analysis.error}
          </p>
        )}
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-[#A1A79E] bg-[#FAF9F7] shadow-card overflow-hidden">
      <div className="bg-gradient-to-r from-[#2F3A34] via-[#505D55] to-[#68756D] text-[#F4F3F1] px-6 py-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 border border-[#DECEBF]/40 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-[#DECEBF]" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#FFFFFF]">ChoiceLens AI Analysis</h2>
            <p className="text-xs text-[#E9ECE7]">
              Powered by Google Gemini ({analysis.model}) · Generated{' '}
              {formatRateTimestamp(analysis.generatedAt)}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border border-[#DECEBF]/60 bg-[#DECEBF]/20 text-[#F4F3F1]">
          Grounded in retrieved data
        </span>
      </div>

      <div className="p-6 space-y-6">
        <p className="text-sm sm:text-base text-[#2F3A34] leading-relaxed font-medium">
          {analysis.executiveSummary}
        </p>

        {(analysis.recommendedPick || analysis.bestValuePick) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analysis.recommendedPick && (
              <div className="rounded-2xl border option-a-surface p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2F3A34]">
                    <Award className="w-4 h-4 text-[#505D55]" />
                    Balanced Recommendation
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase option-a-badge">
                    Option A
                  </span>
                </div>
                <p className="text-sm font-extrabold text-[#2F3A34]">
                  {analysis.recommendedPick.title}
                </p>
                <p className="text-xs font-semibold text-[#505D55]">
                  {analysis.recommendedPick.platformName}
                </p>
                <p className="text-xs text-[#2F3A34] leading-relaxed pt-1">
                  {analysis.recommendedPick.reason}
                </p>
              </div>
            )}

            {analysis.bestValuePick && (
              <div className="rounded-2xl border option-b-surface p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#4C3426]">
                    <Coins className="w-4 h-4 text-[#8F5642]" />
                    Best Value Pick
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase option-b-badge">
                    Option B
                  </span>
                </div>
                <p className="text-sm font-extrabold text-[#2F3A34]">
                  {analysis.bestValuePick.title}
                </p>
                <p className="text-xs font-semibold text-[#5C3A21]">
                  {analysis.bestValuePick.platformName}
                </p>
                <p className="text-xs text-[#2F3A34] leading-relaxed pt-1">
                  {analysis.bestValuePick.reason}
                </p>
              </div>
            )}
          </div>
        )}

        {analysis.keyDifferences.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-[#2F3A34]">Key Differences</h3>
            <ul className="space-y-1.5">
              {analysis.keyDifferences.map((diff, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-sm text-[#3E4942] leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#505D55] mt-0.5 flex-shrink-0" />
                  <span>{diff}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {analysis.itemBreakdowns.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analysis.itemBreakdowns.map((item, idx) => {
              const isOptionA = idx % 2 === 0;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 space-y-3 ${
                    isOptionA ? 'option-a-surface' : 'option-b-surface'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#2F3A34]">{item.title}</p>
                      <p className="text-xs text-[#505D55] font-semibold">
                        {item.platformName} · Best for: {item.bestFor}
                      </p>
                    </div>
                    <Badge variant={isOptionA ? 'optionA' : 'optionB'}>
                      {`Option ${String.fromCharCode(65 + idx)}`}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1.5 rounded-xl bg-[#FFFFFF]/80 border border-[#A1A79E]/70 p-2.5">
                      <p className="font-bold text-[#2F3A34] inline-flex items-center gap-1">
                        <ThumbsUp className="w-3.5 h-3.5 text-[#505D55]" />
                        Pros
                      </p>
                      <ul className="space-y-1 text-[#2F3A34]">
                        {item.strengths.map((s, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="mt-1 w-1.5 h-1.5 rounded-full bg-[#505D55] flex-shrink-0" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1.5 rounded-xl bg-[#F5EAE5]/90 border border-[#D9B1A1] p-2.5">
                      <p className="font-bold text-[#754433] inline-flex items-center gap-1">
                        <ThumbsDown className="w-3.5 h-3.5 text-[#8F5642]" />
                        Trade-offs
                      </p>
                      <ul className="space-y-1 text-[#4C2B20]">
                        {item.weaknesses.map((w, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="mt-1 w-1.5 h-1.5 rounded-full bg-[#8F5642] flex-shrink-0" />
                            <span>{w}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="rounded-xl border border-[#B57B66] bg-[#F5EAE5] p-4 space-y-1.5 text-xs text-[#4C2B20]">
          <p className="font-bold text-[#5C3426] inline-flex items-center gap-1.5">
            <Info className="w-4 h-4 text-[#8F5642]" />
            Currency Context &amp; Limitations
          </p>
          <p>{analysis.priceAndCurrencyNotes}</p>
          {analysis.limitationsAndCaveats.length > 0 && (
            <ul className="list-disc pl-5 space-y-0.5 text-[#5C3426] pt-1">
              {analysis.limitationsAndCaveats.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};
