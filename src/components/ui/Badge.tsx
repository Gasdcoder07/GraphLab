import { Icon } from './Icon';

interface BadgeProps {
  label: string;
  value: string;
  ok: boolean;
  wide?: boolean;
}

export function Badge({ label, value, ok, wide = false }: BadgeProps) {
  return (
    <div
      className={`flex flex-col gap-[3px] min-w-0 px-[8px] py-[7px] border bg-[#060606] ${
        ok ? 'border-[#555]' : 'border-line'
      } ${wide ? 'col-[1/-1] max-[620px]:col-auto' : ''}`}
    >
      <span className="text-[#777] font-mono text-[8px] tracking-[0.04em] uppercase">
        {label}
      </span>
      <span
        className={`flex items-center gap-1 font-mono text-[9px] leading-[1.3] [&_svg]:flex-none ${
          ok ? 'text-white' : 'text-[#777]'
        }`}
      >
        <Icon name={ok ? 'check' : 'x'} size={11} />
        {value}
      </span>
    </div>
  );
}
