'use client';

import type { CSSProperties } from 'react';

interface RatingSliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
}

export default function RatingSlider({
  value,
  onChange,
  min = 0,
  max = 10,
  step = 0.5,
  label,
}: RatingSliderProps) {
  // Calcul du pourcentage pour le remplissage de la piste
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="relative">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        aria-label={label}
        className="w-full cursor-pointer"
        style={{ '--p': `${percentage}%` } as CSSProperties}
      />

      {/* Marqueurs */}
      <div className="flex justify-between mt-0.5 px-0.5 text-[11px] tabular-nums">
        {[0, 2, 4, 6, 8, 10].map((mark) => (
          <span
            key={mark}
            className={value >= mark ? 'text-muted' : 'text-faint/60'}
          >
            {mark}
          </span>
        ))}
      </div>
    </div>
  );
}
