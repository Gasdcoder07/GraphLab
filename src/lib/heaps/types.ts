/* Tipos de HEAP/LAB (lógica pura, sin React). Ver DESIGN.md Parte XII. */

import type { Msg } from '../msg';
import type { InvariantCheck, InvariantReport } from '../trees/types';

export type { InvariantCheck, InvariantReport };

export type HeapVariant = 'min' | 'max';

/**
 * Heap binario en arreglo. `items[0 … heapSize)` es el heap; `items[heapSize …)`
 * es la zona ya ordenada que deja heapsort (vacía fuera de él). Hijos de i:
 * 2i + 1 y 2i + 2; padre: ⌊(i − 1)/2⌋.
 */
export interface HeapModel {
  variant: HeapVariant;
  items: number[];
  heapSize: number;
}

/** Foto del arreglo en un paso: la consumen el árbol (vía `toTreeView`) y la tira del arreglo. */
export interface HeapSnapshot {
  items: number[];
  heapSize: number;
}

export type HeapStepKind = 'place' | 'compare' | 'swap' | 'found' | 'remove' | 'heapify' | 'fix' | 'done';

export interface HeapStep {
  kind: HeapStepKind;
  message: Msg;
  snapshot: HeapSnapshot;
  /** Índices en foco (los que se comparan o intercambian). */
  focus: number[];
  /** Índices de la ruta recorrida (sift-up / sift-down). */
  path: number[];
  /** Raíz del subárbol que se está hundiendo durante `build`. */
  pivot?: number;
}

export interface HeapStats {
  comparisons: number;
  swaps: number;
}

export interface HeapResult {
  model: HeapModel;
  steps: HeapStep[];
  stats: HeapStats;
}

export interface HeapParams {
  /** Número de claves de las semillas `Ordenada` y `Aleatoria`. */
  n: number;
}

/** Máximo de claves: cuatro niveles completos (el árbol y el arreglo caben sin scroll). */
export const MAX_HEAP = 15;

export const EMPTY_HEAP_STATS = (): HeapStats => ({ comparisons: 0, swaps: 0 });

/** ¿`a` va antes que `b` (más prioritario) en este heap? */
export const before = (variant: HeapVariant, a: number, b: number): boolean => (variant === 'min' ? a < b : a > b);

export const parentOf = (i: number): number => (i - 1) >> 1;
