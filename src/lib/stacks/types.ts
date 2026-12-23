/* Tipos de PILA/LAB (lógica pura, sin React). Ver DESIGN.md Parte XIII. */

import type { Msg } from '../msg';
import type { ListModel, ListStep } from '../lists/types';
import type { InvariantCheck, InvariantReport } from '../trees/types';

export type { InvariantCheck, InvariantReport };

/** Pila y cola sobre lista o arreglo, y deque sobre lista doble. */
export type StackVariant = 'stack-list' | 'stack-array' | 'queue-list' | 'queue-ring' | 'deque';

export type ListBackedVariant = 'stack-list' | 'queue-list' | 'deque';
export type ArrayBackedVariant = 'stack-array' | 'queue-ring';

export type StackOp =
  | 'push'
  | 'pop'
  | 'peek'
  | 'enqueue'
  | 'dequeue'
  | 'pushFront'
  | 'pushBack'
  | 'popFront'
  | 'popBack';

/** Operaciones de cada variante, en el orden de la barra. */
export const OPS_BY_VARIANT: Record<StackVariant, StackOp[]> = {
  'stack-list': ['push', 'pop', 'peek'],
  'stack-array': ['push', 'pop', 'peek'],
  'queue-list': ['enqueue', 'dequeue', 'peek'],
  'queue-ring': ['enqueue', 'dequeue', 'peek'],
  deque: ['pushFront', 'pushBack', 'popFront', 'popBack'],
};

/** Las que añaden un valor (necesitan campo). */
export const OP_TAKES_VALUE: Record<StackOp, boolean> = {
  push: true,
  enqueue: true,
  pushFront: true,
  pushBack: true,
  pop: false,
  peek: false,
  dequeue: false,
  popFront: false,
  popBack: false,
};

export const isListBacked = (variant: StackVariant): variant is ListBackedVariant =>
  variant === 'stack-list' || variant === 'queue-list' || variant === 'deque';

export const isQueue = (variant: StackVariant): boolean => variant === 'queue-list' || variant === 'queue-ring';

/**
 * Arreglo de PILA/LAB. Pila: elementos en `[0 … size)`, tope en `size − 1`.
 * Cola circular: elementos desde `front` dando la vuelta módulo `cells.length`;
 * `rear = (front + size) mod m` es la siguiente casilla libre.
 */
export interface ArrayModel {
  cells: (number | null)[];
  front: number;
  size: number;
}

export type StackModel =
  | { variant: ListBackedVariant; repr: 'list'; list: ListModel }
  | { variant: ArrayBackedVariant; repr: 'array'; array: ArrayModel };

export type ArrayStepKind = 'compute' | 'place' | 'remove' | 'grow' | 'copy' | 'peek' | 'done';

export interface ArrayStep {
  repr: 'array';
  kind: ArrayStepKind;
  message: Msg;
  array: ArrayModel;
  /** Casillas en foco. */
  focus: number[];
  /** Casillas copiadas en este paso (crecimiento). */
  copied: number[];
}

export type StackStep = ({ repr: 'list' } & ListStep) | ArrayStep;

export interface StackStats {
  /** Reasignaciones de puntero (variantes sobre lista). */
  relinks: number;
  /** Saltos `curr = curr.next`: 0 en toda operación de pila, cola o deque bien implementada. */
  hops: number;
  /** Escrituras en casillas (variantes sobre arreglo). */
  writes: number;
  /** Elementos copiados al crecer el arreglo. */
  copies: number;
}

export interface StackResult {
  model: StackModel;
  steps: StackStep[];
  stats: StackStats;
}

export interface StackParams {
  /** Elementos de las semillas `Ordenada` y `Aleatoria`. */
  n: number;
}

/** Máximo de elementos (y de capacidad del arreglo de la pila). */
export const MAX_STACK = 12;
/** Capacidad inicial de la pila sobre arreglo (crece ×2 hasta `MAX_STACK_CAPACITY`). */
export const STACK_INITIAL_CAPACITY = 4;
export const MAX_STACK_CAPACITY = 16;
/** Capacidad fija de la cola circular. */
export const RING_CAPACITY = 8;

export const EMPTY_STACK_STATS = (): StackStats => ({ relinks: 0, hops: 0, writes: 0, copies: 0 });

/** Casilla trasera (siguiente libre) de la cola circular. */
export const rearOf = (a: ArrayModel): number => (a.front + a.size) % a.cells.length;
