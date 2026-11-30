import { describe, expect, it } from 'vitest';
import { layoutTree } from '../../lib/trees/layout';
import { TREE_ALGORITHMS, TREE_VARIANTS } from '../../lib/trees/registry';
import { buildSeed } from '../../lib/trees/seeds';
import type { TreeView } from '../../lib/trees/types';

describe('layoutTree', () => {
  it('vacío: sin posiciones', () => {
    expect(layoutTree({ rootId: null, nodes: {} }).positions).toEqual({});
  });

  it.each(TREE_VARIANTS)('%s: coordenadas en [0,1] y sin solapes por nivel', (variant) => {
    const alg = TREE_ALGORITHMS[variant];
    const model =
      variant === 'trie'
        ? buildSeed('trie', 'canonical', { n: 5, heapKind: 'min', t: 2 })
        : buildSeed(variant, 'random', { n: 18, heapKind: 'min', t: 3 });
    const view: TreeView = alg.toView(model);
    const layout = layoutTree(view);
    const byLevel = new Map<number, number[]>();
    for (const id of Object.keys(layout.positions)) {
      const p = layout.positions[Number(id)];
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(1);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(1);
      const list = byLevel.get(p.y) ?? [];
      list.push(p.x);
      byLevel.set(p.y, list);
    }
    // Los nodos de un mismo nivel quedan en posiciones distintas.
    for (const xs of byLevel.values()) {
      expect(new Set(xs).size).toBe(xs.length);
    }
  });
});
