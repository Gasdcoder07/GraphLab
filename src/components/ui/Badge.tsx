import { Icon } from './Icon';

interface BadgeProps {
  label: string;
  value: string;
  ok: boolean;
  wide?: boolean;
}

/**
 * Propiedad estructural. `ok` = superficie más clara + texto pleno + `check`;
 * `no` = superficie base + texto atenuado + `x`. Nunca color.
 */
export function Badge({ label, value, ok, wide = false }: BadgeProps) {
  return (
    <div
      className={`flex flex-col gap-[6px] min-w-0 px-[14px] py-[12px] rounded-[12px] ${
        ok ? 'bg-[var(--hero-block-bg-active)]' : 'bg-[var(--hero-inset)]'
      } ${wide ? 'col-[1/-1] max-[620px]:col-auto' : ''}`}
    >
      <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-hero-faint">
        {label}
      </span>
      <span
        className={`flex items-center gap-[6px] font-mono text-[12px] leading-[1.35] [&_svg]:flex-none ${
          ok ? 'text-hero-text' : 'text-hero-muted'
        }`}
      >
        <Icon name={ok ? 'check' : 'x'} size={13} />
        {value}
      </span>
    </div>
  );
}
