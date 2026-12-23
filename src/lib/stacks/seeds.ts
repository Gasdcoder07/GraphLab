import { fromValues } from '../lists/ops';
import { mulberry32 } from '../trees/seeds';
import { ringOf, stackArrayOf } from './arrayOps';
import { MAX_STACK, RING_CAPACITY, type StackModel, type StackParams, type StackVariant } from './types';

export type StackSeedKind = 'sorted' | 'random' | 'canonical';

/** Textos de la variante: viven en el diccionario (`t.stack.variants.items[id]`). */
export interface StackVariantDefinition {
  id: StackVariant;
  name: string;
  badge: string;
  title: string;
  description: string;
  formula: string;
}

export const STACK_VARIANT_IDS: StackVariant[] = ['stack-list', 'stack-array', 'queue-list', 'queue-ring', 'deque'];

export const STACK_VARIANT_BADGES: Record<StackVariant, string> = {
  'stack-list': 'LIFO · SLL',
  'stack-array': 'LIFO · ARR',
  'queue-list': 'FIFO · SLL',
  'queue-ring': 'FIFO · RING',
  deque: 'DEQUE · DLL',
};

/** Ejemplo: 4 elementos. La pila sobre arreglo llena su capacidad inicial (el próximo push crece). */
const CANONICAL = [12, 7, 25, 3];
/** La cola circular de ejemplo empieza en `front = 5` para que la vuelta se vea desde el principio. */
const RING_FRONT = 5;

/**
 * Valores de la semilla en orden lógico: de la base al tope en las pilas, del
 * frente al final en colas y deque.
 */
export function stackSeedValues(kind: StackSeedKind, params: StackParams, max: number): number[] {
  const n = Math.min(params.n, max);
  if (kind === 'canonical') return [...CANONICAL];
  if (kind === 'sorted') return Array.from({ length: n }, (_, i) => (i + 1) * 5);
  const rand = mulberry32(42);
  const used = new Set<number>();
  const values: number[] = [];
  while (values.length < n) {
    const v = 1 + Math.floor(rand() * 99);
    if (!used.has(v)) {
      used.add(v);
      values.push(v);
    }
  }
  return values;
}

export function buildStackSeed(variant: StackVariant, kind: StackSeedKind, params: StackParams): StackModel {
  if (variant === 'queue-ring') {
    const values = stackSeedValues(kind, params, RING_CAPACITY);
    return { variant, repr: 'array', array: ringOf(values, RING_CAPACITY, kind === 'canonical' ? RING_FRONT : 0) };
  }
  const values = stackSeedValues(kind, params, MAX_STACK);
  if (variant === 'stack-array') return { variant, repr: 'array', array: stackArrayOf(values) };
  /* En la pila sobre lista el tope es head: la lista va del tope a la base. */
  const ordered = variant === 'stack-list' ? [...values].reverse() : values;
  return { variant, repr: 'list', list: fromValues(variant === 'deque' ? 'doubly' : 'singly', ordered) };
}
