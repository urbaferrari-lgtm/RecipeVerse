import React from 'react';

export function RecipeSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-3xl bg-[#FFFDF9] overflow-hidden shadow-sm animate-pulse"
        >
          <div className="aspect-[4/3] bg-[#EAE0D2]" />
          <div className="p-5 space-y-3">
            <div className="h-5 bg-[#EAE0D2] rounded-full w-4/5" />
            <div className="h-3.5 bg-[#F2EAE0] rounded-full w-full" />
            <div className="h-3.5 bg-[#F2EAE0] rounded-full w-2/3" />
            <div className="pt-2 flex justify-between">
              <div className="h-5 bg-[#EAE0D2] rounded-full w-16" />
              <div className="h-5 bg-[#EAE0D2] rounded-full w-14" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
