import { useState } from 'react';
import type { FormEvent, Ref } from 'react';
import type { TreeOp } from '../../state/treeReducer';
import { parseKey } from '../../lib/trees/keys';
import type { TreeVariant } from '../../lib/trees/types';
import type { IconName } from '../ui/Icon';
import { OpSegment, type OpOption } from '../ops/OpSegment';
import { OpPreview, RunButton } from '../ops/OpRun';
import { SessionActions } from '../ops/SessionActions';
import { heroField } from '../../styles/ui';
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
}

/** Operación elegida: en el heap, `extract` sustituye a buscar y eliminar. */
type BarOp = TreeOp | 'extract';

const ICONS: Record<BarOp, IconName> = { insert: 'node', search: 'search', remove: 'trash', extract: 'step-forward' };

/** Operaciones sobre el árbol, «operación primero»: operación, clave o palabra y vista previa (DESIGN.md Parte VII). */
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
}: OperationBarProps) {
  const t = useT();
  const to = t.tree.opBar;
  const isHeap = variant === 'heap';
  const isTrie = variant === 'trie';
  const available: BarOp[] = isHeap ? ['insert', 'extract'] : ['insert', 'search', 'remove'];
  const [chosen, setChosen] = useState<BarOp>('insert');
  /* Al cambiar de variante, una operación que ya no existe cae a insertar. */
  const op: BarOp = available.includes(chosen) ? chosen : 'insert';

  const labels: Record<BarOp, string> = { ...t.tree.ops, extract: to.extract };
  const titles: Record<BarOp, string> = {
    insert: to.insertTitle,
    search: to.searchTitle,
    remove: to.removeTitle,
    extract: to.extractTitle,
  };
  const blocked = (id: BarOp): string | null => (id === 'extract' && isEmpty ? to.extractEmpty : null);
  const options: Array<OpOption<BarOp>> = available.map((id) => ({
    id,
    label: labels[id],
    icon: ICONS[id],
    disabled: blocked(id) !== null,
    title: blocked(id) ?? titles[id],
  }));

  const usesKey = op !== 'extract';
  const raw = text.trim();
  const cost = to.costs[variant];
  let preview: string | null = null;
  if (op === 'extract') {
    preview = isEmpty ? null : `${to.preview.extract} · ${cost}`;
  } else if (raw) {
    const parsed = parseKey(variant, raw);
    if (!parsed.ok) preview = formatMsg(t.lib, parsed.error);
    else {
      const k = String(parsed.key);
      const what =
        op === 'insert'
          ? to.preview.insert[variant](k)
          : op === 'search'
            ? to.preview.search[isTrie ? 'trie' : 'keys'](k)
            : variant === 'heap'
              ? ''
              : to.preview.remove[variant](k);
      preview = `${what} · ${cost}`;
    }
  }
  const hint = op === 'extract' ? (blocked('extract') ?? '') : (isTrie ? to.hintWord : to.hintKey) + (op === 'insert' ? '' : to.pickHint);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (blocked(op) !== null) return;
    if (op === 'extract') onRun('remove', '0');
    else onRun(op, text);
  };

  return (
    <div className="flex flex-col gap-[10px]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <OpSegment options={options} value={op} onChange={setChosen} label={to.opsLabel} />
        <SessionActions canUndo={canUndo} onUndo={onUndo} onClear={onClear} clearDisabled={isEmpty} texts={to} />
      </div>

      <form className="flex flex-wrap items-center gap-2" onSubmit={submit} role="search" aria-label={to.label}>
        {usesKey && (
          <input
            ref={inputRef}
            className={`${heroField} flex-1 min-w-[140px]`}
            value={text}
            onChange={(event) => onTextChange(event.target.value)}
            placeholder={isTrie ? to.wordPlaceholder : to.keyPlaceholder}
            aria-label={isTrie ? to.word : to.key}
            autoComplete="off"
            spellCheck={false}
          />
        )}
        <RunButton
          icon={ICONS[op]}
          label={labels[op]}
          arg={usesKey ? raw : undefined}
          disabled={blocked(op) !== null}
          title={blocked(op) ?? `${titles[op]} · ${to.runTitle}`}
        />
      </form>

      <OpPreview notice={notice ? formatMsg(t.lib, notice) : null} preview={preview} hint={hint} />
    </div>
  );
}
