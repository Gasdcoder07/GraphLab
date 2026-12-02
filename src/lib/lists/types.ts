import type { Msg } from '../msg';
/* Tipos de LISTA/LAB (lógica pura, sin React). Ver DESIGN.md Parte VIII. */

import type { InvariantCheck, InvariantReport } from '../trees/types';

export type { InvariantCheck, InvariantReport };

export type ListVariant = 'singly' | 'doubly' | 'circular' | 'circularDoubly';

export type NodeId = number;

export interface ListNode {
  id: NodeId;
  value: number;
  next: NodeId | null;
  /** Solo se usa en las variantes dobles; `null` en las simples. */
  prev: NodeId | null;
}

/** Modelo inmutable: cada operación devuelve uno nuevo. */
export interface ListModel {
  variant: ListVariant;
  nodes: Record<NodeId, ListNode>;
  head: NodeId | null;
  tail: NodeId | null;
  size: number;
  nextId: number;
}

/** Nodo fuera de la cadena (recién creado o recién desenlazado). */
export interface Detached {
  id: NodeId;
  /** Posición (fraccionaria) en la fila: `i − 0.5` = entre los nodos i−1 e i. */
  at: number;
}

/** Foto del modelo que consumen el layout y el renderer. */
export interface ListView {
  variant: ListVariant;
  nodes: Record<NodeId, ListNode>;
  head: NodeId | null;
  tail: NodeId | null;
  /** Orden de dibujo de los nodos encadenados (de head a tail, salvo en `Invertir`). */
  order: NodeId[];
  detached: Detached | null;
}

export type PointerName = 'curr' | 'prev' | 'next' | 'nuevo';

export type LinkKind = 'next' | 'prev';

/** Puntero de un nodo: `${id}:next` o `${id}:prev`. */
export type LinkRef = `${number}:${LinkKind}`;

export type StepKind =
  | 'create'
  | 'traverse'
  | 'compare'
  | 'link'
  | 'found'
  | 'notFound'
  | 'remove'
  | 'done';

export interface ListStep {
  kind: StepKind;
  /** Mensaje independiente del idioma (ver `lib/msg.ts`). */
  message: Msg;
  view: ListView;
  focus: NodeId[];
  /** Nodos recorridos hasta este paso (para resaltar la ruta). */
  path: NodeId[];
  /** Punteros auxiliares del algoritmo (`curr`, `prev`, `next`, `nuevo`). */
  pointers: Partial<Record<PointerName, NodeId | null>>;
  /** Punteros reasignados en este paso (incluye `head`/`tail` como etiquetas). */
  changed: (LinkRef | 'head' | 'tail')[];
}

export interface ListStats {
  comparisons: number;
  /** Saltos de puntero (`curr = curr.next`). */
  hops: number;
  /** Reasignaciones de punteros (incluidos `head` y `tail`). */
  relinks: number;
}

export interface ListResult {
  model: ListModel;
  steps: ListStep[];
  stats: ListStats;
}

export interface ListParams {
  /** Número de nodos de la semilla. */
  n: number;
}

export const EMPTY_LIST_STATS = (): ListStats => ({ comparisons: 0, hops: 0, relinks: 0 });

/** Máximo de nodos: con más, el lienzo ya no cabe sin scroll. */
export const MAX_NODES = 16;

export const isDoubly = (variant: ListVariant): boolean => variant === 'doubly' || variant === 'circularDoubly';

export const isCircular = (variant: ListVariant): boolean => variant === 'circular' || variant === 'circularDoubly';
