import { valuesOf } from '../lists/ops';
import type { StackModel } from './types';
import { rearOf } from './types';

export interface StackAnalysis {
  n: number;
  /** Capacidad del arreglo; `null` sobre lista (crece nodo a nodo). */
  capacity: number | null;
  /** Elemento que sale con `pop`/`dequeue`/`popFront` (tope o frente). */
  next: number | null;
  /** Último en entrar por el final (cola y deque), o la base de la pila. */
  last: number | null;
  /** Índices del arreglo (`top`, `front`, `rear`); vacíos sobre lista. */
  top: number | null;
  front: number | null;
  rear: number | null;
  /** Valores en orden lógico: del tope a la base en pilas, del frente al final en colas. */
  values: number[];
}

export function analyzeStack(model: StackModel): StackAnalysis {
  if (model.repr === 'list') {
    const values = valuesOf(model.list);
    return {
      n: values.length,
      capacity: null,
      next: values[0] ?? null,
      last: values[values.length - 1] ?? null,
      top: null,
      front: null,
      rear: null,
      values,
    };
  }
  const { cells, front, size } = model.array;
  const m = cells.length;
  if (model.variant === 'stack-array') {
    const values = cells.slice(0, size).reverse() as number[];
    return {
      n: size,
      capacity: m,
      next: values[0] ?? null,
      last: values[values.length - 1] ?? null,
      top: size > 0 ? size - 1 : null,
      front: null,
      rear: null,
      values,
    };
  }
  const values = Array.from({ length: size }, (_, k) => cells[(front + k) % m] as number);
  return {
    n: size,
    capacity: m,
    next: values[0] ?? null,
    last: values[values.length - 1] ?? null,
    top: null,
    front,
    rear: rearOf(model.array),
    values,
  };
}
