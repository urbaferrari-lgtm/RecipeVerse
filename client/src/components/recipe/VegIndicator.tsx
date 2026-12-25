import React from 'react';
import type { DietType } from '@/types';

interface VegIndicatorProps {
  isVeg: boolean;
  dietType?: DietType;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export function VegIndicator({
  isVeg,
  dietType,
  showLabel = false,
  size = 'sm',
}: VegIndicatorProps) {
  const boxClass = size === 'sm' ? 'w-4 h-4 rounded-[4px]' : 'w-5 h-5 rounded-[5px]';
  const dotClass = size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5';

  return (
    <span
      className="inline-flex items-center gap-1.5"
      title={dietType || (isVeg ? 'Vegetarian' : 'Non-Vegetarian')}
    >
      <span
        className={`${boxClass} border-[1.5px] flex items-center justify-center bg-[#FFFDF9]/95 ${
          isVeg ? 'border-[#1B7F46]' : 'border-[#C83E2B]'
        }`}
      >
        <span
          className={`${dotClass} rounded-full ${isVeg ? 'bg-[#1B7F46]' : 'bg-[#C83E2B]'}`}
        />
      </span>
      {showLabel && (
        <span
          className={`text-xs font-semibold ${
            isVeg ? 'text-[#1B4332]' : 'text-[#A62D1D]'
          }`}
        >
          {dietType || (isVeg ? 'Veg' : 'Non-Veg')}
        </span>
      )}
    </span>
  );
}
