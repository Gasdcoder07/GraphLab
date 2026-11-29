import type { ReactNode } from 'react';
import { heroBody, heroCard, heroHeadline, heroLabel } from '../../styles/ui';
import {
  HOME_SECTIONS,
  METHOD_STEPS,
  ROADMAP_ITEMS,
  ROADMAP_NOTE,
  ROADMAP_STATUS,
  type HomeSectionHead,
} from '../../data/homeContent';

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
          ? 'bg-hero-text text-[#050505]'
          : 'bg-[var(--hero-cta-bg)] text-hero-muted'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`w-[5px] h-[5px] rounded-full ${active ? 'bg-[#050505]' : 'border border-current'}`}
      />
      {children}
    </span>
  );
}

/**
 * Cabecera de sección de la home: etiqueta mono en acento + titular Anton
 * a la izquierda, entradilla y metadato alineados con la columna del aside.
 */
export function HomeSectionHeader({ section, meta }: { section: HomeSectionHead; meta: string }) {
  return (
    <header className="grid grid-cols-[minmax(0,1fr)_minmax(0,336px)] items-end gap-6 mb-[clamp(28px,4vh,44px)] max-[767px]:grid-cols-1 max-[767px]:gap-4">
      <div className="min-w-0">
        <span className={heroLabel}>{section.kicker}</span>
        <h2
          className={`${heroHeadline} mt-[12px] text-[clamp(34px,4.4vw,64px)]`}
          id={`${section.id}-title`}
        >
          {section.title}
        </h2>
      </div>
      <div className="min-w-0">
        <p className={`${heroBody} text-[13px] text-hero-tertiary`}>{section.lede}</p>
        <span className="block mt-[10px] font-mono text-[11px] tracking-[0.08em] uppercase tabular-nums text-hero-faint">
          {meta}
        </span>
      </div>
    </header>
  );
}

const SECTION = 'scroll-mt-32';

export function MethodPanel() {
  const section = HOME_SECTIONS.method;

  return (
    <section className={SECTION} id={section.id} aria-labelledby={`${section.id}-title`}>
      <HomeSectionHeader
        section={section}
        meta={`${String(METHOD_STEPS.length).padStart(2, '0')} pasos`}
      />

      <ol className="m-0 p-0 list-none grid grid-cols-3 gap-6 max-[980px]:grid-cols-1 max-[980px]:gap-8">
        {METHOD_STEPS.map((step) => (
          <li key={step.index} className="min-w-0">
            {/* Eco de la barra de fase del hero: pista tenue con tramo en acento. */}
            <div className="relative h-[2px] mb-[20px] bg-hero-line" aria-hidden="true">
              <span className="absolute inset-y-0 left-0 w-[40px] bg-hero-accent" />
            </div>
            <span className="block font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-hero-faint tabular-nums">
              Paso {step.index}
            </span>
            <h3 className={`${heroHeadline} mt-[10px] text-[clamp(26px,2.4vw,34px)]`}>
              {step.title}
            </h3>
            <p className={`${heroBody} mt-[10px] max-w-[40ch]`}>{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function RoadmapPanel() {
  const section = HOME_SECTIONS.roadmap;

  return (
    <section className={SECTION} id={section.id} aria-labelledby={`${section.id}-title`}>
      <HomeSectionHeader
        section={section}
        meta={`${String(ROADMAP_ITEMS.length).padStart(2, '0')} ${ROADMAP_STATUS.toLowerCase()}`}
      />

      <ul className="m-0 p-0 list-none grid grid-cols-4 gap-4 max-[1199px]:grid-cols-2 max-[620px]:grid-cols-1 max-[620px]:gap-3">
        {ROADMAP_ITEMS.map((item) => (
          <li key={item.name} className={`${heroCard} flex flex-col p-[20px_22px] min-h-[200px]`}>
            <div className="flex items-start justify-between gap-3">
              <span
                className="font-mono text-[28px] leading-none text-hero-muted"
                aria-hidden="true"
              >
                {item.glyph}
              </span>
              <StatusPill active={false}>{ROADMAP_STATUS}</StatusPill>
            </div>
            <h3 className="m-0 mt-auto pt-[28px] text-[16px] font-medium tracking-[-0.01em] text-hero-text">
              {item.name}
            </h3>
            <p className="m-0 mt-[6px] text-[13px] leading-[1.6] text-hero-tertiary [text-wrap:pretty]">
              {item.description}
            </p>
          </li>
        ))}
      </ul>

      <p className="m-0 mt-[18px] max-w-[72ch] font-mono text-[11px] leading-[1.6] text-hero-faint">
        {ROADMAP_NOTE}
      </p>
    </section>
  );
}
