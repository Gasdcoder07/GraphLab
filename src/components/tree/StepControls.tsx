import { Icon } from '../ui/Icon';
import { heroFocus, heroMeta, heroPill, heroPillGhost } from '../../styles/ui';

/** Basta con el mensaje: lo comparten las trazas de ÁRBOL/LAB y LISTA/LAB. */
interface StepControlsProps {
  steps: readonly { message: string }[] | null;
  index: number;
  playing: boolean;
  onFirst: () => void;
  onPrev: () => void;
  onToggle: () => void;
  onNext: () => void;
  onLast: () => void;
}

const BUTTON = `${heroPill} ${heroPillGhost} h-[36px] w-[36px] px-0`;

/** Controles de la traza: |◀ ◀ ▶/❚❚ ▶ ▶|, contador y mensaje del paso (DESIGN.md Parte VII). */
export function StepControls({ steps, index, playing, onFirst, onPrev, onToggle, onNext, onLast }: StepControlsProps) {
  const total = steps?.length ?? 0;
  const current = steps && steps[index] ? steps[index] : null;
  const atStart = index <= 0;
  const atEnd = total === 0 || index >= total - 1;
  const hint = !steps ? 'Ejecuta una operación para recorrer su traza paso a paso.' : '';

  return (
    <div className="flex flex-col gap-[10px]">
      <div className="flex flex-wrap items-center gap-[10px]">
        <div className="flex items-center gap-[4px]" role="group" aria-label="Controles de paso">
          <button type="button" className={`${BUTTON} ${heroFocus}`} onClick={onFirst} disabled={!steps || atStart} aria-label="Primer paso" title="Primer paso">
            <Icon name="step-back" size={15} />
          </button>
          <button type="button" className={`${BUTTON} ${heroFocus}`} onClick={onPrev} disabled={!steps || atStart} aria-label="Paso anterior" title="Paso anterior (←)">
            <Icon name="arrow" size={15} style={{ transform: 'rotate(180deg)' }} />
          </button>
          <button type="button" className={`${BUTTON} ${heroFocus}`} onClick={onToggle} disabled={!steps || atEnd && !playing} aria-label={playing ? 'Pausar' : 'Reproducir'} aria-pressed={playing} title={playing ? 'Pausar (Espacio)' : 'Reproducir (Espacio)'}>
            <Icon name={playing ? 'pause' : 'play'} size={15} />
          </button>
          <button type="button" className={`${BUTTON} ${heroFocus}`} onClick={onNext} disabled={!steps || atEnd} aria-label="Paso siguiente" title="Paso siguiente (→)">
            <Icon name="arrow" size={15} />
          </button>
          <button type="button" className={`${BUTTON} ${heroFocus}`} onClick={onLast} disabled={!steps || atEnd} aria-label="Último paso" title="Último paso">
            <Icon name="step-forward" size={15} />
          </button>
        </div>
        <span className={heroMeta} aria-hidden={!steps}>
          {steps ? `paso ${index + 1}/${total}` : 'sin traza'}
        </span>
      </div>
      <p
        className="min-h-[28px] m-0 inline-flex items-center self-start max-w-full px-[12px] py-[5px] rounded-full bg-[var(--hero-chip-bg)] font-mono text-[12px] text-hero-secondary"
        aria-live="polite"
      >
        {current ? current.message : hint}
      </p>
    </div>
  );
}
