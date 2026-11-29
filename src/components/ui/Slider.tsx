interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: SliderProps) {
  return (
    <label className="slider flex flex-col gap-[5px]">
      <span className="flex items-center justify-between gap-2 text-text-dim font-mono text-[9px] tracking-[0.04em] uppercase">
        <span>{label}</span>
        <span className="min-w-[24px] px-[5px] py-[1px] border border-[#333] text-white text-center">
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
      />
      <span className="flex justify-between text-[#555] font-mono text-[8px]" aria-hidden="true">
        <span>{min}</span>
        <span>{max}</span>
      </span>
    </label>
  );
}
