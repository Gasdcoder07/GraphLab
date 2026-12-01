import { mulberry32 } from '../trees/seeds';
import { fromValues } from './ops';
import type { ListModel, ListParams, ListVariant } from './types';

export type SeedKind = 'sorted' | 'random' | 'canonical';

export interface ListVariantDefinition {
  id: ListVariant;
  name: string;
  badge: string;
  title: string;
  description: string;
  formula: string;
}

export const LIST_VARIANTS: ListVariantDefinition[] = [
  {
    id: 'singly',
    name: 'Lista simple',
    badge: 'SLL',
    title: 'Un puntero por nodo',
    description: 'Cada nodo guarda un valor y un puntero next al siguiente. El último apunta a NULL; solo se recorre hacia adelante.',
    formula: 'nodo = ⟨valor, next⟩ · tail.next = NULL',
  },
  {
    id: 'doubly',
    name: 'Lista doble',
    badge: 'DLL',
    title: 'Enlaces en ambos sentidos',
    description: 'Cada nodo enlaza con el siguiente y con el anterior: se recorre en los dos sentidos y se elimina sin buscar el previo.',
    formula: '∀x: next(x).prev = x · head.prev = NULL',
  },
  {
    id: 'circular',
    name: 'Circular simple',
    badge: 'CSLL',
    title: 'Ciclo de punteros next',
    description: 'Como la lista simple, pero el último nodo apunta de nuevo a head. Ningún next es NULL si la lista no está vacía.',
    formula: 'tail.next = head',
  },
  {
    id: 'circularDoubly',
    name: 'Circular doble',
    badge: 'CDLL',
    title: 'Ciclo en ambos sentidos',
    description: 'Lista doble cerrada: tail.next es head y head.prev es tail. Desde cualquier nodo se alcanza cualquier otro en ambos sentidos.',
    formula: 'tail.next = head · head.prev = tail',
  },
];

export const LIST_VARIANT_IDS: ListVariant[] = LIST_VARIANTS.map((v) => v.id);

export function getListVariant(id: ListVariant): ListVariantDefinition {
  return LIST_VARIANTS.find((v) => v.id === id) ?? LIST_VARIANTS[0];
}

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
