import type { FormEvent, Ref } from 'react';
import type { ListOp } from '../../state/listReducer';
import { MAX_NODES } from '../../lib/lists/types';
import { Icon } from '../ui/Icon';
import { heroFocus, heroMeta, heroPill, heroPillGhost, heroPillNormal } from '../../styles/ui';
import { formatMsg, type Msg } from '../../lib/msg';
import { useT } from '../../prefs/PrefsProvider';

interface ListOperationBarProps {
  /** Textos de los campos: viven en ListLab para que el clic sobre un nodo pueda cargarlos. */
  valueText: string;
  indexText: string;
  onValueChange: (text: string) => void;
  onIndexChange: (text: string) => void;
  valueRef?: Ref<HTMLInputElement>;
  size: number;
  notice: Msg | null;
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
  const t = useT();
  const to = t.list.opBar;
  const emptyTitle = to.empty;
  const fullTitle = to.full(MAX_NODES);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onRun('insertTail');
  };

  return (
    <div className="flex flex-col gap-[10px]">
      <form className="flex flex-wrap items-center gap-2" onSubmit={submit} aria-label={to.label}>
        <input
          ref={valueRef}
          className={`${FIELD} flex-1 min-w-[120px]`}
          value={valueText}
          onChange={(event) => onValueChange(event.target.value)}
          placeholder={to.valuePlaceholder}
          aria-label={to.value}
          autoComplete="off"
          spellCheck={false}
        />
        <input
          className={`${FIELD} w-[118px]`}
          value={indexText}
          onChange={(event) => onIndexChange(event.target.value)}
          placeholder={to.indexPlaceholder(size)}
          aria-label={to.index}
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
        />
        <button type="button" className={PILL} onClick={() => onRun('insertHead')} disabled={full} title={full ? fullTitle : to.insertHeadTitle}>
          <Icon name="edge" size={15} />
          {to.atHead}
        </button>
        <button type="submit" className={PILL} disabled={full} title={full ? fullTitle : to.insertTailTitle}>
          <Icon name="edge" size={15} />
          {to.atTail}
        </button>
        <button type="button" className={PILL} onClick={() => onRun('insertAt')} disabled={full} title={full ? fullTitle : to.insertAtTitle}>
          <Icon name="edge" size={15} />
          {to.atIndex}
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={PILL} onClick={() => onRun('search')} disabled={empty} title={empty ? to.emptySearch : to.searchTitle}>
            <Icon name="search" size={15} />
            {to.search}
          </button>
          <button type="button" className={PILL} onClick={() => onRun('removeValue')} disabled={empty} title={empty ? emptyTitle : to.removeValueTitle}>
            <Icon name="trash" size={15} />
            {to.removeValue}
          </button>
          <button type="button" className={PILL} onClick={() => onRun('removeAt')} disabled={empty} title={empty ? emptyTitle : to.removeAtTitle}>
            <Icon name="trash" size={15} />
            {to.removeAt}
          </button>
          <button
            type="button"
            className={PILL}
            onClick={() => onRun('reverse')}
            disabled={size < 2}
            title={size < 2 ? to.reverseShort : to.reverseTitle}
          >
            <Icon name="refresh" size={15} />
            {to.reverse}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <button type="button" className={GHOST} onClick={onUndo} disabled={!canUndo} title={canUndo ? to.undoTitle : to.undoDisabled}>
            <Icon name="undo" size={15} />
            {to.undo}
          </button>
          <button type="button" className={GHOST} onClick={onOpenRepresentations}>
            <Icon name="list" size={15} />
            {to.representations}
          </button>
          <button type="button" className={GHOST} onClick={onClear} disabled={empty} title={empty ? to.clearDisabled : to.clearTitle}>
            <Icon name="clear" size={15} />
            {to.clear}
          </button>
        </div>
      </div>

      <p className={`${heroMeta} min-h-[16px] m-0 normal-case tracking-[0.02em] ${notice ? 'text-hero-text' : 'text-hero-faint'}`} role="alert">
        {notice ? formatMsg(t.lib, notice) : to.hint}
      </p>
    </div>
  );
}
