import { useState } from 'react';
import type { FormEvent, Ref } from 'react';
import type { HashOp } from '../../state/hashReducer';
import { hashFormula } from '../../lib/hash/hashing';
import { parseHashKey } from '../../lib/hash/keys';
import { resizedCapacity } from '../../lib/hash/ops';
import type { HashModel } from '../../lib/hash/types';
import { capacityOf, MAX_CAPACITY, isOpen } from '../../lib/hash/types';
import type { IconName } from '../ui/Icon';
import { OpSegment, type OpOption } from '../ops/OpSegment';
import { OpPreview, RunButton } from '../ops/OpRun';
import { SessionActions } from '../ops/SessionActions';
import { heroField, opBar, opBarHead } from '../../styles/ui';
import { formatMsg, type Msg } from '../../lib/msg';
import { useT } from '../../prefs/PrefsProvider';

interface HashOperationBarProps {
  /** Texto del campo: vive en HashLab para que el clic sobre una clave pueda cargarlo. */
  keyText: string;
  onKeyChange: (text: string) => void;
  keyRef?: Ref<HTMLInputElement>;
  model: HashModel;
  /** Capacidad del panel: la usa `Limpiar`. */
  clearCapacity: number;
  notice: Msg | null;
  canUndo: boolean;
  onRun: (op: HashOp) => void;
  onUndo: () => void;
  onClear: () => void;
  /** Operación preseleccionada al montar (lecciones, DESIGN.md XI.6). */
  initialOp?: HashOp;
}

const ICONS: Record<HashOp, IconName> = { insert: 'node', search: 'search', remove: 'trash', resize: 'refresh' };

/** Operaciones sobre la tabla, «operación primero»: se elige la operación y luego su clave (DESIGN.md Parte X). */
export function HashOperationBar({
  keyText,
  onKeyChange,
  keyRef,
  model,
  clearCapacity,
  notice,
  canUndo,
  onRun,
  onUndo,
  onClear,
  initialOp = 'insert',
}: HashOperationBarProps) {
  const t = useT();
  const to = t.hash.opBar;
  const [op, setOp] = useState<HashOp>(initialOp);
  const open = isOpen(model.variant);
  const empty = model.size === 0;
  const full = model.size >= capacityOf(model);
  const nextM = resizedCapacity(model.m);
  const canResize = nextM <= MAX_CAPACITY;
  const pristine = empty && model.m === clearCapacity && model.tombstones === 0;

  const blocked: Record<HashOp, string | null> = {
    insert: full ? (open ? to.full(model.size) : to.chainFull(capacityOf(model))) : null,
    search: empty ? to.emptySearch : null,
    remove: empty ? to.empty : null,
    resize: canResize ? null : to.resizeMax(MAX_CAPACITY),
  };
  const titles: Record<HashOp, string> = {
    insert: to.insertTitle,
    search: to.searchTitle,
    remove: to.removeTitle,
    resize: to.resizeTitle(model.m, nextM),
  };
  const options: Array<OpOption<HashOp>> = (['insert', 'search', 'remove', 'resize'] as const).map((id) => ({
    id,
    label: to[id],
    icon: ICONS[id],
    disabled: blocked[id] !== null,
    title: blocked[id] ?? titles[id],
  }));

  const usesKey = op !== 'resize';
  const raw = keyText.trim();
  let preview: string | null = null;
  if (op === 'resize') {
    preview = canResize ? to.preview.resize(model.m, nextM, model.size) : null;
  } else if (raw) {
    const parsed = parseHashKey(raw);
    preview = parsed.ok ? `${hashFormula(model.variant, parsed.value, model.m)} · ${to.preview[op](open)}` : formatMsg(t.lib, parsed.error);
  }
  const hint = op === 'resize' ? (blocked.resize ?? '') : to.hint[op];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (blocked[op] === null) onRun(op);
  };

  return (
    <div className={opBar}>
      <div className={opBarHead}>
        <OpSegment options={options} value={op} onChange={setOp} label={to.opsLabel} />
        <SessionActions
          canUndo={canUndo}
          onUndo={onUndo}
          onClear={onClear}
          clearDisabled={pristine}
          texts={{ ...to, clearTitle: to.clearTitle(clearCapacity) }}
        />
      </div>

      <form className="flex flex-wrap items-center gap-2" onSubmit={submit} aria-label={to.label}>
        {usesKey && (
          <input
            ref={keyRef}
            className={`${heroField} flex-1 min-w-[140px]`}
            value={keyText}
            onChange={(event) => onKeyChange(event.target.value)}
            placeholder={to.keyPlaceholder}
            aria-label={to.key}
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
          />
        )}
        <RunButton
          icon={ICONS[op]}
          label={to[op]}
          arg={usesKey ? raw : canResize ? `m → ${nextM}` : `m = ${model.m}`}
          disabled={blocked[op] !== null}
          title={blocked[op] ?? `${titles[op]} · ${to.runTitle}`}
        />
      </form>

      <OpPreview notice={notice ? formatMsg(t.lib, notice) : null} preview={preview} hint={hint} />
    </div>
  );
}
