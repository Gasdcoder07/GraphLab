import type { ReactNode } from 'react';
import { ArrayStrip, type ArrayCell } from '../array/ArrayStrip';
import { Icon } from '../ui/Icon';
import { heroCard } from '../../styles/ui';

interface ArrayStageProps {
  cells: ArrayCell[];
  markers: Record<number, string[]>;
  showIndices: boolean;
  /** Nombre accesible del lienzo (mensaje del paso o resumen). */
  label: string;
  arrayLabel: string;
  emptyText: string;
  hint: string;
  /** Pie bajo la tira (la vuelta de la cola circular). */
  footnote?: ReactNode;
  legend: ReactNode;
  onPick: (index: number) => void;
}

const CHIP =
  'inline-flex items-center gap-[6px] max-w-full min-h-[28px] px-[12px] py-[5px] rounded-full font-mono text-[11px] leading-[1.35] bg-[var(--hero-chip-bg)] text-hero-secondary';

/**
 * Lienzo de las variantes sobre arreglo de PILA/LAB (DESIGN.md XIII.2): el
 * arreglo es el dibujo entero, en DOM, con la tira compartida en tamaño grande.
 */
export function ArrayStage({ cells, markers, showIndices, label, arrayLabel, emptyText, hint, footnote, legend, onPick }: ArrayStageProps) {
  return (
    <section
      className={`${heroCard} flex flex-col min-h-[300px] max-[980px]:min-h-0 min-[1281px]:min-h-[260px] min-[1281px]:flex-1 overflow-hidden`}
      aria-label={label}
    >
      <div className="relative flex-1 min-h-0 flex flex-col m-[8px] mb-0 rounded-[12px] bg-hero-ink">
        <div className="px-[12px] pt-[12px]">
          <span className={CHIP}>
            <span className="flex-none text-hero-muted">
              <Icon name="info" size={13} />
            </span>
            {hint}
          </span>
        </div>
        <div className="flex-1 flex flex-col justify-center py-[24px]">
          <ArrayStrip
            cells={cells}
            markers={markers}
            showIndices={showIndices}
            onPick={onPick}
            label={arrayLabel}
            emptyText={emptyText}
            size="lg"
          />
          {footnote && (
            <p className="m-0 mt-[10px] px-[24px] text-center font-mono text-[11px] text-hero-faint">{footnote}</p>
          )}
        </div>
        <p className="sr-only" aria-live="polite">
          {label}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-[16px] gap-y-2 px-[20px] py-[12px] font-mono text-[11px] text-hero-faint max-[620px]:px-[16px]">
        {legend}
      </div>
    </section>
  );
}
