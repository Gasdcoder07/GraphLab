import { describe, expect, it } from 'vitest';
import { analyzeStack } from '../../lib/stacks/analysis';
import { checkStack } from '../../lib/stacks/checks';
import { emptyStack, runStackOp, sizeOf } from '../../lib/stacks/ops';
import { buildStackSeed, STACK_VARIANT_IDS } from '../../lib/stacks/seeds';
import { valuesOf } from '../../lib/lists/ops';
import { toView } from '../../lib/lists/trace';
import { MsgError } from '../../lib/msg';
import { mulberry32 } from '../../lib/trees/seeds';
import {
  isQueue,
  MAX_STACK,
  OPS_BY_VARIANT,
  OP_TAKES_VALUE,
  RING_CAPACITY,
  type StackModel,
  type StackResult,
  type StackVariant,
} from '../../lib/stacks/types';

const errorOf = (fn: () => unknown) => {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(MsgError);
    return (error as MsgError).msg.id;
  }
  throw new Error('no lanzó');
};

/** El último paso de toda traza muestra el modelo resultante. */
function expectLastStepIsModel(result: StackResult) {
  const last = result.steps[result.steps.length - 1];
  if (result.model.repr === 'list') {
    expect(last.repr).toBe('list');
    if (last.repr === 'list') expect(last.view).toEqual(toView(result.model.list));
  } else {
    expect(last.repr).toBe('array');
    if (last.repr === 'array') expect(last.array).toEqual(result.model.array);
  }
}

/** Referencia: un arreglo JS con la semántica del TAD. */
function reference(variant: StackVariant, values: number[], op: string, value: number): { out: number | null; next: number[] } {
  const v = [...values];
  const stack = !isQueue(variant) && variant !== 'deque';
  switch (op) {
    case 'push':
      return { out: null, next: [value, ...v] };
    case 'pop':
      return { out: v[0], next: v.slice(1) };
    case 'peek':
      return { out: v[0], next: v };
    case 'enqueue':
    case 'pushBack':
      return { out: null, next: [...v, value] };
    case 'pushFront':
      return { out: null, next: [value, ...v] };
    case 'dequeue':
    case 'popFront':
      return { out: v[0], next: v.slice(1) };
    case 'popBack':
      return { out: v[v.length - 1], next: v.slice(0, -1) };
  }
  throw new Error(`${op} ${stack}`);
}

describe('PILA/LAB: semántica del TAD contra una referencia', () => {
  it.each(STACK_VARIANT_IDS)('%s: 200 operaciones aleatorias', (variant) => {
    let model: StackModel = emptyStack(variant);
    const rand = mulberry32(11);
    const ops = OPS_BY_VARIANT[variant];
    for (let i = 0; i < 200; i += 1) {
      const op = ops[Math.floor(rand() * ops.length)];
      const value = 1 + Math.floor(rand() * 99);
      const before = analyzeStack(model).values;
      const removes = !OP_TAKES_VALUE[op];
      const full = variant === 'queue-ring' ? sizeOf(model) >= RING_CAPACITY : sizeOf(model) >= MAX_STACK;
      if ((removes && before.length === 0) || (!removes && full)) {
        expect(() => runStackOp(model, op, value)).toThrow(MsgError);
        continue;
      }
      const result = runStackOp(model, op, value);
      const expected = reference(variant, before, op, value);
      expect(analyzeStack(result.model).values, `${variant} ${op}`).toEqual(expected.next);
      expect(checkStack(result.model).ok, `${variant} ${op}`).toBe(true);
      /* Ninguna operación de pila, cola o deque recorre la estructura. */
      expect(result.stats.hops, `${variant} ${op}`).toBe(0);
      expectLastStepIsModel(result);
      model = result.model;
    }
  });
});

