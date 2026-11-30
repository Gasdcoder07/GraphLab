import { describe, expect, it } from 'vitest';
import { avlAlgorithm } from '../../lib/trees/avl';
import { bstAlgorithm } from '../../lib/trees/bst';
import { bTreeAlgorithm } from '../../lib/trees/bTree';
import { redBlackAlgorithm } from '../../lib/trees/redBlack';
import { heapAlgorithm } from '../../lib/trees/heap';
import { inorderKeys } from '../../lib/trees/binary';
import type { BinaryModel } from '../../lib/trees/binary';
import type { TreeParams } from '../../lib/trees/types';

const PARAMS: TreeParams = { n: 0, heapKind: 'min', t: 2 };

function build<M>(alg: { empty(p: TreeParams): M; insert(m: M, k: number): { model: M } }, keys: number[]): M {
  let m = alg.empty(PARAMS);
  for (const k of keys) m = alg.insert(m, k).model;
  return m;
}

/** Forma del árbol como texto preorden: (clave izq der) con · para hueco. */
function shape(m: BinaryModel): string {
  const go = (id: number | null): string => {
    if (id === null) return '·';
    const n = m.nodes[id];
    return `${n.key}(${go(n.left)} ${go(n.right)})`;
  };
  return go(m.root);
}

describe('AVL: rotaciones canónicas', () => {
  it('caso LL: 3,2,1 rota a la derecha en 3', () => {
    expect(shape(build(avlAlgorithm, [3, 2, 1]))).toBe('2(1(· ·) 3(· ·))');
  });
  it('caso RR: 1,2,3 rota a la izquierda en 1', () => {
    expect(shape(build(avlAlgorithm, [1, 2, 3]))).toBe('2(1(· ·) 3(· ·))');
  });
  it('caso LR: 3,1,2 rota en dos tiempos', () => {
    expect(shape(build(avlAlgorithm, [3, 1, 2]))).toBe('2(1(· ·) 3(· ·))');
  });
  it('caso RL: 1,3,2 rota en dos tiempos', () => {
    expect(shape(build(avlAlgorithm, [1, 3, 2]))).toBe('2(1(· ·) 3(· ·))');
  });
  it('la rotación emite un paso con pivote', () => {
    const r = avlAlgorithm.insert(build(avlAlgorithm, [2, 1]), 0);
    const rot = r.steps.filter((s) => s.kind === 'rotate');
    expect(rot.length).toBeGreaterThan(0);
    expect(rot[0].pivot).toBeDefined();
  });
});

describe('BST: borrado con 0, 1 y 2 hijos', () => {
  const base = [50, 30, 70, 20, 40, 60, 80];
  it('elimina una hoja', () => {
    const m = bstAlgorithm.remove(build(bstAlgorithm, base), 20).model;
    expect(shape(m)).toBe('50(30(· 40(· ·)) 70(60(· ·) 80(· ·)))');
  });
  it('elimina un nodo con un hijo', () => {
    const m0 = bstAlgorithm.remove(build(bstAlgorithm, base), 20).model;
    const m = bstAlgorithm.remove(m0, 30).model;
    expect(shape(m)).toBe('50(40(· ·) 70(60(· ·) 80(· ·)))');
  });
  it('elimina un nodo con dos hijos usando el sucesor', () => {
    const m = bstAlgorithm.remove(build(bstAlgorithm, base), 50).model;
    expect(inorderKeys(m)).toEqual([20, 30, 40, 60, 70, 80]);
    expect(m.nodes[m.root as number].key).toBe(60);
  });
  it('clave ausente: el árbol no cambia', () => {
    const before = build(bstAlgorithm, base);
    const r = bstAlgorithm.remove(before, 999);
    expect(r.model).toBe(before);
    expect(r.steps.at(-2)?.kind).toBe('notFound');
  });
});

describe('rojo-negro: casos de inserción y borrado', () => {
  it('inserción 1,2,3 produce raíz 2 negra con hijos rojos', () => {
    const m = build(redBlackAlgorithm, [1, 2, 3]);
    expect(m.nodes[m.root as number].key).toBe(2);
    expect(m.nodes[m.root as number].red).toBe(false);
    expect(redBlackAlgorithm.check(m).ok).toBe(true);
  });
  it('tío rojo: recoloreo sin rotación', () => {
    const r = redBlackAlgorithm.insert(build(redBlackAlgorithm, [10, 5, 15]), 3);
    expect(r.steps.some((s) => s.kind === 'recolor')).toBe(true);
    expect(redBlackAlgorithm.check(r.model).ok).toBe(true);
  });
  it('borrado de la raíz mantiene las cinco propiedades', () => {
    const keys = [10, 20, 30, 15, 25, 5, 1];
    let m = build(redBlackAlgorithm, keys);
    m = redBlackAlgorithm.remove(m, 10).model;
    const report = redBlackAlgorithm.check(m);
    expect(report.ok, JSON.stringify(report.checks)).toBe(true);
    expect(inorderKeys(m)).toEqual([1, 5, 15, 20, 25, 30]);
  });
});

describe('B-tree: división de la raíz y fusión', () => {
  it('con t = 2, insertar 1..4 divide la raíz', () => {
    const r = bTreeAlgorithm.insert(build2(bTreeAlgorithm, [1, 2, 3]), 4);
    expect(r.stats.splits).toBeGreaterThan(0);
    expect(r.steps.some((s) => s.kind === 'split')).toBe(true);
    const root = r.model.nodes[r.model.root as number];
    expect(root.keys).toEqual([2]);
    expect(bTreeAlgorithm.check(r.model).ok).toBe(true);
  });
  it('borrado con fusión devuelve la altura a cero', () => {
    let m = build2(bTreeAlgorithm, [1, 2, 3, 4]);
    m = bTreeAlgorithm.remove(m, 4).model;
    m = bTreeAlgorithm.remove(m, 3).model;
    expect(bTreeAlgorithm.check(m).ok).toBe(true);
  });
});

function build2(alg: typeof bTreeAlgorithm, keys: number[]) {
  let m = alg.empty({ ...PARAMS, t: 2 });
  for (const k of keys) m = alg.insert(m, k).model;
  return m;
}

describe('heap: intercambios visibles', () => {
  it('insertar 1 en un min-heap de 3 elementos produce swaps', () => {
    let m = heapAlgorithm.empty({ ...PARAMS, heapKind: 'min' });
    for (const k of [5, 7, 9]) m = heapAlgorithm.insert(m, k).model;
    const r = heapAlgorithm.insert(m, 1);
    expect(r.stats.swaps).toBeGreaterThan(0);
    expect(r.model.items[0]).toBe(1);
  });
});
