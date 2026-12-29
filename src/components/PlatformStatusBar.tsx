import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  PlugZap,
  SearchX,
} from 'lucide-react';
import type { PlatformStatus } from '../types';

interface PlatformStatusBarProps {
  platforms: PlatformStatus[];
  countryName: string;
}

export const PlatformStatusBar: React.FC<PlatformStatusBarProps> = ({
  platforms,
  countryName,
}) => {
  if (platforms.length === 0) return null;

  return (
    <div className="rounded-2xl border border-[#C8CFC4] bg-[#FAF9F7] p-4 space-y-3 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#2F3A34]">
          Platform Search Status · {countryName}
        </p>
        <p className="text-[11px] text-[#505D55]">
          Live adapter status — failed or unconfigured APIs are never reported as results
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {platforms.map((p) => {
          const state = p.state || p.connectionStatus;
          let color = 'bg-[#FFFFFF] border-[#C8CFC4] text-[#3E4942]';
          let icon = <Clock className="w-3.5 h-3.5 text-[#5A665F]" />;
          let label = p.message;

          if (state === 'results_received') {
            color = 'bg-[#E4EDE7] border-[#96B8A2] text-[#284A36]';
            icon = <CheckCircle2 className="w-3.5 h-3.5 text-[#2F6A47]" />;
            label = `${p.resultCount ?? 0} result${p.resultCount === 1 ? '' : 's'} received`;
          } else if (state === 'no_matches') {
            color = 'bg-[#EFECE7] border-[#C8CFC4] text-[#3E4942]';
            icon = <SearchX className="w-3.5 h-3.5 text-[#505D55]" />;
            label = 'No matches';
          } else if (state === 'error') {
            color = 'bg-[#F5EAE5] border-[#B57B66] text-[#7A3528]';
            icon = <AlertCircle className="w-3.5 h-3.5 text-[#8F5642]" />;
            label = 'Unavailable / error';
          } else if (state === 'not_configured') {
            color = 'bg-[#F4ECE4] border-[#C7AE98] text-[#4C3426]';
            icon = <PlugZap className="w-3.5 h-3.5 text-[#8F5642]" />;
            label = 'Not connected';
          } else if (state === 'awaiting_integration') {
            color = 'bg-[#E9ECE7] border-[#A1A79E] text-[#2F3A34]';
            icon = <Clock className="w-3.5 h-3.5 text-[#505D55]" />;
            label = 'Awaiting integration';
          }

          return (
            <div
              key={p.platformId}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium ${color}`}
              title={p.message}
            >
              {icon}
              <span className="font-bold">{p.platformName}:</span>
              <span>{label}</span>
              {p.durationMs !== undefined && state === 'results_received' && (
                <span className="text-[10px] opacity-70">{p.durationMs}ms</span>
              )}
              {p.docsUrl && (state === 'not_configured' || state === 'awaiting_integration') && (
                <a
                  href={p.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="opacity-70 hover:opacity-100"
                  aria-label={`${p.platformName} API docs`}
                >
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
