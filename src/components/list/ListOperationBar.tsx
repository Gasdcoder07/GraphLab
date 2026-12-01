import type { FormEvent, Ref } from 'react';
import type { ListOp } from '../../state/listReducer';
import { MAX_NODES } from '../../lib/lists/types';
import { Icon } from '../ui/Icon';
import { heroFocus, heroMeta, heroPill, heroPillGhost, heroPillNormal } from '../../styles/ui';

interface ListOperationBarProps {
  /** Textos de los campos: viven en ListLab para que el clic sobre un nodo pueda cargarlos. */
  valueText: string;
  indexText: string;
  onValueChange: (text: string) => void;
  onIndexChange: (text: string) => void;
  valueRef?: Ref<HTMLInputElement>;
  size: number;
  notice: string | null;
  canUndo: boolean;
  onRun: (op: ListOp) => void;
  onUndo: () => void;
  onClear: () => void;
  onOpenRepresentations: () => void;
}

const FIELD =
  `h-[36px] px-[14px] rounded-full bg-[var(--hero-inset)] text-hero-text font-mono text-[13px] border-0 outline-none placeholder:text-hero-faint ${heroFocus} ` +
  'focus-visible:outline-offset-0 max-[620px]:h-[44px]';

const PILL = `${heroPill} ${heroPillNormal} px-[14px]`;
const GHOST = `${heroPill} ${heroPillGhost} px-[12px]`;

/** Operaciones sobre la lista: valor, posición y acciones con traza (DESIGN.md Parte VIII). */
export function ListOperationBar({
  valueText,
  indexText,
  onValueChange,
  onIndexChange,
  valueRef,
  size,
  notice,
  canUndo,
  onRun,
  onUndo,
  onClear,
  onOpenRepresentations,
}: ListOperationBarProps) {
  const empty = size === 0;
  const full = size >= MAX_NODES;
  const emptyTitle = 'La lista está vacía: inserta un valor antes de eliminar';
  const fullTitle = `La lista ya tiene ${MAX_NODES} nodos: elimina alguno antes de insertar`;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onRun('insertTail');
  };

  return (
    <div className="flex flex-col gap-[10px]">
      <form className="flex flex-wrap items-center gap-2" onSubmit={submit} aria-label="Operaciones">
        <input
          ref={valueRef}
          className={`${FIELD} flex-1 min-w-[120px]`}
          value={valueText}
          onChange={(event) => onValueChange(event.target.value)}
          placeholder="valor (−999…999)"
          aria-label="Valor"
          autoComplete="off"
          spellCheck={false}
        />
        <input
          className={`${FIELD} w-[118px]`}
          value={indexText}
          onChange={(event) => onIndexChange(event.target.value)}
          placeholder={`posición 0…${size}`}
          aria-label="Posición"
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
        />
        <button type="button" className={PILL} onClick={() => onRun('insertHead')} disabled={full} title={full ? fullTitle : 'Insertar el valor como nuevo head, O(1)'}>
          <Icon name="edge" size={15} />
          Al inicio
        </button>
        <button type="submit" className={PILL} disabled={full} title={full ? fullTitle : 'Insertar el valor tras tail, O(1) (Enter)'}>
          <Icon name="edge" size={15} />
          Al final
        </button>
        <button type="button" className={PILL} onClick={() => onRun('insertAt')} disabled={full} title={full ? fullTitle : 'Insertar el valor en la posición indicada, O(n)'}>
          <Icon name="edge" size={15} />
          En posición
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={PILL} onClick={() => onRun('search')} disabled={empty} title={empty ? 'La lista está vacía: inserta un valor antes de buscar' : 'Buscar el valor recorriendo desde head'}>
            <Icon name="search" size={15} />
            Buscar
          </button>
          <button type="button" className={PILL} onClick={() => onRun('removeValue')} disabled={empty} title={empty ? emptyTitle : 'Eliminar la primera aparición del valor'}>
            <Icon name="trash" size={15} />
            Eliminar valor
          </button>
          <button type="button" className={PILL} onClick={() => onRun('removeAt')} disabled={empty} title={empty ? emptyTitle : 'Eliminar el nodo de la posición indicada'}>
            <Icon name="trash" size={15} />
            Eliminar en i
          </button>
          <button
            type="button"
            className={PILL}
            onClick={() => onRun('reverse')}
            disabled={size < 2}
            title={size < 2 ? 'Con menos de dos nodos no hay nada que invertir: inserta más valores' : 'Invertir el sentido de todos los punteros, O(n)'}
          >
            <Icon name="refresh" size={15} />
            Invertir
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <button type="button" className={GHOST} onClick={onUndo} disabled={!canUndo} title={canUndo ? 'Volver a la lista anterior' : 'Aún no hay cambios que deshacer'}>
            <Icon name="undo" size={15} />
            Deshacer
          </button>
          <button type="button" className={GHOST} onClick={onOpenRepresentations}>
            <Icon name="list" size={15} />
            Representaciones
          </button>
          <button type="button" className={GHOST} onClick={onClear} disabled={empty} title={empty ? 'La lista ya está vacía' : 'Vaciar la variante actual'}>
            <Icon name="clear" size={15} />
            Limpiar
          </button>
        </div>
      </div>

      <p className={`${heroMeta} min-h-[16px] m-0 normal-case tracking-[0.02em] ${notice ? 'text-hero-text' : 'text-hero-faint'}`} role="alert">
        {notice ?? 'Escribe un valor (y una posición si la operación la usa) y elige una operación.'}
      </p>
    </div>
  );
}
