import { describe, expect, it } from 'vitest';
import { createInitialTreeState, treeReducer } from '../../state/treeReducer';
import type { TreeState } from '../../state/treeReducer';

const start = (): TreeState => createInitialTreeState();

describe('treeReducer', () => {
  it('cambiar de variante conserva el árbol de cada una', () => {
    let s = treeReducer(start(), { type: 'RUN_OP', op: 'insert', key: 99 });
    const bst = s.models.bst;
    s = treeReducer(s, { type: 'SET_VARIANT', variant: 'avl' });
    s = treeReducer(s, { type: 'RUN_OP', op: 'insert', key: 5 });
    s = treeReducer(s, { type: 'SET_VARIANT', variant: 'bst' });
    expect(s.models.bst).toBe(bst);
  });

  it('deshacer restaura el modelo previo', () => {
    const s0 = start();
    const s1 = treeReducer(s0, { type: 'RUN_OP', op: 'insert', key: 1000 - 1 });
    expect(s1.models.bst).not.toBe(s0.models.bst);
    const s2 = treeReducer(s1, { type: 'UNDO' });
    expect(s2.models.bst).toBe(s0.models.bst);
    expect(s2.trace).toBeNull();
  });

  it('STEP_* permanece acotado a la traza', () => {
    let s = treeReducer(start(), { type: 'RUN_OP', op: 'search', key: 1 });
    const last = (s.trace?.steps.length ?? 1) - 1;
    s = treeReducer(s, { type: 'STEP_TO', index: 999 });
    expect(s.stepIndex).toBe(last);
    s = treeReducer(s, { type: 'STEP_NEXT' });
    expect(s.stepIndex).toBe(last);
    s = treeReducer(s, { type: 'STEP_TO', index: -4 });
    expect(s.stepIndex).toBe(0);
    s = treeReducer(s, { type: 'STEP_PREV' });
    expect(s.stepIndex).toBe(0);
  });

  it('buscar no altera el modelo ni la historia', () => {
    const s0 = start();
    const s1 = treeReducer(s0, { type: 'RUN_OP', op: 'search', key: 50 });
    expect(s1.models.bst).toBe(s0.models.bst);
    expect(s1.history.bst).toHaveLength(0);
  });

  it('una clave repetida deja el modelo intacto y no entra en la historia', () => {
    const s0 = start();
    const s1 = treeReducer(s0, { type: 'RUN_OP', op: 'insert', key: 50 });
    expect(s1.models.bst).toBe(s0.models.bst);
    expect(s1.history.bst).toHaveLength(0);
    expect(s1.trace?.steps.some((st) => st.kind === 'found')).toBe(true);
  });

  it('una operación inválida informa sin tocar el árbol', () => {
    const s0 = treeReducer(start(), { type: 'SET_VARIANT', variant: 'trie' });
    const s1 = treeReducer(s0, { type: 'RUN_OP', op: 'insert', key: 'Casa' });
    expect(s1.notice).toBeTruthy();
    expect(s1.models.trie).toBe(s0.models.trie);
  });

  it('la reproducción se detiene al llegar al último paso', () => {
    let s = treeReducer(start(), { type: 'RUN_OP', op: 'insert', key: 7 });
    s = treeReducer(s, { type: 'SET_PLAYING', playing: true });
    const last = (s.trace?.steps.length ?? 1) - 1;
    s = treeReducer(s, { type: 'STEP_TO', index: last });
    expect(s.playing).toBe(false);
  });

  it('deshacer no admite nada si no hay historia', () => {
    const s0 = start();
    expect(treeReducer(s0, { type: 'UNDO' })).toBe(s0);
  });
});
