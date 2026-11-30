import { describe, expect, it } from 'vitest';
import { implicitArray, parenthesis } from '../../lib/trees/representations';
import { heapAlgorithm } from '../../lib/trees/heap';
import { avlAlgorithm } from '../../lib/trees/avl';

describe('representaciones', () => {
  it('el arreglo implícito de un heap coincide con sus elementos', () => {
    let m = heapAlgorithm.empty({ n: 0, heapKind: 'min', t: 2 });
    for (const k of [9, 4, 7, 1]) m = heapAlgorithm.insert(m, k).model;
    expect(implicitArray(heapAlgorithm.toView(m))).toEqual(m.items.map(String));
  });

  it('el arreglo implícito de un BST deja huecos donde falta un hijo', () => {
    let m = avlAlgorithm.empty({ n: 0, heapKind: 'min', t: 2 });
    for (const k of [2, 3]) m = avlAlgorithm.insert(m, k).model;
    // Raíz 2 con hijo derecho 3 y sin izquierdo: la posición 1 queda vacía.
    expect(implicitArray(avlAlgorithm.toView(m))).toEqual(['2', null, '3']);
  });

  it('la notación con paréntesis refleja la forma del árbol', () => {
    let m = avlAlgorithm.empty({ n: 0, heapKind: 'min', t: 2 });
    for (const k of [2, 1, 3]) m = avlAlgorithm.insert(m, k).model;
    expect(parenthesis(avlAlgorithm.toView(m))).toBe('2(1 3)');
  });
});
