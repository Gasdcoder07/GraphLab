import type { TreeKey, TreeParams, TreeVariant } from './types';
import { TREE_ALGORITHMS } from './registry';

export type SeedKind = 'sorted' | 'random' | 'canonical';

/** Textos de la variante: viven en el diccionario (`t.tree.variants[id]`). */
export interface VariantDefinition {
  id: TreeVariant;
  name: string;
  badge: string;
  title: string;
  description: string;
  formula: string;
}

export const VARIANT_BADGES: Record<TreeVariant, string> = {
  bst: 'BST',
  avl: 'AVL',
  heap: 'HEAP',
  rb: 'RB',
  btree: 'B',
  trie: 'TRIE',
};

/* PRNG determinista (mulberry32): los tests y las semillas son reproducibles. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CANONICAL: Record<Exclude<TreeVariant, 'trie'>, number[]> = {
  bst: [50, 30, 70, 20, 40, 60, 80],
  avl: [10, 20, 30, 40, 50, 25],
  heap: [9, 4, 7, 1, 8, 2],
  rb: [10, 20, 30, 15, 25, 5, 1],
  btree: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
};

const WORD_POOL = [
  'sol', 'solo', 'sofa', 'casa', 'cara', 'carro', 'mesa', 'mano', 'mar', 'marca',
  'luz', 'lunes', 'lobo', 'lago', 'nube', 'nota', 'tren', 'tela', 'tigre', 'taza',
];

const CANONICAL_WORDS = ['sol', 'solo', 'sofa', 'casa', 'cara'];

/** Claves de la semilla. `n` acota la cantidad (salvo en la semilla canónica). */
export function seedKeys(variant: TreeVariant, kind: SeedKind, params: TreeParams): TreeKey[] {
  if (variant === 'trie') {
    if (kind === 'canonical') return [...CANONICAL_WORDS];
    if (kind === 'sorted') return [...WORD_POOL].sort().slice(0, params.n);
    const rand = mulberry32(7);
    const pool = [...WORD_POOL];
    const picked: string[] = [];
    while (picked.length < Math.min(params.n, pool.length)) {
      const i = Math.floor(rand() * pool.length);
      picked.push(pool.splice(i, 1)[0]);
    }
    return picked;
  }
  if (kind === 'canonical') return [...CANONICAL[variant]];
  if (kind === 'sorted') return Array.from({ length: params.n }, (_, i) => (i + 1) * 5);
  const rand = mulberry32(42);
  const used = new Set<number>();
  const keys: number[] = [];
  while (keys.length < params.n) {
    const v = 1 + Math.floor(rand() * 99);
    if (!used.has(v)) {
      used.add(v);
      keys.push(v);
    }
  }
  return keys;
}

/** Construye el modelo de una semilla insertando sus claves (sin trazas). */
export function buildSeed(variant: TreeVariant, kind: SeedKind, params: TreeParams) {
  const algorithm = TREE_ALGORITHMS[variant];
  let model = algorithm.empty(params);
  for (const key of seedKeys(variant, kind, params)) {
    model = algorithm.insert(model, key).model;
  }
  return model;
}
