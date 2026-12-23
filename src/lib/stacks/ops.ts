import { emptyList, insertHead, insertTail, removeAt, removeTail } from '../lists/ops';
import { toView } from '../lists/trace';
import type { ListModel, ListResult } from '../lists/types';
import { msg, MsgError } from '../msg';
import {
  arrayPeek,
  arrayPop,
  arrayPush,
  emptyArray,
  ringDequeue,
  ringEnqueue,
  ringPeek,
  type ArrayResult,
} from './arrayOps';
import {
  EMPTY_STACK_STATS,
  isListBacked,
  isQueue,
  MAX_STACK,
  OPS_BY_VARIANT,
  RING_CAPACITY,
  STACK_INITIAL_CAPACITY,
  type StackModel,
  type StackOp,
  type StackResult,
  type StackStep,
  type StackVariant,
} from './types';

/*
 * PILA/LAB. Las variantes sobre lista delegan en `lib/lists/ops` (la traza es la
 * de los punteros) y las de arreglo en `arrayOps.ts`. Cada operación es O(1):
 * los tests comprueban que ninguna recorre la lista (`hops = 0`).
 */

export function emptyStack(variant: StackVariant): StackModel {
  if (variant === 'stack-array') return { variant, repr: 'array', array: emptyArray(STACK_INITIAL_CAPACITY) };
  if (variant === 'queue-ring') return { variant, repr: 'array', array: emptyArray(RING_CAPACITY) };
  return { variant, repr: 'list', list: emptyList(variant === 'deque' ? 'doubly' : 'singly') };
}

export const sizeOf = (model: StackModel): number => (model.repr === 'list' ? model.list.size : model.array.size);

function fromList(model: StackModel & { repr: 'list' }, result: ListResult): StackResult {
  return {
    model: { ...model, list: result.model },
    steps: result.steps.map((step) => ({ repr: 'list' as const, ...step })),
    stats: { ...EMPTY_STACK_STATS(), relinks: result.stats.relinks, hops: result.stats.hops },
  };
}

function fromArray(model: StackModel & { repr: 'array' }, result: ArrayResult): StackResult {
  return { model: { ...model, array: result.array }, steps: result.steps, stats: result.stats };
}

/** Consultar el frente de una variante sobre lista: un paso sobre `head`, sin cambios. */
function listPeek(model: StackModel & { repr: 'list' }): StackResult {
  const list: ListModel = model.list;
  const head = list.head as number;
  const value = list.nodes[head].value;
  const view = toView(list);
  const base = { view, path: [head], pointers: {}, changed: [] };
  const steps: StackStep[] = [
    { repr: 'list', kind: 'found', message: msg(isQueue(model.variant) ? 'queueFrontIs' : 'stackTopIs', value), focus: [head], ...base },
    {
      repr: 'list',
      kind: 'done',
      message: isQueue(model.variant) ? msg('queuePeeked', value) : msg('stackPeeked', value),
      focus: [head],
      ...base,
    },
  ];
  return { model, steps, stats: EMPTY_STACK_STATS() };
}

/** Ejecuta `op` sobre el modelo. Lanza `MsgError` si la operación no aplica (vacía, llena, otra variante). */
export function runStackOp(model: StackModel, op: StackOp, value = 0): StackResult {
  if (!OPS_BY_VARIANT[model.variant].includes(op)) throw new MsgError(msg('invalidOp'));
  const removes = op === 'pop' || op === 'dequeue' || op === 'peek' || op === 'popFront' || op === 'popBack';
  const queue = isQueue(model.variant);
  if (removes && sizeOf(model) === 0) {
    throw new MsgError(queue ? msg('queueUnderflow') : model.variant === 'deque' ? msg('dequeEmpty') : msg('stackUnderflow'));
  }
  if (!removes && model.repr === 'list' && sizeOf(model) >= MAX_STACK) {
    throw new MsgError(msg('stackFull', MAX_STACK));
  }

  if (model.repr === 'array') {
    if (model.variant === 'stack-array') {
      if (op === 'push') return fromArray(model, arrayPush(model.array, value));
      if (op === 'pop') return fromArray(model, arrayPop(model.array));
      return { ...fromArray(model, arrayPeek(model.array)), model };
    }
    if (op === 'enqueue') return fromArray(model, ringEnqueue(model.array, value));
    if (op === 'dequeue') return fromArray(model, ringDequeue(model.array));
    return { ...fromArray(model, ringPeek(model.array)), model };
  }

  switch (op) {
    case 'push':
    case 'pushFront':
      return fromList(model, insertHead(model.list, value));
    case 'enqueue':
    case 'pushBack':
      return fromList(model, insertTail(model.list, value));
    case 'pop':
    case 'dequeue':
    case 'popFront':
      return fromList(model, removeAt(model.list, 0));
    case 'popBack':
      return fromList(model, removeTail(model.list));
    case 'peek':
      return listPeek(model);
  }
}

export { isListBacked };
