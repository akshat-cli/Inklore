import React from 'react';
import { EditorialLoader } from '@/components/ui/EditorialLoader';

export default function RootLoading() {
  return (
    <main className="min-h-[75vh] flex items-center justify-center bg-paper">
      <EditorialLoader
        label="Preparing your literary collection..."
        sublabel="Every story leaves a mark."
      />
    </main>
  );
}
