import type { ReactNode } from 'react';

/** Píldora de estado: `ACTIVO` invertido, `EN DISEÑO` atenuado (forma + texto, sin color). */
export function StatusPill({
  active,
  children,
  className = '',
}: {
  active: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-[6px] h-[24px] px-[10px] rounded-full font-mono text-[10px] font-medium tracking-[0.12em] uppercase whitespace-nowrap ${
        active
          ? 'bg-hero-text text-hero-ink'
          : 'bg-[var(--hero-cta-bg)] text-hero-muted'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`w-[5px] h-[5px] rounded-full ${active ? 'bg-hero-ink' : 'border border-current'}`}
      />
      {children}
    </span>
  );
}
