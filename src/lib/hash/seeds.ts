import { mulberry32 } from '../trees/seeds';
import { fromKeys } from './ops';
import type { HashModel, HashParams, HashVariant } from './types';
import { isOpen, MAX_CHAIN_KEYS } from './types';

export type HashSeedKind = 'canonical' | 'random' | 'collisions';

/** Textos de la variante: viven en el diccionario (`t.hash.variants.items[id]`). */
export interface HashVariantDefinition {
  id: HashVariant;
  name: string;
  badge: string;
  title: string;
  description: string;
}

export const HASH_VARIANT_BADGES: Record<HashVariant, string> = {
  chaining: 'CH',
  linear: 'LP',
  quadratic: 'QP',
  double: 'DH',
};

export const HASH_VARIANT_IDS: HashVariant[] = ['chaining', 'linear', 'quadratic', 'double'];

/** Con m = 11: tres claves en 0 y tres en 5, para ver colisiones desde el primer momento. */
const CANONICAL = [22, 33, 5, 16, 27, 9, 44];

/** Claves de la semilla para capacidad `m`; `n` acota la cantidad (salvo en la de ejemplo). */
export function seedKeys(kind: HashSeedKind, params: HashParams): number[] {
  if (kind === 'canonical') return [...CANONICAL];
  if (kind === 'collisions') return Array.from({ length: params.n }, (_, i) => 3 + i * params.m);
  const rand = mulberry32(42);
  const used = new Set<number>();
  const keys: number[] = [];
  while (keys.length < params.n) {
    const k = 1 + Math.floor(rand() * 99);
    if (!used.has(k)) {
      used.add(k);
      keys.push(k);
    }
  }
  return keys;
}

/** Claves que admite la semilla: en abierto se deja libre al menos una casilla. */
export const seedLimit = (variant: HashVariant, m: number): number => (isOpen(variant) ? m - 1 : MAX_CHAIN_KEYS);

export function buildHashSeed(variant: HashVariant, kind: HashSeedKind, params: HashParams): HashModel {
  const keys = seedKeys(kind, params).slice(0, seedLimit(variant, params.m));
  return fromKeys(variant, params.m, keys);
}
