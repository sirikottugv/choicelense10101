import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showTagline = false,
}) => {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-[19px]';

  return (
    <div
      className="inline-flex items-center gap-2.5 select-none group"
      title="ChoiceLens — Compare Clearly. Decide Confidently."
    >
      <div className={`relative flex-shrink-0 ${iconSize}`}>
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-sm transition-transform duration-200 group-hover:scale-105"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="choicelens-sage-bg"
              x1="2"
              y1="2"
              x2="38"
              y2="38"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#2F3A34" />
              <stop offset="58%" stopColor="#68756D" />
              <stop offset="100%" stopColor="#B57B66" />
            </linearGradient>
          </defs>
          <rect width="40" height="40" rx="11" fill="url(#choicelens-sage-bg)" />
          <circle
            cx="16.2"
            cy="20"
            r="8.1"
            stroke="#F4F3F1"
            strokeWidth="2.1"
            strokeOpacity="0.95"
          />
          <circle
            cx="23.8"
            cy="20"
            r="8.1"
            stroke="#DECEBF"
            strokeWidth="2.1"
            strokeOpacity="0.95"
          />
          <path
            d="M20 13.7C21.8 15.25 22.85 17.5 22.85 20C22.85 22.5 21.8 24.75 20 26.3C18.2 24.75 17.15 22.5 17.15 20C17.15 17.5 18.2 15.25 20 13.7Z"
            fill="#F4F3F1"
            fillOpacity="0.28"
          />
          <circle cx="20" cy="20" r="1.9" fill="#F4F3F1" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`font-extrabold tracking-tight text-[#2F3A34] ${textSize}`}>
          Choice<span className="text-[#8F5642]">Lens</span>
        </span>
        {showTagline && (
          <span className="text-[10.5px] font-medium tracking-wide text-[#505D55] mt-0.5 hidden sm:block">
            Compare Clearly. Decide Confidently.
          </span>
        )}
      </div>
    </div>
  );
};
