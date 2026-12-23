import { describe, expect, it } from 'vitest';
import { analyzeTree } from '../../lib/trees/analysis';
import { createLessonTreeState } from '../../state/treeReducer';
import { TREE_ALGORITHMS } from '../../lib/trees/registry';
import type { TreeVariant } from '../../lib/trees/types';
import type { SeedKind } from '../../lib/trees/seeds';

const analyze = (variant: TreeVariant, seed: SeedKind) => {
  const state = createLessonTreeState({ lab: 'tree', variant, seed });
  const view = TREE_ALGORITHMS[variant].toView(state.models[variant] as never);
  return { view, analysis: analyzeTree(view, variant) };
};

describe('altura en aristas (DESIGN.md VII, hoja = 0)', () => {
  it('no cuenta los huecos null: BST de ejemplo h = 2, cadena ordenada h = n − 1 = 6', () => {
    expect(analyze('bst', 'canonical').analysis.height).toBe(2);
    expect(analyze('bst', 'sorted').analysis.height).toBe(6);
  });

  for (const variant of ['bst', 'avl', 'rb'] as const) {
    for (const seed of ['canonical', 'sorted', 'random'] as const) {
      it(`${variant} · ${seed}: respeta la cota y coincide con el rótulo de la raíz`, () => {
        const { view, analysis } = analyze(variant, seed);
        expect(analysis.height).toBeGreaterThanOrEqual(analysis.bound!.low);
        expect(analysis.height).toBeLessThanOrEqual(analysis.bound!.high);
        expect(view.nodes[view.rootId!].height).toBe(analysis.height);
        for (const node of Object.values(view.nodes)) {
          if (node.children.every((child) => child === null)) expect(node.height).toBe(0);
        }
      });
    }
  }
});
