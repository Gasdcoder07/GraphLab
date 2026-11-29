import type { CSSProperties } from 'react';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}

/** Deslizador del registro hero: riel de 2px con tramo en acento hasta el valor. */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: SliderProps) {
  const fill = max > min ? ((value - min) / (max - min)) * 100 : 0;

  return (
    <label className="slider flex flex-col gap-[8px]">
      <span className="flex items-center justify-between gap-2 text-[13px] text-hero-secondary">
        <span>{label}</span>
        <span className="min-w-[28px] h-[24px] px-[8px] rounded-full bg-[var(--hero-cta-bg)] font-mono text-[12px] leading-[24px] text-hero-text text-center tabular-nums">
          {value}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full h-[18px] m-0 bg-transparent cursor-pointer appearance-none"
        style={{ '--fill': `${fill}%` } as CSSProperties}
      />
      <span className="flex justify-between font-mono text-[11px] tabular-nums text-hero-faint" aria-hidden="true">
        <span>{min}</span>
        <span>{max}</span>
      </span>
    </label>
  );
}
