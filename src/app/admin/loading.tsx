import React from 'react';

export default function AdminLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Admin Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-subtleBorder pb-6">
        <div className="space-y-2">
          <div className="h-8 w-56 bg-stone-200/80 rounded-xs skeleton-editorial" />
          <div className="h-4 w-80 bg-stone-200/50 rounded-xs skeleton-editorial" />
        </div>
        <div className="h-9 w-36 bg-stone-200/70 rounded-xs skeleton-editorial" />
      </div>

      {/* KPI Stats Cards Skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white border border-subtleBorder p-4 rounded-sm space-y-2">
            <div className="h-3 w-24 bg-stone-200/60 rounded-xs skeleton-editorial" />
            <div className="h-7 w-20 bg-stone-200/80 rounded-xs skeleton-editorial" />
            <div className="h-3 w-32 bg-stone-200/40 rounded-xs skeleton-editorial" />
          </div>
        ))}
      </div>

      {/* Admin Tabs Skeleton */}
      <div className="flex gap-4 border-b border-subtleBorder pb-2">
        <div className="h-7 w-36 bg-stone-200/80 rounded-xs skeleton-editorial" />
        <div className="h-7 w-32 bg-stone-200/40 rounded-xs skeleton-editorial" />
      </div>

      {/* Inventory / Orders Table Skeleton */}
      <div className="bg-white border border-subtleBorder rounded-sm overflow-hidden">
        <div className="p-4 bg-paper/40 border-b border-subtleBorder flex items-center justify-between">
          <div className="h-4 w-40 bg-stone-200/70 rounded-xs skeleton-editorial" />
          <div className="h-8 w-28 bg-stone-200/60 rounded-xs skeleton-editorial" />
        </div>

        <div className="divide-y divide-subtleBorder">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="p-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1">
                <div className="w-10 h-14 bg-stone-200/80 rounded-[1px] skeleton-editorial shrink-0" />
                <div className="space-y-1.5 flex-1 max-w-sm">
                  <div className="h-4 w-4/5 bg-stone-200/80 rounded-xs skeleton-editorial" />
                  <div className="h-3 w-1/2 bg-stone-200/50 rounded-xs skeleton-editorial" />
                </div>
              </div>
              <div className="h-4 w-28 bg-stone-200/50 rounded-xs skeleton-editorial hidden sm:block" />
              <div className="h-4 w-16 bg-stone-200/70 rounded-xs skeleton-editorial" />
              <div className="h-4 w-12 bg-stone-200/60 rounded-xs skeleton-editorial" />
              <div className="h-7 w-16 bg-stone-200/40 rounded-xs skeleton-editorial" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
