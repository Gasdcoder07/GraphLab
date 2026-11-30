import { describe, expect, it } from 'vitest';
import { TREE_ALGORITHMS } from '../../lib/trees/registry';
import { mulberry32 } from '../../lib/trees/seeds';
import { inorderKeys } from '../../lib/trees/binary';
import { trieWords } from '../../lib/trees/trie';
import type { TreeKey, TreeParams } from '../../lib/trees/types';

const PARAMS: TreeParams = { n: 0, heapKind: 'min', t: 2 };

/** Secuencia pseudoaleatoria determinista de operaciones numéricas (insertar / eliminar). */
function numericOps(seed: number, count: number, range: number) {
  const rand = mulberry32(seed);
  const ops: { op: 'insert' | 'remove' | 'search'; key: number }[] = [];
  for (let i = 0; i < count; i += 1) {
    const r = rand();
    const key = 1 + Math.floor(rand() * range);
    ops.push({ op: r < 0.6 ? 'insert' : r < 0.85 ? 'remove' : 'search', key });
  }
  return ops;
}

describe.each(['bst', 'avl', 'rb'] as const)('%s: invariantes tras cada operación', (variant) => {
  it('mantiene orden, equilibrio y colores sobre 250 operaciones mezcladas', () => {
    const alg = TREE_ALGORITHMS[variant];
    let model = alg.empty(PARAMS);
    const reference = new Set<number>();
    for (const { op, key } of numericOps(11, 250, 60)) {
      if (op === 'insert') {
        model = alg.insert(model, key).model;
        reference.add(key);
      } else if (op === 'remove') {
        model = alg.remove(model, key).model;
        reference.delete(key);
      } else {
        const before = JSON.stringify(model);
        alg.search(model, key);
        expect(JSON.stringify(model)).toBe(before);
      }
      const report = alg.check(model);
      expect(report.ok, JSON.stringify(report.checks)).toBe(true);
      expect(inorderKeys(model)).toEqual([...reference].sort((a, b) => a - b));
    }
  });

  it('mantiene la altura acotada en secuencias ordenadas de 64 claves', () => {
    const alg = TREE_ALGORITHMS[variant];
    let model = alg.empty(PARAMS);
    for (let k = 1; k <= 64; k += 1) model = alg.insert(model, k).model;
    const view = alg.toView(model);
    const maxDepth = (id: number | null, d: number): number =>
      id === null ? d - 1 : Math.max(maxDepth(view.nodes[id].children[0], d + 1), maxDepth(view.nodes[id].children[1], d + 1));
    const h = maxDepth(view.rootId, 0);
    if (variant === 'bst') expect(h).toBe(63);
    else expect(h).toBeLessThanOrEqual(2 * Math.log2(65));
  });
});

describe('heap: propiedad de montículo', () => {
  it.each(['min', 'max'] as const)('%s-heap tras insertar y extraer', (kind) => {
    const alg = TREE_ALGORITHMS.heap;
    let model = alg.empty({ ...PARAMS, heapKind: kind });
    const rand = mulberry32(5);
    const reference: number[] = [];
    for (let i = 0; i < 120; i += 1) {
      if (rand() < 0.7 || reference.length === 0) {
        const key = 1 + Math.floor(rand() * 500);
        model = alg.insert(model, key).model;
        reference.push(key);
      } else {
        const expected = kind === 'min' ? Math.min(...reference) : Math.max(...reference);
        const r = alg.remove(model, 0);
        expect(model.items[0]).toBe(expected);
        model = r.model;
        reference.splice(reference.indexOf(expected), 1);
      }
      expect(alg.check(model).ok).toBe(true);
      expect(model.items.length).toBe(reference.length);
    }
  });
});

describe('btree: ocupación, niveles y orden', () => {
  it.each([2, 3, 4])('orden t = %i sobre 200 operaciones', (t) => {
    const alg = TREE_ALGORITHMS.btree;
    let model = alg.empty({ ...PARAMS, t });
    const reference = new Set<number>();
    for (const { op, key } of numericOps(23 + t, 200, 80)) {
      if (op === 'insert') {
        model = alg.insert(model, key).model;
        reference.add(key);
      } else if (op === 'remove') {
        model = alg.remove(model, key).model;
        reference.delete(key);
      } else {
        alg.search(model, key);
      }
      const report = alg.check(model);
      expect(report.ok, JSON.stringify(report.checks)).toBe(true);
    }
    const keys: number[] = [];
    const walk = (id: number) => {
      const n = model.nodes[id];
      n.children.forEach((c: number, i: number) => {
        walk(c);
        if (i < n.keys.length) keys.push(n.keys[i]);
      });
      if (n.children.length === 0) keys.push(...n.keys);
    };
    if (model.root !== null) walk(model.root);
    expect(keys).toEqual([...reference].sort((a, b) => a - b));
  });
});

describe('trie: palabras recuperables', () => {
  it('inserta, busca y elimina con poda sin dejar hojas no terminales', () => {
    const alg = TREE_ALGORITHMS.trie;
    const pool = ['sol', 'solo', 'sofa', 'casa', 'cara', 'carro', 'mesa', 'mar', 'marca', 'mano', 'tren', 'tigre'];
    let model = alg.empty(PARAMS);
    const reference = new Set<string>();
    const rand = mulberry32(3);
    for (let i = 0; i < 200; i += 1) {
      const word = pool[Math.floor(rand() * pool.length)];
      const r = rand();
      if (r < 0.55) {
        model = alg.insert(model, word).model;
        reference.add(word);
      } else if (r < 0.85) {
        model = alg.remove(model, word).model;
        reference.delete(word);
      } else {
        const found = alg.search(model, word).steps.at(-2)?.kind === 'found';
        expect(found).toBe(reference.has(word));
      }
      expect(alg.check(model).ok).toBe(true);
      expect(trieWords(model)).toEqual([...reference].sort());
    }
  });

  it('rechaza palabras con mayúsculas, dígitos o más de 12 letras', () => {
    const alg = TREE_ALGORITHMS.trie;
    const model = alg.empty(PARAMS);
    expect(() => alg.insert(model, 'Sol')).toThrow();
    expect(() => alg.insert(model, 'a1')).toThrow();
    expect(() => alg.insert(model, 'abcdefghijklm')).toThrow();
  });
});

/** Compatibilidad de tipos: los algoritmos numéricos rechazan palabras. */
describe('claves por variante', () => {
  it('los binarios rechazan palabras', () => {
    const bad: TreeKey = 'x';
    expect(() => TREE_ALGORITHMS.bst.insert(TREE_ALGORITHMS.bst.empty(PARAMS), bad)).toThrow();
  });
});
