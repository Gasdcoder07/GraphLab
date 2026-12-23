import { msg, MsgError, type Msg } from '../msg';
import {
  EMPTY_STACK_STATS,
  MAX_STACK_CAPACITY,
  rearOf,
  type ArrayModel,
  type ArrayStep,
  type ArrayStepKind,
  type StackStats,
} from './types';

/*
 * Pila sobre arreglo (tope como índice, crecimiento ×2) y cola circular
 * (front y rear módulo m). Inmutables: trabajan sobre una copia.
 */

class ArrayRecorder {
  readonly steps: ArrayStep[] = [];
  readonly stats: StackStats = EMPTY_STACK_STATS();

  push(kind: ArrayStepKind, message: Msg, a: ArrayModel, focus: number[] = [], copied: number[] = []) {
    this.steps.push({ repr: 'array', kind, message, array: { ...a, cells: [...a.cells] }, focus: [...focus], copied: [...copied] });
  }
}

const copy = (a: ArrayModel): ArrayModel => ({ ...a, cells: [...a.cells] });

export interface ArrayResult {
  array: ArrayModel;
  steps: ArrayStep[];
  stats: StackStats;
}

const done = (rec: ArrayRecorder, a: ArrayModel): ArrayResult => ({ array: a, steps: rec.steps, stats: { ...rec.stats } });

export function emptyArray(capacity: number): ArrayModel {
  return { cells: Array.from({ length: capacity }, () => null), front: 0, size: 0 };
}

/* ---- Pila sobre arreglo ---------------------------------------------- */

export function arrayPush(model: ArrayModel, value: number): ArrayResult {
  const rec = new ArrayRecorder();
  let a = copy(model);
  if (a.size === a.cells.length) {
    const capacity = a.cells.length * 2;
    if (capacity > MAX_STACK_CAPACITY) throw new MsgError(msg('stackOverflow', a.cells.length));
    rec.push('grow', msg('stackGrow', a.size, capacity), a, [a.size - 1]);
    const grown = emptyArray(capacity);
    for (let i = 0; i < a.size; i += 1) grown.cells[i] = a.cells[i];
    grown.size = a.size;
    rec.stats.copies += a.size;
    rec.stats.writes += a.size;
    a = grown;
    rec.push('copy', msg('stackCopied', a.size, capacity), a, [], Array.from({ length: a.size }, (_, i) => i));
  }
  const top = a.size;
  a.cells[top] = value;
  a.size += 1;
  rec.stats.writes += 1;
  rec.push('place', msg('stackArrayPush', value, top), a, [top]);
  rec.push('done', msg('stackPushed', value, a.size), a, [top]);
  return done(rec, a);
}

export function arrayPop(model: ArrayModel): ArrayResult {
  if (model.size === 0) throw new MsgError(msg('stackUnderflow'));
  const rec = new ArrayRecorder();
  const a = copy(model);
  const top = a.size - 1;
  const value = a.cells[top] as number;
  rec.push('peek', msg('stackArrayTop', top, value), a, [top]);
  a.cells[top] = null;
  a.size -= 1;
  rec.stats.writes += 1;
  rec.push('remove', msg('stackArrayPop', value, a.size), a, [top]);
  rec.push('done', msg('stackPopped', value, a.size), a, a.size > 0 ? [a.size - 1] : []);
  return done(rec, a);
}

export function arrayPeek(model: ArrayModel): ArrayResult {
  if (model.size === 0) throw new MsgError(msg('stackUnderflow'));
  const rec = new ArrayRecorder();
  const top = model.size - 1;
  rec.push('peek', msg('stackArrayTop', top, model.cells[top] as number), model, [top]);
  rec.push('done', msg('stackPeeked', model.cells[top] as number), model, [top]);
  return done(rec, model);
}

/* ---- Cola circular ----------------------------------------------------- */

export function ringEnqueue(model: ArrayModel, value: number): ArrayResult {
  const m = model.cells.length;
  if (model.size === m) throw new MsgError(msg('ringFull', m));
  const rec = new ArrayRecorder();
  const a = copy(model);
  const rear = rearOf(a);
  rec.push('compute', msg('ringRear', a.front, a.size, m, rear), a, [rear]);
  a.cells[rear] = value;
  a.size += 1;
  rec.stats.writes += 1;
  rec.push('place', msg('ringPlace', value, rear), a, [rear]);
  rec.push('done', msg('queueEnqueued', value, a.size), a, [rear]);
  return done(rec, a);
}

export function ringDequeue(model: ArrayModel): ArrayResult {
  if (model.size === 0) throw new MsgError(msg('queueUnderflow'));
  const m = model.cells.length;
  const rec = new ArrayRecorder();
  const a = copy(model);
  const front = a.front;
  const value = a.cells[front] as number;
  rec.push('peek', msg('ringFront', front, value), a, [front]);
  a.cells[front] = null;
  a.front = (front + 1) % m;
  a.size -= 1;
  rec.stats.writes += 1;
  rec.push('remove', msg('ringAdvance', front, m, a.front), a, a.size > 0 ? [a.front] : []);
  rec.push('done', msg('queueDequeued', value, a.size), a, a.size > 0 ? [a.front] : []);
  return done(rec, a);
}

export function ringPeek(model: ArrayModel): ArrayResult {
  if (model.size === 0) throw new MsgError(msg('queueUnderflow'));
  const rec = new ArrayRecorder();
  const value = model.cells[model.front] as number;
  rec.push('peek', msg('ringFront', model.front, value), model, [model.front]);
  rec.push('done', msg('queuePeeked', value), model, [model.front]);
  return done(rec, model);
}

/** Arreglos de las semillas. La cola circular puede empezar desplazada para que se vea la vuelta. */
export function stackArrayOf(values: number[]): ArrayModel {
  let capacity = 4;
  while (capacity < values.length) capacity *= 2;
  const a = emptyArray(capacity);
  values.forEach((v, i) => (a.cells[i] = v));
  a.size = values.length;
  return a;
}

export function ringOf(values: number[], capacity: number, front: number): ArrayModel {
  const a = emptyArray(capacity);
  a.front = front % capacity;
  values.slice(0, capacity).forEach((v, i) => (a.cells[(a.front + i) % capacity] = v));
  a.size = Math.min(values.length, capacity);
  return a;
}
