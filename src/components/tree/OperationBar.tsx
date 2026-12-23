import { useState } from 'react';
import type { FormEvent, Ref } from 'react';
import type { TreeOp } from '../../state/treeReducer';
import { parseKey } from '../../lib/trees/keys';
import type { TreeVariant } from '../../lib/trees/types';
import type { IconName } from '../ui/Icon';
import { OpSegment, type OpOption } from '../ops/OpSegment';
import { OpPreview, RunButton } from '../ops/OpRun';
import { SessionActions } from '../ops/SessionActions';
import { heroField, opBar, opBarHead } from '../../styles/ui';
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
  /** Operación preseleccionada al montar (lecciones, DESIGN.md XI.6). */
  initialOp?: TreeOp;
}

type BarOp = TreeOp;

const ICONS: Record<BarOp, IconName> = { insert: 'node', search: 'search', remove: 'trash' };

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
  initialOp = 'insert',
}: OperationBarProps) {
  const t = useT();
  const to = t.tree.opBar;
  const isTrie = variant === 'trie';
  const available: BarOp[] = ['insert', 'search', 'remove'];
  const [op, setChosen] = useState<BarOp>(initialOp);

  const labels: Record<BarOp, string> = t.tree.ops;
  const titles: Record<BarOp, string> = {
    insert: to.insertTitle,
    search: to.searchTitle,
    remove: to.removeTitle,
  };
  const options: Array<OpOption<BarOp>> = available.map((id) => ({
    id,
    label: labels[id],
    icon: ICONS[id],
    title: titles[id],
  }));

  const raw = text.trim();
  const cost = to.costs[variant];
  let preview: string | null = null;
  if (raw) {
    const parsed = parseKey(variant, raw);
    if (!parsed.ok) preview = formatMsg(t.lib, parsed.error);
    else {
      const k = String(parsed.key);
      const what =
        op === 'insert'
          ? to.preview.insert[variant](k)
          : op === 'search'
            ? to.preview.search[isTrie ? 'trie' : 'keys'](k)
            : to.preview.remove[variant](k);
      preview = `${what} · ${cost}`;
    }
  }
  const hint = (isTrie ? to.hintWord : to.hintKey) + (op === 'insert' ? '' : to.pickHint);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onRun(op, text);
  };

  return (
    <div className={opBar}>
      <div className={opBarHead}>
        <OpSegment options={options} value={op} onChange={setChosen} label={to.opsLabel} />
        <SessionActions canUndo={canUndo} onUndo={onUndo} onClear={onClear} clearDisabled={isEmpty} texts={to} />
      </div>

      <form className="flex flex-wrap items-center gap-2" onSubmit={submit} role="search" aria-label={to.label}>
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
        <RunButton
          icon={ICONS[op]}
          label={labels[op]}
          arg={raw}
          title={`${titles[op]} · ${to.runTitle}`}
        />
      </form>

      <OpPreview notice={notice ? formatMsg(t.lib, notice) : null} preview={preview} hint={hint} />
    </div>
  );
}
