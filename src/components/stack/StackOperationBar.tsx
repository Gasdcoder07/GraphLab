import { useState } from 'react';
import type { FormEvent, Ref } from 'react';
import { parseValue } from '../../lib/lists/keys';
import type { StackAnalysis } from '../../lib/stacks/analysis';
import {
  isQueue,
  MAX_STACK,
  MAX_STACK_CAPACITY,
  OP_TAKES_VALUE,
  OPS_BY_VARIANT,
  type StackOp,
  type StackVariant,
} from '../../lib/stacks/types';
import type { IconName } from '../ui/Icon';
import { OpSegment, type OpOption } from '../ops/OpSegment';
import { OpPreview, RunButton } from '../ops/OpRun';
import { SessionActions } from '../ops/SessionActions';
import { heroField, opBar, opBarHead } from '../../styles/ui';
import { formatMsg, type Msg } from '../../lib/msg';
import { useT } from '../../prefs/PrefsProvider';

interface StackOperationBarProps {
  variant: StackVariant;
  /** Texto del campo: vive en StackLab para que el clic sobre un elemento pueda cargarlo. */
  text: string;
  onTextChange: (text: string) => void;
  inputRef?: Ref<HTMLInputElement>;
  analysis: StackAnalysis;
  notice: Msg | null;
  canUndo: boolean;
  onRun: (op: StackOp, text: string) => void;
  onUndo: () => void;
  onClear: () => void;
  /** Operación preseleccionada al montar (lecciones, DESIGN.md XI.6). */
  initialOp?: StackOp;
}

const ICONS: Record<StackOp, IconName> = {
  push: 'node',
  enqueue: 'node',
  pushFront: 'node',
  pushBack: 'node',
  pop: 'step-forward',
  dequeue: 'step-forward',
  popFront: 'step-forward',
  popBack: 'step-back',
  peek: 'search',
};

/** Operaciones de PILA/LAB, «operación primero» (DESIGN.md VI.10 y XIII.1). Solo las de la variante. */
export function StackOperationBar({
  variant,
  text,
  onTextChange,
  inputRef,
  analysis,
  notice,
  canUndo,
  onRun,
  onUndo,
  onClear,
  initialOp,
}: StackOperationBarProps) {
  const t = useT();
  const to = t.stack.opBar;
  const available = OPS_BY_VARIANT[variant];
  const [chosen, setChosen] = useState<StackOp>(initialOp ?? available[0]);
  /* Al cambiar de variante, una operación que ya no existe cae a la primera. */
  const op = available.includes(chosen) ? chosen : available[0];

  const { n, capacity } = analysis;
  const emptyText = variant === 'deque' ? to.empty.deque : isQueue(variant) ? to.empty.queue : to.empty.stack;
  const fullText =
    variant === 'queue-ring' && capacity !== null && n >= capacity
      ? to.ringFull(capacity)
      : variant === 'stack-array' && capacity !== null && n >= capacity && capacity * 2 > MAX_STACK_CAPACITY
        ? to.overflow(capacity)
        : capacity === null && n >= MAX_STACK
          ? to.full(MAX_STACK)
          : null;
  const blocked = (id: StackOp): string | null => (OP_TAKES_VALUE[id] ? fullText : n === 0 ? emptyText : null);

  const options: Array<OpOption<StackOp>> = available.map((id) => ({
    id,
    label: t.stack.ops[id],
    icon: ICONS[id],
    disabled: blocked(id) !== null,
    title: blocked(id) ?? to.titles[id],
  }));

  const takesValue = OP_TAKES_VALUE[op];
  const raw = text.trim();
  let preview: string | null = null;
  if (takesValue && raw) {
    const parsed = parseValue(raw);
    if (!parsed.ok) preview = formatMsg(t.lib, parsed.error);
    else {
      const v = parsed.value;
      if (op === 'push') {
        preview =
          variant === 'stack-array' && capacity !== null && n >= capacity ? to.preview.pushGrow(v, capacity * 2) : to.preview.push(v);
      } else if (op === 'enqueue') {
        preview = variant === 'queue-ring' && analysis.rear !== null ? to.preview.enqueueRing(v, analysis.rear) : to.preview.enqueue(v);
      } else if (op === 'pushFront') preview = to.preview.pushFront(v);
      else preview = to.preview.pushBack(v);
    }
  } else if (!takesValue && n > 0) {
    if (op === 'peek') preview = to.preview.peek(analysis.next as number);
    else preview = to.preview.out((op === 'popBack' ? analysis.last : analysis.next) as number);
  }
  const hint = takesValue ? to.hint : (blocked(op) ?? to.titles[op]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (blocked(op) === null) onRun(op, text);
  };

  return (
    <div className={opBar}>
      <div className={opBarHead}>
        <OpSegment options={options} value={op} onChange={setChosen} label={to.opsLabel} />
        <SessionActions canUndo={canUndo} onUndo={onUndo} onClear={onClear} clearDisabled={n === 0} texts={to} />
      </div>

      <form className="flex flex-wrap items-center gap-2" onSubmit={submit} aria-label={to.label}>
        {takesValue && (
          <input
            ref={inputRef}
            className={`${heroField} flex-1 min-w-[140px]`}
            value={text}
            onChange={(event) => onTextChange(event.target.value)}
            placeholder={to.valuePlaceholder}
            aria-label={to.value}
            autoComplete="off"
            spellCheck={false}
          />
        )}
        <RunButton
          icon={ICONS[op]}
          label={t.stack.ops[op]}
          arg={takesValue ? raw : undefined}
          disabled={blocked(op) !== null}
          title={blocked(op) ?? `${to.titles[op]} · ${to.runTitle}`}
        />
      </form>

      <OpPreview notice={notice ? formatMsg(t.lib, notice) : null} preview={preview} hint={hint} />
    </div>
  );
}
