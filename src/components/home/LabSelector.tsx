import type { LabId } from '../../data/labs';
import { LABS, STATUS_LABEL } from '../../data/labs';
import type { LabModule } from '../../data/labs';
import { Icon } from '../ui/Icon';
import { panelBody, panelHead, panelKicker, panelMeta, panelTitle } from '../../styles/ui';
import { HOME_PANEL } from '../../styles/ui';

interface LabSelectorProps {
  selectedLabId: LabId;
  onSelect: (id: LabId) => void;
  onOpenGraph: () => void;
}

const LAB_TAB =
  'grid grid-cols-[26px_minmax(0,1fr)_auto_16px] items-center gap-[10px] w-full p-[10px] border text-left cursor-pointer ' +
  'transition-[background-color,border-color,color,transform] duration-[0.14s] ease-in-out active:translate-x-px active:translate-y-px ' +
  'max-[980px]:grid-cols-[24px_minmax(0,1fr)_auto] max-[620px]:grid-cols-[22px_minmax(0,1fr)] max-[620px]:min-h-[40px]';

const LAB_TAB_NORMAL = 'border-line bg-[#090909] text-text hover:border-[#555] hover:bg-[#141414]';

const LAB_TAB_SELECTED =
  'border-line-strong border-l-2 border-l-white bg-bg-elevated text-text shadow-none hover:bg-bg-panel hover:border-line-strong hover:border-l-white';

function LabTab({
  lab,
  selected,
  onSelect,
  onOpenGraph,
}: {
  lab: LabModule;
  selected: boolean;
  onSelect: (id: LabId) => void;
  onOpenGraph: () => void;
}) {
  const buttonId = `lab-tab-${lab.id}-button`;

  return (
    <button
      type="button"
      id={buttonId}
      aria-pressed={selected}
      className={`${LAB_TAB} ${selected ? LAB_TAB_SELECTED : LAB_TAB_NORMAL}`}
      onClick={() => {
        onSelect(lab.id);
        if (lab.status === 'active') {
          onOpenGraph();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          const currentIndex = LABS.findIndex((item) => item.id === lab.id);
          const next = (currentIndex + 1) % LABS.length;
          const nextLab = LABS[next];
          const nextButton = document.getElementById(
            `lab-tab-${nextLab.id}-button`,
          ) as HTMLButtonElement | null;
          nextButton?.focus();
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault();
          const currentIndex = LABS.findIndex((item) => item.id === lab.id);
          const next = (currentIndex - 1 + LABS.length) % LABS.length;
          const nextLab = LABS[next];
          const nextButton = document.getElementById(
            `lab-tab-${nextLab.id}-button`,
          ) as HTMLButtonElement | null;
          nextButton?.focus();
        }
      }}
    >
      <span className={`text-text-faint font-mono text-[10px] ${selected ? 'text-text-dim' : ''}`}>
        {lab.index}
      </span>
      <span className="flex flex-col gap-[2px] min-w-0">
        <span className="text-[12px] font-semibold tracking-[-0.01em]">
          {lab.name}
        </span>
        <span className="overflow-hidden text-[10px] text-text-dim text-ellipsis whitespace-nowrap">
          {lab.summary}
        </span>
      </span>
      <span
        className={`inline-flex items-center px-[5px] py-[2px] border border-current font-mono text-[9px] tracking-[0.06em] whitespace-nowrap ${
          selected ? 'opacity-100' : 'opacity-70'
        } max-[620px]:col-[2] max-[620px]:justify-self-start`}
      >
        {STATUS_LABEL[lab.status]}
      </span>
      <Icon name="arrow" size={14} />
    </button>
  );
}

export function LabSelector({
  selectedLabId,
  onSelect,
  onOpenGraph,
}: LabSelectorProps) {
  return (
    <section
      className={`${HOME_PANEL} col-[1/-1] mt-0 max-[1280px]:col-span-12 max-[620px]:col-span-12`}
      id="laboratorios"
    >
      <div className={panelHead}>
        <div>
          <span className={panelKicker}>02 / LABORATORIOS</span>
          <h2 className={panelTitle}>Selector de laboratorio</h2>
        </div>
        <span className={panelMeta}>{LABS.length}</span>
      </div>

      <div className={`${panelBody} flex flex-col`}>
        <div
          className="flex flex-col gap-[6px]"
          role="group"
          aria-label="Laboratorios del proyecto"
        >
          {LABS.map((lab) => (
            <LabTab
              key={lab.id}
              lab={lab}
              selected={lab.id === selectedLabId}
              onSelect={onSelect}
              onOpenGraph={onOpenGraph}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
