import { Icon } from '../ui/Icon';
import { heroFocus, heroMeta, heroPill, heroPillGhost } from '../../styles/ui';
import { formatMsg, type Msg } from '../../lib/msg';
import { useT } from '../../prefs/PrefsProvider';

/** Basta con el mensaje: lo comparten las trazas de ÁRBOL/LAB y LISTA/LAB. */
interface StepControlsProps {
  steps: readonly { message: Msg }[] | null;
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
  const t = useT();
  const ts = t.steps;
  const hint = !steps ? ts.hint : '';

  return (
    <div className="flex flex-col gap-[10px]">
      <div className="flex flex-wrap items-center gap-[10px]">
        <div className="flex items-center gap-[4px]" role="group" aria-label={ts.group}>
          <button type="button" className={`${BUTTON} ${heroFocus}`} onClick={onFirst} disabled={!steps || atStart} aria-label={ts.first} title={ts.first}>
            <Icon name="step-back" size={15} />
          </button>
          <button type="button" className={`${BUTTON} ${heroFocus}`} onClick={onPrev} disabled={!steps || atStart} aria-label={ts.prev} title={ts.prevTitle}>
            <Icon name="arrow" size={15} style={{ transform: 'rotate(180deg)' }} />
          </button>
          <button type="button" className={`${BUTTON} ${heroFocus}`} onClick={onToggle} disabled={!steps || atEnd && !playing} aria-label={playing ? ts.pause : ts.play} aria-pressed={playing} title={playing ? ts.pauseTitle : ts.playTitle}>
            <Icon name={playing ? 'pause' : 'play'} size={15} />
          </button>
          <button type="button" className={`${BUTTON} ${heroFocus}`} onClick={onNext} disabled={!steps || atEnd} aria-label={ts.next} title={ts.nextTitle}>
            <Icon name="arrow" size={15} />
          </button>
          <button type="button" className={`${BUTTON} ${heroFocus}`} onClick={onLast} disabled={!steps || atEnd} aria-label={ts.last} title={ts.last}>
            <Icon name="step-forward" size={15} />
          </button>
        </div>
        <span className={heroMeta} aria-hidden={!steps}>
          {steps ? ts.counter(index + 1, total) : ts.none}
        </span>
      </div>
      <p
        className="min-h-[28px] m-0 inline-flex items-center self-start max-w-full px-[12px] py-[5px] rounded-full bg-[var(--hero-chip-bg)] font-mono text-[12px] text-hero-secondary"
        aria-live="polite"
      >
        {current ? formatMsg(t.lib, current.message) : hint}
      </p>
    </div>
  );
}
