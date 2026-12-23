/* Tipos de ÁRBOL/LAB (lógica pura, sin React). Ver PLAN_ARBOLLAB.md §1. */

import type { Msg } from '../msg';

/** El heap binario vive en su propio laboratorio (`lib/heaps/`, HEAP/LAB). */
export type TreeVariant = 'bst' | 'avl' | 'rb' | 'btree' | 'trie';

/** Clave numérica (variantes numéricas) o palabra (trie). */
export type TreeKey = number | string;

export type NodeId = number;

export interface ViewNode {
  id: NodeId;
  /** Claves del nodo como texto (una para binarios, varias en B-tree). */
  keys: string[];
  /** Hijos; `null` = hueco vacío (solo en binarios). */
  children: (NodeId | null)[];
  /** Etiqueta de cada arista (trie), alineada con `children`. */
  edgeLabels?: string[];
  mark?: 'red' | 'black' | 'terminal';
  badge?: string;
  /** Altura del subárbol con raíz en el nodo (hojas = 1); solo binarios. */
  height?: number;
}

/** Forma normalizada que consumen el layout y el renderer, común a todas las variantes. */
export interface TreeView {
  rootId: NodeId | null;
  nodes: Record<NodeId, ViewNode>;
}

export type StepKind =
  | 'compare'
  | 'descend'
  | 'place'
  | 'found'
  | 'notFound'
  | 'remove'
  | 'successor'
  | 'rotate'
  | 'swap'
  | 'recolor'
  | 'split'
  | 'merge'
  | 'borrow'
  | 'done';

export interface TraceStep {
  kind: StepKind;
  /** Mensaje independiente del idioma (ver `lib/msg.ts`). */
  message: Msg;
  view: TreeView;
  focus: NodeId[];
  path: NodeId[];
  pivot?: NodeId;
}

export interface OpStats {
  comparisons: number;
  rotations: number;
  swaps: number;
  splits: number;
}

export interface OpResult<M> {
  model: M;
  steps: TraceStep[];
  stats: OpStats;
}

export interface InvariantCheck {
  id: string;
  label: Msg;
  ok: boolean;
  value: Msg;
}

export interface InvariantReport {
  ok: boolean;
  checks: InvariantCheck[];
}

export interface TreeParams {
  /** Número de claves de la semilla. */
  n: number;
  /** Grado mínimo del B-tree: t ∈ {2, 3, 4}. */
  t: number;
}

export interface TreeAlgorithm<M> {
  variant: TreeVariant;
  empty(params: TreeParams): M;
  insert(model: M, key: TreeKey): OpResult<M>;
  remove(model: M, key: TreeKey): OpResult<M>;
  search(model: M, key: TreeKey): OpResult<M>;
  toView(model: M): TreeView;
  check(model: M): InvariantReport;
}

export const EMPTY_STATS = (): OpStats => ({
  comparisons: 0,
  rotations: 0,
  swaps: 0,
  splits: 0,
});
