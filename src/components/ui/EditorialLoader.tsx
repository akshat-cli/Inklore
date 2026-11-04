import React from 'react';

interface EditorialLoaderProps {
  label?: string;
  sublabel?: string;
  fullPage?: boolean;
}

export function EditorialLoader({
  label = 'Consulting the Inklore Archive...',
  sublabel = 'Every story leaves a mark.',
  fullPage = false,
}: EditorialLoaderProps) {
  const containerClasses = fullPage
    ? 'fixed inset-0 z-50 flex items-center justify-center bg-paper/95 backdrop-blur-xs px-4'
    : 'min-h-[50vh] flex items-center justify-center bg-paper px-4 py-16';

  return (
    <div
      role="status"
      aria-live="polite"
      className={containerClasses}
    >
      <div className="flex flex-col items-center text-center max-w-sm mx-auto space-y-6">
        {/* Animated Open Book Icon */}
        <div className="relative w-16 h-16 flex items-center justify-center text-burgundy">
          <svg
            className="w-14 h-14"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Book spine & back cover */}
            <path
              d="M32 18V50M32 50C28 47 21 46 12 47V15C21 14 28 15 32 18ZM32 50C36 47 43 46 52 47V15C43 14 36 15 32 18Z"
              stroke="#242321"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Left page lines */}
            <path
              d="M18 24H26M18 31H26M18 38H24"
              stroke="#B7A58B"
              strokeWidth="1.75"
              strokeLinecap="round"
              className="animate-page-left"
            />
            {/* Right page lines */}
            <path
              d="M38 24H46M38 31H46M38 38H44"
              stroke="#B7A58B"
              strokeWidth="1.75"
              strokeLinecap="round"
              className="animate-page-right"
            />
            {/* Bookmark ribbon */}
            <path
              d="M32 18V36L35 33L38 36V19"
              fill="#7E2939"
              className="animate-literary-pulse"
            />
          </svg>
        </div>

        {/* Wordmark & Editorial Brand */}
        <div className="space-y-1.5 animate-literary-pulse">
          <p className="font-serif text-2xl tracking-[0.25em] text-charcoal uppercase font-normal select-none">
            Inklore
          </p>
          <p className="text-[11px] font-sans text-secondaryText tracking-widest uppercase italic">
            {sublabel}
          </p>
        </div>

        {/* Hairline Reading Bar */}
        <div className="w-44 h-[2px] bg-subtleBorder/70 rounded-full overflow-hidden relative">
          <div className="absolute inset-y-0 w-20 bg-burgundy rounded-full animate-hairline" />
        </div>

        {/* Status label */}
        <p className="text-xs font-sans text-secondaryText/90 tracking-wide">
          {label}
        </p>

        <span className="sr-only">Loading Inklore literary catalog and reader services...</span>
      </div>
    </div>
  );
}

export default EditorialLoader;
