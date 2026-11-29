import { describe, expect, it } from 'vitest';
import {
  graphReducer,
  initialGraphState,
  MAX_PARALLEL_EDGES,
} from '../state/graphReducer';
import type { GraphState } from '../types';

function withNodes(count: number, directed = false): GraphState {
  let state: GraphState = { ...initialGraphState, directed };
  for (let i = 0; i < count; i++) {
    state = graphReducer(state, { type: 'ADD_NODE', x: i * 10, y: 0 });
  }
  return state;
}

describe('graphReducer · edición desde matrices', () => {
  it('SET_ADJACENCY agrega y quita aristas paralelas hasta el valor pedido', () => {
    let state = withNodes(2);
    state = graphReducer(state, { type: 'SET_ADJACENCY', u: 1, v: 2, count: 3 });
    expect(state.edges).toHaveLength(3);
    state = graphReducer(state, { type: 'SET_ADJACENCY', u: 2, v: 1, count: 1 });
    expect(state.edges).toHaveLength(1);
    state = graphReducer(state, { type: 'SET_ADJACENCY', u: 1, v: 2, count: 0 });
    expect(state.edges).toHaveLength(0);
  });

  it('SET_ADJACENCY respeta la orientación en un digrafo', () => {
    let state = withNodes(2, true);
    state = graphReducer(state, { type: 'SET_ADJACENCY', u: 1, v: 2, count: 1 });
    state = graphReducer(state, { type: 'SET_ADJACENCY', u: 2, v: 1, count: 2 });
    expect(state.edges.filter((e) => e.u === 1 && e.v === 2)).toHaveLength(1);
    expect(state.edges.filter((e) => e.u === 2 && e.v === 1)).toHaveLength(2);
  });

  it('SET_ADJACENCY acota el valor y crea bucles en la diagonal', () => {
    let state = withNodes(1);
    state = graphReducer(state, { type: 'SET_ADJACENCY', u: 1, v: 1, count: 99 });
    expect(state.edges).toHaveLength(MAX_PARALLEL_EDGES);
    expect(state.edges.every((e) => e.u === 1 && e.v === 1)).toBe(true);
    state = graphReducer(state, { type: 'SET_ADJACENCY', u: 1, v: 1, count: -4 });
    expect(state.edges).toHaveLength(0);
  });

  it('SET_EDGE_ENDPOINTS reconecta una arista existente', () => {
    let state = withNodes(3);
    state = graphReducer(state, { type: 'ADD_EDGE', u: 1, v: 2 });
    const id = state.edges[0].id;
    state = graphReducer(state, { type: 'SET_EDGE_ENDPOINTS', id, u: 1, v: 3 });
    expect(state.edges[0]).toEqual({ id, u: 1, v: 3 });
    const same = graphReducer(state, { type: 'SET_EDGE_ENDPOINTS', id, u: 1, v: 42 });
    expect(same).toBe(state);
  });

  it('las ediciones son no-op en la vista complemento', () => {
    let state = withNodes(3);
    state = graphReducer(state, { type: 'TOGGLE_COMPLEMENT' });
    const before = state;
    state = graphReducer(state, { type: 'SET_ADJACENCY', u: 1, v: 2, count: 0 });
    state = graphReducer(state, {
      type: 'SET_EDGE_ENDPOINTS',
      id: state.edges[0].id,
      u: 1,
      v: 1,
    });
    expect(state).toBe(before);
  });
});
