import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { Icon, type IconName } from '../ui/Icon';
import { heroSegment, heroSegmentActive, heroSegmentItem, heroSegmentNormal } from '../../styles/ui';

export interface OpOption<Op extends string> {
  id: Op;
  label: string;
  icon?: IconName;
  disabled?: boolean;
  /** Descripción; en una opción deshabilitada, causa y arreglo. */
  title?: string;
}

interface OpSegmentProps<Op extends string> {
  options: ReadonlyArray<OpOption<Op>>;
  value: Op;
  onChange: (op: Op) => void;
  label: string;
  /** `sm`: sub-selector (dónde insertar, por qué eliminar). */
  size?: 'md' | 'sm';
}

const SMALL = 'h-[28px] px-[11px] text-[12px] max-[620px]:h-[36px]';

/**
 * Selector de operación (DESIGN.md Parte VI, «operación primero»): grupo de radio con
 * tabulación itinerante; ←/→ mueven la selección entre las opciones habilitadas.
 */
export function OpSegment<Op extends string>({ options, value, onChange, label, size = 'md' }: OpSegmentProps<Op>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const enabled = options.filter((option) => !option.disabled);
  /* Si la opción activa está deshabilitada, el foco entra por la primera habilitada. */
  const tabStop = options.some((option) => option.id === value && !option.disabled) ? value : enabled[0]?.id;

  const move = (event: KeyboardEvent, from: number) => {
    const n = options.length;
    const start = { ArrowRight: from, ArrowDown: from, ArrowLeft: from, ArrowUp: from, Home: -1, End: n }[event.key];
    if (start === undefined) return;
    event.preventDefault();
    const step = event.key === 'ArrowLeft' || event.key === 'ArrowUp' || event.key === 'End' ? -1 : 1;
    let i = start;
    for (let tries = 0; tries < n; tries += 1) {
      i = (i + step + n) % n;
      if (!options[i].disabled) {
        onChange(options[i].id);
        refs.current[i]?.focus();
        return;
      }
    }
  };

  return (
    <div className={`${heroSegment} max-[620px]:grow ${size === 'sm' ? 'p-[3px]' : ''}`} role="radiogroup" aria-label={label}>
      {options.map((option, index) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            ref={(element) => {
              refs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={option.id === tabStop ? 0 : -1}
            className={`${heroSegmentItem} max-[620px]:grow max-[620px]:px-[10px] ${size === 'sm' ? SMALL : ''} ${active ? heroSegmentActive : heroSegmentNormal}`}
            onClick={() => onChange(option.id)}
            onKeyDown={(event) => move(event, index)}
            disabled={option.disabled}
            title={option.title}
          >
            {option.icon && (
              <span className="contents max-[620px]:hidden">
                <Icon name={option.icon} size={size === 'sm' ? 13 : 15} />
              </span>
            )}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
