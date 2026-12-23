import { useState } from 'react';
import type { FormEvent, Ref } from 'react';
import type { ListOp } from '../../state/listReducer';
import { parseIndex, parseValue } from '../../lib/lists/keys';
import { MAX_NODES } from '../../lib/lists/types';
import type { IconName } from '../ui/Icon';
import { OpSegment, type OpOption } from '../ops/OpSegment';
import { OpPreview, RunButton } from '../ops/OpRun';
import { SessionActions } from '../ops/SessionActions';
import { heroField, opBar, opBarHead } from '../../styles/ui';
import { formatMsg, msg, type Msg } from '../../lib/msg';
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
  /** Operación preseleccionada al montar (lecciones, DESIGN.md XI.6); por defecto `Insertar · Al final`. */
  initialOp?: ListOp;
}

/** Familia de operación: lo que elige el selector principal. */
type Family = 'insert' | 'search' | 'remove' | 'reverse';
type Where = 'insertHead' | 'insertTail' | 'insertAt';
type By = 'removeValue' | 'removeAt';

function familyOf(op: ListOp): Family {
  if (op === 'insertHead' || op === 'insertTail' || op === 'insertAt') return 'insert';
  if (op === 'removeValue' || op === 'removeAt') return 'remove';
  return op;
}

const ICONS: Record<Family, IconName> = { insert: 'node', search: 'search', remove: 'trash', reverse: 'complement' };

/**
 * Operaciones sobre la lista, «operación primero» (DESIGN.md Parte VIII): familia, variante
 * (dónde insertar, cómo eliminar) y solo los campos que esa variante usa.
 */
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
  initialOp = 'insertTail',
}: ListOperationBarProps) {
  const t = useT();
  const to = t.list.opBar;
  const [family, setFamily] = useState<Family>(() => familyOf(initialOp));
  const [where, setWhere] = useState<Where>(() =>
    initialOp === 'insertHead' || initialOp === 'insertAt' ? initialOp : 'insertTail',
  );
  const [by, setBy] = useState<By>(() => (initialOp === 'removeAt' ? 'removeAt' : 'removeValue'));
  const op: ListOp = family === 'insert' ? where : family === 'remove' ? by : family;

  const empty = size === 0;
  const blocked: Record<Family, string | null> = {
    insert: size >= MAX_NODES ? to.full(MAX_NODES) : null,
    search: empty ? to.emptySearch : null,
    remove: empty ? to.empty : null,
    reverse: size < 2 ? to.reverseShort : null,
  };
  const familyTitles: Record<Family, string> = {
    insert: to.insertTitle,
    search: to.searchTitle,
    remove: to.removeTitle,
    reverse: to.reverseTitle,
  };
  const opTitles: Record<ListOp, string> = {
    insertHead: to.insertHeadTitle,
    insertTail: to.insertTailTitle,
    insertAt: to.insertAtTitle,
    search: to.searchTitle,
    removeValue: to.removeValueTitle,
    removeAt: to.removeAtTitle,
    reverse: to.reverseTitle,
  };
  const options: Array<OpOption<Family>> = (['insert', 'search', 'remove', 'reverse'] as const).map((id) => ({
    id,
    label: to[id],
    icon: ICONS[id],
    disabled: blocked[id] !== null,
    title: blocked[id] ?? familyTitles[id],
  }));

  const usesValue = op !== 'reverse' && op !== 'removeAt';
  const usesIndex = op === 'insertAt' || op === 'removeAt';
  const rawValue = valueText.trim();
  const rawIndex = indexText.trim();

  /* Vista previa: primero el error del primer campo que falle; si falta algo, la pista. */
  let preview: string | null = null;
  const value = usesValue && rawValue ? parseValue(rawValue) : null;
  const index = usesIndex && rawIndex ? parseIndex(rawIndex) : null;
  const maxIndex = op === 'insertAt' ? size : size - 1;
  if (value && !value.ok) preview = formatMsg(t.lib, value.error);
  else if (index && !index.ok) preview = formatMsg(t.lib, index.error);
  else if (index?.ok && index.value > maxIndex) {
    preview = formatMsg(t.lib, op === 'insertAt' ? msg('listInsertRange', maxIndex) : msg('listRemoveRange', maxIndex));
  } else if (op === 'reverse') preview = size >= 2 ? to.preview.reverse(size) : null;
  else if (op === 'removeAt') preview = index?.ok ? to.preview.removeAt(index.value) : null;
  else if (value?.ok) {
    if (op === 'insertAt') preview = index?.ok ? to.preview.insertAt(value.value, index.value) : null;
    else preview = to.preview[op](value.value);
  }

  const hint =
    op === 'insertAt' ? to.hint.insertAt : op === 'insertHead' || op === 'insertTail' ? to.hint.insert : op === 'reverse' ? to.reverseShort : to.hint[op];

  const arg = [usesValue ? rawValue : '', usesIndex && rawIndex ? `@${rawIndex}` : ''].filter(Boolean).join(' ');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (blocked[family] === null) onRun(op);
  };

  return (
    <div className={opBar}>
      <div className={opBarHead}>
        <OpSegment options={options} value={family} onChange={setFamily} label={to.opsLabel} />
        <SessionActions canUndo={canUndo} onUndo={onUndo} onClear={onClear} clearDisabled={empty} texts={to} />
      </div>

      <form className="flex flex-wrap items-center gap-2" onSubmit={submit} aria-label={to.label}>
        {family === 'insert' && (
          <OpSegment
            size="sm"
            label={to.whereLabel}
            value={where}
            onChange={setWhere}
            options={[
              { id: 'insertHead', label: to.atHead, title: to.insertHeadTitle },
              { id: 'insertTail', label: to.atTail, title: to.insertTailTitle },
              { id: 'insertAt', label: to.atIndex, title: to.insertAtTitle },
            ]}
          />
        )}
        {family === 'remove' && (
          <OpSegment
            size="sm"
            label={to.byLabel}
            value={by}
            onChange={setBy}
            options={[
              { id: 'removeValue', label: to.byValue, title: to.removeValueTitle },
              { id: 'removeAt', label: to.byIndex, title: to.removeAtTitle },
            ]}
          />
        )}
        {usesValue && (
          <input
            ref={valueRef}
            className={`${heroField} flex-1 min-w-[120px]`}
            value={valueText}
            onChange={(event) => onValueChange(event.target.value)}
            placeholder={to.valuePlaceholder}
            aria-label={to.value}
            autoComplete="off"
            spellCheck={false}
          />
        )}
        {usesIndex && (
          <input
            className={`${heroField} ${usesValue ? 'w-[118px]' : 'flex-1 min-w-[120px]'}`}
            value={indexText}
            onChange={(event) => onIndexChange(event.target.value)}
            placeholder={to.indexPlaceholder(Math.max(0, maxIndex))}
            aria-label={to.index}
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
          />
        )}
        <RunButton
          icon={ICONS[family]}
          label={to[family]}
          arg={arg}
          disabled={blocked[family] !== null}
          title={blocked[family] ?? `${opTitles[op]} · ${to.runTitle}`}
        />
      </form>

      <OpPreview notice={notice ? formatMsg(t.lib, notice) : null} preview={preview} hint={hint} />
    </div>
  );
}
