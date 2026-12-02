import { useMemo, useRef } from 'react';
import type { LabId, LabModule } from '../../data/labs';
import { localizeLabs } from '../../data/labs';
import { HOME_SECTION_IDS, pad2 } from '../../data/homeContent';
import { useT } from '../../prefs/PrefsProvider';
import { heroBody, heroCard, heroFocus, heroHeadline, heroLabel, heroPill, heroPillActive } from '../../styles/ui';
import { HomeSectionHeader } from './HomePanels';
import { StatusPill } from '../ui/StatusPill';

interface LabSelectorProps {
  selectedLabId: LabId;
  onSelect: (id: LabId) => void;
}

const DETAIL_ID = 'lab-detail';

const LAB_TAB =
  `grid grid-cols-[32px_minmax(0,1fr)_auto_16px] items-center gap-[14px] w-full px-[22px] py-[18px] rounded-[16px] border-0 text-left cursor-pointer ${heroFocus} ` +
  'transition-colors duration-150 ease-in-out ' +
  'max-[980px]:grid-cols-[32px_minmax(0,1fr)_auto] max-[620px]:grid-cols-[28px_minmax(0,1fr)] max-[620px]:px-[18px] max-[620px]:min-h-[44px]';

const LAB_TAB_NORMAL = 'bg-[var(--hero-block-bg)] hover:bg-[var(--hero-block-bg-hover)]';

/* Seleccionado: superficie más clara + índice y flecha en acento (orientación, no estado). */
const LAB_TAB_SELECTED = 'bg-[var(--hero-block-bg-active)]';

function LabStatus({ lab, className = '' }: { lab: LabModule; className?: string }) {
  const t = useT();
  return (
    <StatusPill active={lab.status === 'active'} className={className}>
      {t.status[lab.status]}
    </StatusPill>
  );
}

function LabTab({
  lab,
  selected,
  onSelect,
  onStep,
  buttonRef,
}: {
  lab: LabModule;
  selected: boolean;
  onSelect: (id: LabId) => void;
  onStep: (delta: number) => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <button
      ref={buttonRef}
      data-reveal
      type="button"
      aria-pressed={selected}
      aria-controls={DETAIL_ID}
      className={`${LAB_TAB} ${selected ? LAB_TAB_SELECTED : LAB_TAB_NORMAL}`}
      onClick={() => onSelect(lab.id)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          onStep(event.key === 'ArrowDown' ? 1 : -1);
        }
      }}
    >
      <span
        className={`font-mono text-[11px] font-medium tracking-[0.08em] tabular-nums ${
          selected ? 'text-hero-accent' : 'text-hero-faint'
        }`}
      >
        {lab.index}
      </span>
      <span className="flex flex-col gap-[3px] min-w-0">
        <span className="text-[16px] font-medium tracking-[-0.01em] text-hero-text">{lab.name}</span>
        <span className="overflow-hidden text-[13px] text-hero-tertiary text-ellipsis whitespace-nowrap max-[620px]:whitespace-normal">
          {lab.summary}
        </span>
      </span>
      <LabStatus lab={lab} className="max-[620px]:col-[2] max-[620px]:justify-self-start" />
      {/* Indica qué fila describe la ficha; no es una acción. */}
      <svg
        aria-hidden="true"
        className={`text-hero-accent transition-[opacity,transform] duration-150 ease-in-out max-[980px]:hidden ${
          selected ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-[4px]'
        }`}
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
      >
        <path
          d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

function LabDetail({ lab }: { lab: LabModule }) {
  const t = useT();
  const design = lab.status === 'design';

  return (
    <div
      id={DETAIL_ID}
      data-reveal
      aria-live="polite"
      className={`${heroCard} flex flex-col p-[clamp(22px,2.2vw,32px)]`}
    >
      {/* Re-montado por módulo: el contenido entra con un fundido corto al cambiar la selección. */}
      <div key={lab.id} className="flex flex-1 flex-col gap-[20px] animate-lab-swap">
      <div className="flex items-start justify-between gap-[12px]">
        <span className={heroLabel}>
          {t.home.selector.kicker} · {lab.index} · {lab.domain}
        </span>
        <LabStatus lab={lab} />
      </div>

      <div>
        <h3 className={`${heroHeadline} text-[clamp(34px,3.6vw,52px)]`}>{lab.name}</h3>
        <p className={`${heroBody} mt-[12px] max-w-[48ch]`}>{lab.detail}</p>
      </div>

      <div className="pt-[18px] border-t border-hero-line">
        <span className="block mb-[10px] font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-hero-faint">
          {t.home.selector.features}
        </span>
        <ul className="m-0 p-0 list-none flex flex-col gap-[8px]">
          {lab.features.map((feature, i) => (
            <li
              key={feature}
              className="grid grid-cols-[28px_minmax(0,1fr)] text-[14px] leading-[1.5] text-hero-secondary"
            >
              <span className="font-mono text-[11px] leading-[1.9] text-hero-faint tabular-nums">
                {String(i + 1).padStart(2, '0')}
              </span>
              {feature}
            </li>
          ))}
        </ul>
      </div>

      {lab.href ? (
        <a
          href={lab.href}
          className={`${heroPill} ${heroPillActive} mt-auto self-start no-underline`}
        >
          {t.home.selector.open}
          <span aria-hidden="true">→</span>
        </a>
      ) : (
        design && (
          <p className="mt-auto mb-0 font-mono text-[11px] leading-[1.6] text-hero-muted">
            {t.home.selector.designNote}
          </p>
        )
      )}
      </div>
    </div>
  );
}

export function LabSelector({ selectedLabId, onSelect }: LabSelectorProps) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const t = useT();
  const LABS = useMemo(() => localizeLabs(t), [t]);
  const id = HOME_SECTION_IDS.labs;
  const selectedIndex = LABS.findIndex((lab) => lab.id === selectedLabId);

  // ↑/↓ selecciona y mueve el foco (selección en roving, con bucle).
  const step = (delta: number) => {
    const next = (selectedIndex + delta + LABS.length) % LABS.length;
    onSelect(LABS[next].id);
    buttons.current[next]?.focus();
  };

  return (
    <section className="scroll-mt-32" id={id} aria-labelledby={`${id}-title`}>
      <HomeSectionHeader sectionKey="labs" meta={t.home.selector.modules(pad2(LABS.length))} />

      <div data-reveal-group className="grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-4 max-[980px]:grid-cols-1 max-[620px]:gap-3">
        <div className="flex flex-col gap-[8px]" role="group" aria-label={t.home.selector.group}>
          {LABS.map((lab, i) => (
            <LabTab
              key={lab.id}
              lab={lab}
              selected={lab.id === selectedLabId}
              onSelect={onSelect}
              onStep={step}
              buttonRef={(el) => {
                buttons.current[i] = el;
              }}
            />
          ))}
        </div>

        <LabDetail lab={LABS[Math.max(0, selectedIndex)]} />
      </div>
    </section>
  );
}
