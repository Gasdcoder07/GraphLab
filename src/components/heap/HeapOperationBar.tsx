import { useState } from 'react';
import type { FormEvent, Ref } from 'react';
import { parseHeapKey, parseValueList } from '../../lib/heaps/keys';
import { MAX_HEAP, type HeapVariant } from '../../lib/heaps/types';
import type { HeapOp } from '../../state/heapReducer';
import type { IconName } from '../ui/Icon';
import { OpSegment, type OpOption } from '../ops/OpSegment';
import { OpPreview, RunButton } from '../ops/OpRun';
import { SessionActions } from '../ops/SessionActions';
import { heroField, opBar, opBarHead } from '../../styles/ui';
import { formatMsg, type Msg } from '../../lib/msg';
import { useT } from '../../prefs/PrefsProvider';

interface HeapOperationBarProps {
  variant: HeapVariant;
  /** Texto del campo: vive en HeapLab para que el clic sobre un nodo pueda cargarlo. */
  text: string;
  onTextChange: (text: string) => void;
  inputRef?: Ref<HTMLInputElement>;
  /** Claves del arreglo y del heap (fuera de la zona ordenada). */
  size: number;
  heapSize: number;
  root: number | null;
  notice: Msg | null;
  canUndo: boolean;
  onRun: (op: HeapOp, text: string) => void;
  onUndo: () => void;
  onClear: () => void;
  /** Operación preseleccionada al montar (lecciones, DESIGN.md XI.6). */
  initialOp?: HeapOp;
}

const OPS: HeapOp[] = ['insert', 'extract', 'build', 'sort'];
const ICONS: Record<HeapOp, IconName> = { insert: 'node', extract: 'step-forward', build: 'tree', sort: 'list' };

/** Operaciones de HEAP/LAB, «operación primero» (DESIGN.md VI.10 y XII.1). */
export function HeapOperationBar({
  variant,
  text,
  onTextChange,
  inputRef,
  size,
  heapSize,
  root,
  notice,
  canUndo,
  onRun,
  onUndo,
  onClear,
  initialOp = 'insert',
}: HeapOperationBarProps) {
  const t = useT();
  const to = t.heap.opBar;
  const [op, setOp] = useState<HeapOp>(initialOp);
  const sorted = heapSize < size;

  const blocked: Record<HeapOp, string | null> = {
    insert: sorted ? to.sorted : size >= MAX_HEAP ? to.full(MAX_HEAP) : null,
    extract: sorted ? to.sorted : size === 0 ? to.empty : null,
    build: null,
    sort: sorted ? to.sorted : size < 2 ? to.sortShort : null,
  };
  const titles: Record<HeapOp, string> = {
    insert: to.insertTitle,
    extract: to.extractTitle,
    build: to.buildTitle,
    sort: to.sortTitle,
  };
  const options: Array<OpOption<HeapOp>> = OPS.map((id) => ({
    id,
    label: to[id],
    icon: ICONS[id],
    disabled: blocked[id] !== null,
    title: blocked[id] ?? titles[id],
  }));

  const usesField = op === 'insert' || op === 'build';
  const raw = text.trim();

  let preview: string | null = null;
  if (op === 'insert' && raw) {
    const parsed = parseHeapKey(raw);
    preview = parsed.ok ? to.preview.insert(parsed.value, size) : formatMsg(t.lib, parsed.error);
  } else if (op === 'build') {
    const parsed = parseValueList(raw);
    if (!parsed.ok) preview = formatMsg(t.lib, parsed.error);
    else if (parsed.values.length > 0) preview = to.preview.build(parsed.values.length, (parsed.values.length >> 1) - 1);
    else preview = size > 0 ? to.preview.rebuild(size) : to.buildEmpty;
  } else if (op === 'extract' && root !== null && !blocked.extract) {
    preview = to.preview.extract(root);
  } else if (op === 'sort' && !blocked.sort) {
    preview = to.preview.sort(size, variant === 'max');
  }
  const hint = op === 'insert' ? to.hint.insert : op === 'build' ? to.hint.build : (blocked[op] ?? titles[op]);
  const disabled = blocked[op] !== null || (op === 'build' && raw === '' && size === 0);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!disabled) onRun(op, text);
  };

  return (
    <div className={opBar}>
      <div className={opBarHead}>
        <OpSegment options={options} value={op} onChange={setOp} label={to.opsLabel} />
        <SessionActions canUndo={canUndo} onUndo={onUndo} onClear={onClear} clearDisabled={size === 0} texts={to} />
      </div>

      <form className="flex flex-wrap items-center gap-2" onSubmit={submit} aria-label={to.label}>
        {usesField && (
          <input
            ref={inputRef}
            className={`${heroField} flex-1 min-w-[140px]`}
            value={text}
            onChange={(event) => onTextChange(event.target.value)}
            placeholder={op === 'insert' ? to.keyPlaceholder : to.listPlaceholder}
            aria-label={op === 'insert' ? to.key : to.list}
            autoComplete="off"
            spellCheck={false}
          />
        )}
        <RunButton
          icon={ICONS[op]}
          label={to[op]}
          arg={op === 'insert' ? raw : undefined}
          disabled={disabled}
          title={blocked[op] ?? (disabled ? to.buildEmpty : `${titles[op]} · ${to.runTitle}`)}
        />
      </form>

      <OpPreview notice={notice ? formatMsg(t.lib, notice) : null} preview={preview} hint={hint} />
    </div>
  );
}
