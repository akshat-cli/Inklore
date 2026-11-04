import React from 'react';

export default function AccountLoading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Account Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-subtleBorder pb-6">
        <div className="space-y-2">
          <div className="h-8 w-44 bg-stone-200/80 rounded-xs skeleton-editorial" />
          <div className="h-4 w-72 bg-stone-200/50 rounded-xs skeleton-editorial" />
        </div>
        <div className="h-9 w-28 bg-stone-200/60 rounded-sm skeleton-editorial" />
      </div>

      {/* Tabs Skeleton */}
      <div className="flex gap-4 border-b border-subtleBorder pb-2">
        <div className="h-7 w-28 bg-stone-200/80 rounded-xs skeleton-editorial" />
        <div className="h-7 w-28 bg-stone-200/40 rounded-xs skeleton-editorial" />
        <div className="h-7 w-28 bg-stone-200/40 rounded-xs skeleton-editorial" />
      </div>

      {/* Order List Skeletons */}
      <div className="space-y-6">
        {[1, 2].map((i) => (
          <div key={i} className="bg-white border border-subtleBorder rounded-sm overflow-hidden">
            <div className="p-4 sm:p-5 bg-paper/60 border-b border-subtleBorder flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <div className="space-y-1">
                  <div className="h-3 w-16 bg-stone-200/50 rounded-xs skeleton-editorial" />
                  <div className="h-4 w-28 bg-stone-200/70 rounded-xs skeleton-editorial" />
                </div>
                <div className="space-y-1">
                  <div className="h-3 w-14 bg-stone-200/50 rounded-xs skeleton-editorial" />
                  <div className="h-4 w-24 bg-stone-200/70 rounded-xs skeleton-editorial" />
                </div>
              </div>
              <div className="h-6 w-24 bg-stone-200/60 rounded-xs skeleton-editorial" />
            </div>

            <div className="p-4 sm:p-6 divide-y divide-subtleBorder/60">
              <div className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-16 bg-stone-200/80 rounded-[1px] skeleton-editorial shrink-0" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-48 bg-stone-200/80 rounded-xs skeleton-editorial" />
                    <div className="h-3 w-32 bg-stone-200/50 rounded-xs skeleton-editorial" />
                    <div className="h-3 w-24 bg-stone-200/40 rounded-xs skeleton-editorial" />
                  </div>
                </div>
                <div className="h-4 w-16 bg-stone-200/70 rounded-xs skeleton-editorial" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
