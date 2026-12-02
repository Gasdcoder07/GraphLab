import type { FormEvent, Ref } from 'react';
import type { TreeOp } from '../../state/treeReducer';
import type { TreeVariant } from '../../lib/trees/types';
import { Icon } from '../ui/Icon';
import { heroFocus, heroPill, heroPillGhost, heroPillNormal, heroMeta } from '../../styles/ui';
import { formatMsg, type Msg } from '../../lib/msg';
import { useT } from '../../prefs/PrefsProvider';

interface OperationBarProps {
  variant: TreeVariant;
  /** Texto del campo: vive en TreeLab para que el clic sobre un nodo pueda cargarlo. */
  text: string;
  onTextChange: (text: string) => void;
  inputRef?: Ref<HTMLInputElement>;
  notice: Msg | null;
  canUndo: boolean;
  isEmpty: boolean;
  onRun: (op: TreeOp, text: string) => void;
  onUndo: () => void;
  onClear: () => void;
  onOpenRepresentations: () => void;
}

const FIELD =
  `flex-1 min-w-[140px] h-[36px] px-[14px] rounded-full bg-[var(--hero-inset)] text-hero-text font-mono text-[13px] border-0 outline-none placeholder:text-hero-faint ${heroFocus} ` +
  'focus-visible:outline-offset-0 max-[620px]:h-[44px]';

/** Operaciones sobre el árbol: campo de clave o palabra + acciones (DESIGN.md Parte VII). */
export function OperationBar({
  variant,
  text,
  onTextChange,
  inputRef,
  notice,
  canUndo,
  isEmpty,
  onRun,
  onUndo,
  onClear,
  onOpenRepresentations,
}: OperationBarProps) {
  const t = useT();
  const to = t.tree.opBar;
  const isHeap = variant === 'heap';
  const isTrie = variant === 'trie';

  const submit = (op: TreeOp) => (event?: FormEvent) => {
    event?.preventDefault();
    onRun(op, text);
  };

  return (
    <div className="flex flex-col gap-[10px]">
      <form className="flex flex-wrap items-center gap-2" onSubmit={submit('insert')} role="search" aria-label={to.label}>
        <input
          ref={inputRef}
          className={FIELD}
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
          placeholder={isTrie ? to.wordPlaceholder : to.keyPlaceholder}
          aria-label={isTrie ? to.word : to.key}
          autoComplete="off"
          spellCheck={false}
        />
        <button type="submit" className={`${heroPill} ${heroPillNormal}`}>
          <Icon name="edge" size={15} />
          {t.tree.ops.insert}
        </button>
        {!isHeap && (
          <button type="button" className={`${heroPill} ${heroPillNormal}`} onClick={submit('search')}>
            <Icon name="search" size={15} />
            {t.tree.ops.search}
          </button>
        )}
        {!isHeap && (
          <button type="button" className={`${heroPill} ${heroPillNormal}`} onClick={submit('remove')}>
            <Icon name="trash" size={15} />
            {t.tree.ops.remove}
          </button>
        )}
        {isHeap && (
          <button
            type="button"
            className={`${heroPill} ${heroPillNormal}`}
            onClick={() => onRun('remove', '0')}
            title={isEmpty ? to.extractEmpty : to.extractTitle}
            disabled={isEmpty}
          >
            <Icon name="step-forward" size={15} />
            {to.extract}
          </button>
        )}
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={`${heroPill} ${heroPillGhost}`}
            onClick={onUndo}
            disabled={!canUndo}
            title={canUndo ? to.undoTitle : to.undoDisabled}
          >
            <Icon name="undo" size={15} />
            {to.undo}
          </button>
          <button type="button" className={`${heroPill} ${heroPillGhost}`} onClick={onOpenRepresentations}>
            <Icon name="list" size={15} />
            {to.representations}
          </button>
        </div>
        <button
          type="button"
          className={`${heroPill} ${heroPillGhost}`}
          onClick={onClear}
          disabled={isEmpty}
          title={isEmpty ? to.clearDisabled : to.clearTitle}
        >
          <Icon name="clear" size={15} />
          {to.clear}
        </button>
      </div>

      <p
        className={`${heroMeta} min-h-[16px] m-0 normal-case tracking-[0.02em] ${notice ? 'text-hero-text' : 'text-hero-faint'}`}
        role="alert"
      >
        {notice ? formatMsg(t.lib, notice) : isTrie ? to.hintWord : to.hintKey}
      </p>
    </div>
  );
}
