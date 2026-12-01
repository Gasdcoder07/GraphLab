import { describe, expect, it } from 'vitest';
import { bfsEdges, pathTo, pickedText, prefixOf, subtreeOf } from '../../lib/trees/pick';
import type { TreeView } from '../../lib/trees/types';

/* Trie con «a», «al» y «b»: 0 →a 1 →l 2, 0 →b 3. */
const trie: TreeView = {
  rootId: 0,
  nodes: {
    0: { id: 0, keys: [], children: [1, 3], edgeLabels: ['a', 'b'] },
    1: { id: 1, keys: [], children: [2], edgeLabels: ['l'], mark: 'terminal' },
    2: { id: 2, keys: [], children: [], edgeLabels: [], mark: 'terminal' },
    3: { id: 3, keys: [], children: [], edgeLabels: [], mark: 'terminal' },
  },
};

/* BST 5 → (3, 8), 8 → (null, 9). */
const bst: TreeView = {
  rootId: 10,
  nodes: {
    10: { id: 10, keys: ['5'], children: [11, 12] },
    11: { id: 11, keys: ['3'], children: [null, null] },
    12: { id: 12, keys: ['8'], children: [null, 13] },
    13: { id: 13, keys: ['9'], children: [null, null] },
  },
};

describe('pick', () => {
  it('prefixOf: concatena las etiquetas desde la raíz; la raíz ε es vacía', () => {
    expect(prefixOf(trie, 0)).toBe('');
    expect(prefixOf(trie, 1)).toBe('a');
    expect(prefixOf(trie, 2)).toBe('al');
    expect(prefixOf(trie, 3)).toBe('b');
  });

  it('pathTo y subtreeOf', () => {
    expect(pathTo(bst, 13)).toEqual([10, 12, 13]);
    expect(pathTo(bst, 99)).toEqual([]);
    expect([...subtreeOf(bst, 12)].sort()).toEqual([12, 13]);
  });

  it('bfsEdges: orden por niveles desde el nodo indicado', () => {
    expect(bfsEdges(bst)).toEqual([[10, 11], [10, 12], [12, 13]]);
    expect(bfsEdges(bst, 12)).toEqual([[12, 13]]);
  });

  it('pickedText: clave del nodo, celda del B-tree y prefijo del trie', () => {
    expect(pickedText(bst, 'bst', 12)).toBe('8');
    const btree: TreeView = { rootId: 0, nodes: { 0: { id: 0, keys: ['4', '7', '9'], children: [] } } };
    expect(pickedText(btree, 'btree', 0, 1)).toBe('7');
    expect(pickedText(trie, 'trie', 2)).toBe('al');
  });
});
