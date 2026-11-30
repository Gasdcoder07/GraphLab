import type { TreeKey, TreeParams, TreeVariant } from './types';
import { TREE_ALGORITHMS } from './registry';

export type SeedKind = 'sorted' | 'random' | 'canonical';

export interface VariantDefinition {
  id: TreeVariant;
  name: string;
  badge: string;
  title: string;
  description: string;
  formula: string;
}

export const VARIANTS: VariantDefinition[] = [
  {
    id: 'bst',
    name: 'Árbol binario de búsqueda',
    badge: 'BST',
    title: 'Búsqueda ordenada por nodo',
    description:
      'Cada nodo guarda una clave; las menores van a la izquierda y las mayores a la derecha. No garantiza altura acotada.',
    formula: '∀x: clave(izq(x)) < clave(x) < clave(der(x))',
  },
  {
    id: 'avl',
    name: 'Árbol AVL',
    badge: 'AVL',
    title: 'BST con equilibrio estricto',
    description:
      'Para cada nodo, la diferencia de alturas entre subárboles no supera 1. Las rotaciones LL, RR, LR y RL restauran el equilibrio.',
    formula: 'bf(x) = h(izq) − h(der) ∈ {−1, 0, 1}',
  },
  {
    id: 'heap',
    name: 'Heap binario',
    badge: 'HEAP',
    title: 'Montículo sobre arreglo',
    description:
      'Árbol binario completo en arreglo: el padre siempre domina a sus hijos según min o max. Hijos de i en 2i+1 y 2i+2.',
    formula: 'A[padre(i)] ≤ A[i]  (min)  ·  A[padre(i)] ≥ A[i]  (max)',
  },
  {
    id: 'rb',
    name: 'Rojo-negro',
    badge: 'RB',
    title: 'BST con colores y cinco propiedades',
    description:
      'Cada nodo es rojo o negro. La raíz es negra, no hay dos rojos seguidos y todos los caminos a una hoja NIL tienen la misma altura negra.',
    formula: 'h(x) ≤ 2 · log₂(n + 1)  ·  altura negra uniforme',
  },
  {
    id: 'btree',
    name: 'B-tree',
    badge: 'B',
    title: 'Árbol de búsqueda multivía',
    description:
      'Nodos con varias claves y varios hijos, siempre con hojas al mismo nivel. El orden mínimo t fija la ocupación de cada nodo.',
    formula: 'nodo no raíz: t − 1 ≤ #claves ≤ 2t − 1',
  },
  {
    id: 'trie',
    name: 'Trie',
    badge: 'TRIE',
    title: 'Árbol de prefijos',
    description:
      'Cada arista lleva un carácter y cada camino desde la raíz forma un prefijo. Un nodo terminal marca el fin de una palabra.',
    formula: 'palabra(v) = rótulos de la raíz a v, si v es terminal',
  },
];

export function getVariant(id: TreeVariant): VariantDefinition {
  return VARIANTS.find((v) => v.id === id) ?? VARIANTS[0];
}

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
