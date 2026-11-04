import React from 'react';

export default function BookDetailLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      {/* Breadcrumb Skeleton */}
      <div className="flex items-center space-x-2">
        <div className="h-3 w-12 bg-stone-200/60 rounded-xs skeleton-editorial" />
        <span className="text-stone-300">/</span>
        <div className="h-3 w-16 bg-stone-200/60 rounded-xs skeleton-editorial" />
        <span className="text-stone-300">/</span>
        <div className="h-3 w-20 bg-stone-200/60 rounded-xs skeleton-editorial" />
        <span className="text-stone-300">/</span>
        <div className="h-3 w-32 bg-stone-200/80 rounded-xs skeleton-editorial" />
      </div>

      {/* Main Book Detail Presentation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Book Cover Skeleton */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-sm aspect-[2/3] rounded-[3px] bg-stone-200/80 skeleton-editorial book-spine-shadow border border-subtleBorder" />
          <div className="mt-4 h-3 w-64 bg-stone-200/40 rounded-xs skeleton-editorial" />
        </div>

        {/* Right: Book Details, Pricing, & Actions */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <div className="h-3 w-28 bg-stone-200/70 rounded-xs skeleton-editorial" />
            <div className="h-9 w-4/5 bg-stone-200/90 rounded-xs skeleton-editorial" />
            <div className="h-4 w-1/2 bg-stone-200/60 rounded-xs skeleton-editorial pt-1" />
          </div>

          <div className="flex items-center gap-3 py-2 border-y border-subtleBorder/60">
            <div className="h-4 w-24 bg-stone-200/60 rounded-xs skeleton-editorial" />
            <div className="h-4 w-28 bg-stone-200/50 rounded-xs skeleton-editorial" />
          </div>

          <div className="space-y-1">
            <div className="h-8 w-28 bg-stone-200/80 rounded-xs skeleton-editorial" />
            <div className="h-3 w-36 bg-stone-200/40 rounded-xs skeleton-editorial" />
          </div>

          {/* Action buttons skeleton */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <div className="h-11 w-32 bg-stone-200/60 rounded-sm skeleton-editorial" />
            <div className="h-11 flex-1 bg-stone-200/80 rounded-sm skeleton-editorial" />
          </div>

          {/* Description paragraphs skeleton */}
          <div className="pt-6 border-t border-subtleBorder space-y-2.5">
            <div className="h-4 w-full bg-stone-200/60 rounded-xs skeleton-editorial" />
            <div className="h-4 w-11/12 bg-stone-200/60 rounded-xs skeleton-editorial" />
            <div className="h-4 w-4/5 bg-stone-200/60 rounded-xs skeleton-editorial" />
          </div>

          {/* Specs table skeleton */}
          <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-3 bg-white border border-subtleBorder rounded-xs space-y-1.5">
                <div className="h-3 w-16 bg-stone-200/60 rounded-xs skeleton-editorial" />
                <div className="h-3.5 w-20 bg-stone-200/80 rounded-xs skeleton-editorial" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
