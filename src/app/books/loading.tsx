import React from 'react';

export default function BooksLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Header Skeleton */}
      <div className="mb-8 border-b border-subtleBorder pb-6">
        <div className="h-8 w-48 bg-stone-200/70 rounded-xs skeleton-editorial mb-3" />
        <div className="h-4 w-96 max-w-full bg-stone-200/50 rounded-xs skeleton-editorial" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters Skeleton */}
        <aside className="hidden lg:block space-y-6">
          <div className="space-y-2">
            <div className="h-3 w-20 bg-stone-200/70 rounded-xs skeleton-editorial" />
            <div className="h-8 w-full bg-stone-200/50 rounded-xs skeleton-editorial" />
          </div>

          <div className="space-y-3 pt-2">
            <div className="h-3 w-24 bg-stone-200/70 rounded-xs skeleton-editorial" />
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-7 w-full bg-stone-200/40 rounded-xs skeleton-editorial" />
            ))}
          </div>

          <div className="space-y-3 pt-2">
            <div className="h-3 w-16 bg-stone-200/70 rounded-xs skeleton-editorial" />
            <div className="flex gap-2">
              <div className="h-7 w-16 bg-stone-200/40 rounded-xs skeleton-editorial" />
              <div className="h-7 w-20 bg-stone-200/40 rounded-xs skeleton-editorial" />
              <div className="h-7 w-20 bg-stone-200/40 rounded-xs skeleton-editorial" />
            </div>
          </div>
        </aside>

        {/* Catalog Grid Skeleton */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-subtleBorder">
            <div className="h-4 w-32 bg-stone-200/60 rounded-xs skeleton-editorial" />
            <div className="h-7 w-28 bg-stone-200/50 rounded-xs skeleton-editorial" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex flex-col space-y-3">
                {/* Book Cover 2/3 Aspect Ratio */}
                <div className="w-full aspect-[2/3] bg-stone-200/80 rounded-[1px] skeleton-editorial book-spine-shadow" />
                <div className="space-y-1.5 pt-1">
                  <div className="h-4 w-4/5 bg-stone-200/80 rounded-xs skeleton-editorial" />
                  <div className="h-3 w-3/5 bg-stone-200/50 rounded-xs skeleton-editorial" />
                  <div className="flex items-center justify-between pt-2">
                    <div className="h-4 w-16 bg-stone-200/70 rounded-xs skeleton-editorial" />
                    <div className="h-3 w-12 bg-stone-200/40 rounded-xs skeleton-editorial" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