describe('PILA/LAB: arreglos', () => {
  it('la pila sobre arreglo crece ×2 al llenarse y copia los elementos', () => {
    const seed = buildStackSeed('stack-array', 'canonical', { n: 4 });
    expect(seed.repr === 'array' && seed.array.cells.length).toBe(4);
    const r = runStackOp(seed, 'push', 30);
    expect(r.model.repr === 'array' && r.model.array.cells.length).toBe(8);
    expect(r.stats.copies).toBe(4);
    expect(r.steps.map((s) => s.kind)).toEqual(['grow', 'copy', 'place', 'done']);
    /* Sin crecimiento, push es una escritura. */
    const again = runStackOp(r.model, 'push', 31);
    expect(again.stats).toMatchObject({ copies: 0, writes: 1 });
    expect(analyzeStack(again.model).values.slice(0, 2)).toEqual([31, 30]);
  });

  it('la cola circular da la vuelta con front y rear módulo m', () => {
    let model = buildStackSeed('queue-ring', 'canonical', { n: 4 });
    expect(analyzeStack(model)).toMatchObject({ front: 5, rear: 1, values: [12, 7, 25, 3] });
    model = runStackOp(model, 'enqueue', 30).model;
    expect(model.repr === 'array' && model.array.cells[1]).toBe(30);
    for (let i = 0; i < 3; i += 1) model = runStackOp(model, 'dequeue').model;
    expect(analyzeStack(model)).toMatchObject({ front: 0, values: [3, 30] });
    for (let i = 0; i < RING_CAPACITY - 2; i += 1) model = runStackOp(model, 'enqueue', i).model;
    expect(errorOf(() => runStackOp(model, 'enqueue', 1))).toBe('ringFull');
  });

  it('avisa del subdesbordamiento y de operaciones ajenas a la variante', () => {
    expect(errorOf(() => runStackOp(emptyStack('stack-array'), 'pop'))).toBe('stackUnderflow');
    expect(errorOf(() => runStackOp(emptyStack('queue-list'), 'dequeue'))).toBe('queueUnderflow');
    expect(errorOf(() => runStackOp(emptyStack('deque'), 'popBack'))).toBe('dequeEmpty');
    expect(errorOf(() => runStackOp(emptyStack('stack-list'), 'enqueue', 3))).toBe('invalidOp');
  });
});

describe('PILA/LAB: listas', () => {
  it('la pila sobre lista apila por head y la cola encola por tail', () => {
    const stack = runStackOp(buildStackSeed('stack-list', 'canonical', { n: 4 }), 'push', 30).model;
    expect(stack.repr === 'list' && valuesOf(stack.list)).toEqual([30, 3, 25, 7, 12]);
    const queue = runStackOp(buildStackSeed('queue-list', 'canonical', { n: 4 }), 'enqueue', 30).model;
    expect(queue.repr === 'list' && valuesOf(queue.list)).toEqual([12, 7, 25, 3, 30]);
  });

  it('popBack de la deque llega por tail.prev sin recorrer', () => {
    const r = runStackOp(buildStackSeed('deque', 'canonical', { n: 4 }), 'popBack');
    expect(r.stats.hops).toBe(0);
    expect(r.model.repr === 'list' && valuesOf(r.model.list)).toEqual([12, 7, 25]);
  });

  it('peek no modifica el modelo', () => {
    for (const variant of STACK_VARIANT_IDS) {
      if (!OPS_BY_VARIANT[variant].includes('peek')) continue;
      const model = buildStackSeed(variant, 'random', { n: 5 });
      const r = runStackOp(model, 'peek');
      expect(r.model).toBe(model);
      expect(r.steps.length).toBeGreaterThan(1);
    }
  });

  it('las semillas son válidas y deterministas', () => {
    for (const variant of STACK_VARIANT_IDS) {
      for (const kind of ['canonical', 'random', 'sorted'] as const) {
        const a = buildStackSeed(variant, kind, { n: 6 });
        expect(checkStack(a).ok, `${variant} ${kind}`).toBe(true);
        expect(buildStackSeed(variant, kind, { n: 6 })).toEqual(a);
      }
    }
  });
});
