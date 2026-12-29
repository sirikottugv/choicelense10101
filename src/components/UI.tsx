import React from 'react';
import { Loader2 } from 'lucide-react';

export const Badge: React.FC<{
  children: React.ReactNode;
  variant?:
    | 'navy'
    | 'purple'
    | 'green'
    | 'amber'
    | 'red'
    | 'slate'
    | 'optionA'
    | 'optionB'
    | 'terracotta'
    | 'evergreen';
  className?: string;
}> = ({ children, variant = 'slate', className = '' }) => {
  const styles: Record<string, string> = {
    navy: 'bg-[#2F3A34] text-[#F4F3F1] border-[#2F3A34]',
    evergreen: 'bg-[#505D55] text-[#F4F3F1] border-[#3E4942]',
    purple: 'bg-[#E9ECE7] text-[#2F3A34] border-[#A1A79E]',
    optionA: 'bg-[#E9ECE7] text-[#2F3A34] border-[#A1A79E]',
    optionB: 'bg-[#F4ECE4] text-[#4C3426] border-[#C7AE98]',
    terracotta: 'bg-[#F5EAE5] text-[#754433] border-[#D9B1A1]',
    green: 'bg-[#E4EDE7] text-[#284A36] border-[#96B8A2]',
    amber: 'bg-[#F4ECE4] text-[#5C3A21] border-[#C7AE98]',
    red: 'bg-[#F7E9E6] text-[#7A3528] border-[#D8A79D]',
    slate: 'bg-[#EFECE7] text-[#3E4942] border-[#C8CFC4]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

export const Spinner: React.FC<{ className?: string; label?: string }> = ({
  className = 'w-5 h-5 text-[#505D55]',
  label,
}) => (
  <span className="inline-flex items-center gap-2">
    <Loader2 className={`animate-spin ${className}`} />
    {label && <span className="text-sm font-medium text-[#505D55]">{label}</span>}
  </span>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="rounded-2xl border border-[#C8CFC4] bg-[#FAF9F7] p-8 sm:p-10 text-center flex flex-col items-center gap-3 shadow-soft">
    <div className="w-12 h-12 rounded-2xl bg-[#E9ECE7] border border-[#A1A79E] text-[#2F3A34] flex items-center justify-center">
      {icon}
    </div>
    <h3 className="text-base sm:text-lg font-bold text-[#2F3A34]">{title}</h3>
    <p className="text-sm text-[#505D55] max-w-md leading-relaxed">{description}</p>
    {action && <div className="pt-2">{action}</div>}
  </div>
);

export const FullScreenLoader: React.FC<{ message?: string }> = ({
  message = 'Loading ChoiceLens...',
}) => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F3F1] gap-3">
    <Spinner className="w-8 h-8 text-[#505D55]" />
    <p className="text-sm font-medium text-[#505D55]">{message}</p>
  </div>
);
