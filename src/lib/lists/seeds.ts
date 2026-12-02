import { mulberry32 } from '../trees/seeds';
import { fromValues } from './ops';
import type { ListModel, ListParams, ListVariant } from './types';

export type SeedKind = 'sorted' | 'random' | 'canonical';

/** Textos de la variante: viven en el diccionario (`t.list.variants[id]`). */
export interface ListVariantDefinition {
  id: ListVariant;
  name: string;
  badge: string;
  title: string;
  description: string;
  formula: string;
}

export const LIST_VARIANT_BADGES: Record<ListVariant, string> = {
  singly: 'SLL',
  doubly: 'DLL',
  circular: 'CSLL',
  circularDoubly: 'CDLL',
};

export const LIST_VARIANT_IDS: ListVariant[] = ['singly', 'doubly', 'circular', 'circularDoubly'];


const CANONICAL = [12, 7, 25, 3, 18];

/** Valores de la semilla. `n` acota la cantidad (salvo en la semilla de ejemplo). */
export function seedValues(kind: SeedKind, params: ListParams): number[] {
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

export function buildListSeed(variant: ListVariant, kind: SeedKind, params: ListParams): ListModel {
  return fromValues(variant, seedValues(kind, params));
}
