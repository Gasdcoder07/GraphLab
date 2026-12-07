import type { CSSProperties } from 'react';

interface SliderProps {
  label: string;
  value: number;
  /** Ignorados si se pasa `values`. */
  min?: number;
  max?: number;
  step?: number;
  /** Valores discretos permitidos (p. ej. primos): el riel recorre sus índices y muestra cada marca. */
  values?: readonly number[];
  /** Nota de ayuda bajo el riel. */
  hint?: string;
  onChange: (value: number) => void;
}

/** Deslizador del registro hero: riel de 2px con tramo en acento hasta el valor. */
export function Slider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  values,
  hint,
  onChange,
}: SliderProps) {
  const discrete = values && values.length > 0 ? values : null;
  const index = discrete ? Math.max(0, discrete.indexOf(value)) : 0;
  const lo = discrete ? 0 : min;
  const hi = discrete ? discrete.length - 1 : max;
  const pos = discrete ? index : value;
  const fill = hi > lo ? ((pos - lo) / (hi - lo)) * 100 : 0;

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
        min={lo}
        max={hi}
        step={discrete ? 1 : step}
        value={pos}
        aria-valuetext={String(value)}
        onChange={(event) => {
          const raw = Number(event.target.value);
          onChange(discrete ? discrete[raw] : raw);
        }}
        className="w-full h-[18px] m-0 bg-transparent cursor-pointer appearance-none"
        style={{ '--fill': `${fill}%` } as CSSProperties}
      />
      <span className="flex justify-between font-mono text-[11px] tabular-nums text-hero-faint" aria-hidden="true">
        {discrete ? (
          discrete.map((v, i) => (
            <span key={v} className={i === index ? 'text-hero-text' : undefined}>
              {v}
            </span>
          ))
        ) : (
          <>
            <span>{min}</span>
            <span>{max}</span>
          </>
        )}
      </span>
      {hint && <span className="text-[12px] leading-[1.4] text-hero-faint">{hint}</span>}
    </label>
  );
}
