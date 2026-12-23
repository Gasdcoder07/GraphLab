import { mulberry32 } from '../trees/seeds';
import { fromValues } from './ops';
import type { HeapModel, HeapParams, HeapVariant } from './types';

export type HeapSeedKind = 'sorted' | 'random' | 'canonical';

/** Textos de la variante: viven en el diccionario (`t.heap.variants.items[id]`). */
export interface HeapVariantDefinition {
  id: HeapVariant;
  name: string;
  badge: string;
  title: string;
  description: string;
  formula: string;
}

export const HEAP_VARIANT_IDS: HeapVariant[] = ['min', 'max'];

export const HEAP_VARIANT_BADGES: Record<HeapVariant, string> = { min: 'MIN', max: 'MAX' };

const CANONICAL = [9, 4, 7, 1, 8, 2, 6, 3];

/** Valores de la semilla, en el orden en que se insertan. */
export function heapSeedValues(kind: HeapSeedKind, params: HeapParams): number[] {
  if (kind === 'canonical') return [...CANONICAL];
  if (kind === 'sorted') return Array.from({ length: params.n }, (_, i) => (i + 1) * 5);
  const rand = mulberry32(42);
  const used = new Set<number>();
  const values: number[] = [];
  while (values.length < params.n) {
    const v = 1 + Math.floor(rand() * 99);
    if (!used.has(v)) {
      used.add(v);
      values.push(v);
    }
  }
  return values;
}

export function buildHeapSeed(variant: HeapVariant, kind: HeapSeedKind, params: HeapParams): HeapModel {
  return fromValues(variant, heapSeedValues(kind, params));
}
