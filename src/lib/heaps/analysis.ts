import type { HeapSnapshot } from './types';

export interface HeapAnalysis {
  /** Elementos del arreglo (heap + zona ordenada). */
  n: number;
  heapSize: number;
  /** Altura del árbol implícito en aristas: ⌊log₂ heapSize⌋. */
  height: number;
  /** Hojas: posiciones ⌊heapSize/2⌋ … heapSize − 1. */
  leaves: number;
  /** Raíz (mínimo o máximo), o `null` si el heap está vacío. */
  root: number | null;
  /** Índice de la primera hoja: donde empieza `build`. */
  firstLeaf: number;
}

export function analyzeHeap(snapshot: HeapSnapshot): HeapAnalysis {
  const size = snapshot.heapSize;
  return {
    n: snapshot.items.length,
    heapSize: size,
    height: size > 0 ? Math.floor(Math.log2(size)) : 0,
    leaves: size - (size >> 1),
    root: size > 0 ? snapshot.items[0] : null,
    firstLeaf: size >> 1,
  };
}
