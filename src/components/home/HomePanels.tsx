import { heroBody, heroCard, heroHeadline, heroLabel } from '../../styles/ui';
import { StatusPill } from '../ui/StatusPill';
import { HOME_SECTION_IDS, ROADMAP_GLYPHS, pad2, type HomeSectionKey } from '../../data/homeContent';
import { useT } from '../../prefs/PrefsProvider';

/**
 * Cabecera de sección de la home: etiqueta mono en acento + titular Anton
 * a la izquierda, entradilla y metadato alineados con la columna del aside.
 */
export function HomeSectionHeader({ sectionKey, meta }: { sectionKey: HomeSectionKey; meta: string }) {
  const t = useT();
  const section = { id: HOME_SECTION_IDS[sectionKey], ...t.home.sections[sectionKey] };
  return (
    <header
      data-reveal-group
      className="grid grid-cols-[minmax(0,1fr)_minmax(0,336px)] items-end gap-6 mb-[clamp(28px,4vh,44px)] max-[767px]:grid-cols-1 max-[767px]:gap-4">
      <div className="min-w-0">
        <span data-reveal className={heroLabel}>
          {section.kicker}
        </span>
        <h2
          data-reveal="title"
          className={`${heroHeadline} mt-[12px] text-[clamp(34px,4.4vw,64px)]`}
          id={`${section.id}-title`}
        >
          {section.title}
        </h2>
      </div>
      <div className="min-w-0">
        <p data-reveal className={`${heroBody} text-[13px] text-hero-tertiary`}>
          {section.lede}
        </p>
        <span data-reveal="fade" className="block mt-[10px] font-mono text-[11px] tracking-[0.08em] uppercase tabular-nums text-hero-faint">
          {meta}
        </span>
      </div>
    </header>
  );
}

const SECTION = 'scroll-mt-32';

export function MethodPanel() {
  const t = useT();
  const id = HOME_SECTION_IDS.method;
  const steps = t.home.method.items;

  return (
    <section className={SECTION} id={id} aria-labelledby={`${id}-title`}>
      <HomeSectionHeader sectionKey="method" meta={t.home.method.steps(pad2(steps.length))} />

      <ol data-reveal-group className="m-0 p-0 list-none grid grid-cols-3 gap-6 max-[980px]:grid-cols-1 max-[980px]:gap-8">
        {steps.map((step, i) => (
          <li key={i} data-reveal className="min-w-0">
            {/* Eco de la barra de fase del hero: pista tenue con tramo en acento. */}
            <div className="relative h-[2px] mb-[20px]" aria-hidden="true">
              <span data-reveal="line" className="absolute inset-0 bg-hero-line" />
              <span data-reveal="line" className="absolute inset-y-0 left-0 w-[40px] bg-hero-accent" />
            </div>
            <span className="block font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-hero-faint tabular-nums">
              {t.home.method.step(pad2(i + 1))}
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
  const t = useT();
  const id = HOME_SECTION_IDS.roadmap;
  const items = t.home.roadmap.items;
  const status = t.status.design;

  return (
    <section className={SECTION} id={id} aria-labelledby={`${id}-title`}>
      <HomeSectionHeader sectionKey="roadmap" meta={`${pad2(items.length)} ${status.toLowerCase()}`} />

      <ul data-reveal-group className="m-0 p-0 list-none grid grid-cols-4 gap-4 max-[1199px]:grid-cols-2 max-[620px]:grid-cols-1 max-[620px]:gap-3">
        {items.map((item, i) => (
          <li key={i} data-reveal className={`${heroCard} flex flex-col p-[20px_22px] min-h-[200px]`}>
            <div className="flex items-start justify-between gap-3">
              <span
                className="font-mono text-[28px] leading-none text-hero-muted"
                aria-hidden="true"
              >
                {ROADMAP_GLYPHS[i]}
              </span>
              <StatusPill active={false}>{status}</StatusPill>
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

      <p data-reveal-group="fade" className="m-0 mt-[18px] max-w-[72ch] font-mono text-[11px] leading-[1.6] text-hero-faint">
        {t.home.roadmap.note}
      </p>
    </section>
  );
}
