import { heroFocus } from '../../styles/ui';

/**
 * Estado visual de una celda (DESIGN.md XII.3): monocromo, sin color semántico.
 * `focus` = inversión; `path` = borde de 1.5 px; `fixed` = tramado (fuera de la
 * estructura activa: zona ordenada del heapsort); `empty` = hueco de capacidad.
 */
export type CellState = 'normal' | 'focus' | 'path' | 'fixed' | 'empty';

export interface ArrayCell {
  /** Texto del valor; `null` = celda vacía. */
  value: string | null;
  state: CellState;
}

interface ArrayStripProps {
  cells: ArrayCell[];
  /** Etiquetas sobre cada celda (`top`, `front`, `rear`…), por índice. */
  markers?: Record<number, string[]>;
  showIndices: boolean;
  /** Celda resaltada desde fuera (nodo del árbol bajo el cursor). */
  hoverIndex?: number | null;
  onHover?: (index: number | null) => void;
  /** Clic sobre una celda con valor. */
  onPick?: (index: number) => void;
  /** Nombre accesible de la tira (`Arreglo del heap, 8 posiciones`). */
  label: string;
  /** Texto cuando no hay celdas. */
  emptyText: string;
  /** `lg`: celdas de 56 px, para cuando el arreglo es el lienzo entero (PILA/LAB). */
  size?: 'md' | 'lg';
}

const CELL =
  'relative flex items-center justify-center rounded-[3px] font-mono font-bold tabular-nums ' +
  'transition-[background-color,color,box-shadow] duration-150 ease-in-out motion-reduce:transition-none';
const CELL_SIZE = {
  md: 'w-[42px] h-[40px] text-[13px] max-[620px]:w-[36px]',
  lg: 'w-[56px] h-[52px] text-[15px] max-[620px]:w-[42px] max-[620px]:h-[44px] max-[620px]:text-[13px]',
};

const STATE: Record<CellState, string> = {
  normal: 'bg-[var(--hero-inset)] text-hero-text shadow-[inset_0_0_0_1px_var(--hero-line)]',
  focus: 'bg-hero-text text-hero-ink',
  path: 'bg-[var(--hero-inset)] text-hero-text shadow-[inset_0_0_0_1.5px_var(--hero-text)]',
  fixed:
    'text-hero-muted shadow-[inset_0_0_0_1px_var(--hero-line)] bg-[repeating-linear-gradient(135deg,var(--hero-line)_0_2px,transparent_2px_6px)]',
  empty: 'bg-transparent text-hero-faint border border-dashed border-hero-line',
};

/** Tira de celdas de un arreglo con índices y marcadores, compartida por HEAP/LAB y PILA/LAB. */
export function ArrayStrip({
  cells,
  markers = {},
  showIndices,
  hoverIndex = null,
  onHover,
  onPick,
  label,
  emptyText,
  size = 'md',
}: ArrayStripProps) {
  const hasMarkers = Object.values(markers).some((m) => m.length > 0);
  return (
    <div className={`pt-[12px] pb-[4px] overflow-x-auto ${size === 'lg' ? 'px-[24px]' : 'px-[16px]'}`} onPointerLeave={() => onHover?.(null)}>
      {cells.length === 0 ? (
        <p className="m-0 h-[40px] flex items-center font-mono text-[11px] tracking-[0.12em] uppercase text-hero-faint">
          {emptyText}
        </p>
      ) : (
        <ol className={`m-0 p-0 list-none flex items-end w-max ${size === 'lg' ? 'gap-[6px] mx-auto' : 'gap-[4px]'}`} aria-label={label}>
          {cells.map((cell, i) => {
            const marks = markers[i] ?? [];
            const hovered = hoverIndex === i && cell.state !== 'focus';
            const content = cell.value ?? '·';
            const body = (
              <span
                className={`${CELL} ${CELL_SIZE[size]} ${STATE[cell.state]} ${
                  hovered ? 'shadow-[inset_0_0_0_1.5px_var(--hero-text)]' : ''
                }`}
              >
                {content}
              </span>
            );
            return (
              <li key={i} className="flex flex-col items-center gap-[4px]">
                {hasMarkers && (
                  <span className="flex flex-col items-center min-h-[14px] font-mono text-[10px] leading-[14px] text-hero-text">
                    {marks.map((m) => (
                      <span key={m}>{m}</span>
                    ))}
                  </span>
                )}
                {onPick && cell.value !== null ? (
                  <button
                    type="button"
                    className={`p-0 border-0 bg-transparent cursor-pointer rounded-[3px] ${heroFocus}`}
                    onClick={() => onPick(i)}
                    onPointerEnter={() => onHover?.(i)}
                    onFocus={() => onHover?.(i)}
                    onBlur={() => onHover?.(null)}
                    aria-label={`[${i}] ${content}`}
                  >
                    {body}
                  </button>
                ) : (
                  <span onPointerEnter={() => onHover?.(i)}>{body}</span>
                )}
                {showIndices && (
                  <span className="font-mono text-[10px] leading-none tabular-nums text-hero-faint">[{i}]</span>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
