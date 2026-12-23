import { describe, expect, it } from 'vitest';
import { vertexKey } from '../lib/analysis';
import { memoLayout } from '../lib/memoLayout';
import { QUIZ_BANKS, getQuizBank } from '../lib/quiz/registry';
import { QUIZ_TOPICS, hasQuiz } from '../lib/quiz/topics';
import { graphReducer, initialGraphState } from '../state/graphReducer';

describe('trabajo evitado', () => {
  it('mover un vértice no invalida el análisis; añadir uno, sí', () => {
    const size = { width: 800, height: 600 };
    const state = graphReducer(initialGraphState, { type: 'LOAD_PRESET', presetId: 'simple', size });
    const moved = graphReducer(state, { type: 'MOVE_NODE', id: state.nodes[0].id, x: 99, y: 99 });
    expect(moved.nodes).not.toBe(state.nodes);
    expect(vertexKey(moved.nodes)).toBe(vertexKey(state.nodes));
    expect(moved.edges).toBe(state.edges);
    const added = graphReducer(state, { type: 'ADD_NODE', x: 50, y: 50 });
    expect(vertexKey(added.nodes)).not.toBe(vertexKey(state.nodes));
  });

  it('el layout se calcula una vez por vista y tamaño', () => {
    let calls = 0;
    const layout = memoLayout((_view: object, width: number, height: number) => (calls++, { width, height }));
    const view = {};
    expect(layout(view, 10, 20)).toBe(layout(view, 10, 20));
    expect(calls).toBe(1);
    expect(layout(view, 30, 20)).toEqual({ width: 30, height: 20 });
    layout({}, 30, 20);
    expect(calls).toBe(3);
  });

  it('la lista ligera de temas con evaluación coincide con los bancos', () => {
    expect([...QUIZ_TOPICS].sort()).toEqual(Object.keys(QUIZ_BANKS).sort());
    for (const topic of QUIZ_TOPICS) expect(hasQuiz(topic)).toBe(getQuizBank(topic) !== null);
  });
});
