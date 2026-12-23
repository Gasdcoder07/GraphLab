import { describe, expect, it } from 'vitest';
import { bfsTrace, buildAdjacencyList, dfsTrace } from '../lib/graphSearch';
import { graphReducer, initialGraphState } from '../state/graphReducer';
import type { GraphEdge, GraphNode, GraphState } from '../types';

const node = (id: number): GraphNode => ({ id, label: `v${id}`, x: 0, y: 0, partition: null });
const edge = (id: number, u: number, v: number): GraphEdge => ({ id, u, v });

/*
 *   1 — 2 — 4
 *   |   |
 *   3 ——┘      5 (aislado)
 */
const NODES = [1, 2, 3, 4, 5].map(node);
const EDGES = [edge(1, 1, 2), edge(2, 1, 3), edge(3, 2, 3), edge(4, 2, 4)];

const last = <T,>(items: T[]) => items[items.length - 1];

describe('lista de adyacencia', () => {
  it('ordena los vecinos por vértice y repite aristas paralelas', () => {
    const list = buildAdjacencyList(NODES, [...EDGES, edge(5, 2, 1)], false);
    expect(list.get(1)!.map((e) => e.to)).toEqual([2, 2, 3]);
    expect(list.get(2)!.map((e) => e.to)).toEqual([1, 1, 3, 4]);
    expect(list.get(5)).toEqual([]);
  });

  it('en un digrafo solo guarda sucesores y un bucle aparece una vez', () => {
    const list = buildAdjacencyList(NODES, [edge(1, 1, 2), edge(2, 3, 1), edge(3, 2, 2)], true);
    expect(list.get(1)!.map((e) => e.to)).toEqual([2]);
    expect(list.get(2)!.map((e) => e.to)).toEqual([2]);
    expect(list.get(3)!.map((e) => e.to)).toEqual([1]);
    const total = [...list.values()].reduce((sum, entries) => sum + entries.length, 0);
    expect(total).toBe(3);
  });

  it('en un grafo no dirigido tiene 2|E| entradas sin bucles', () => {
    const list = buildAdjacencyList(NODES, EDGES, false);
    const total = [...list.values()].reduce((sum, entries) => sum + entries.length, 0);
    expect(total).toBe(2 * EDGES.length);
  });
});

describe('BFS', () => {
  const trace = bfsTrace(NODES, EDGES, false, 1)!;

  it('visita por niveles y calcula distancias', () => {
    expect(trace.order).toEqual([1, 2, 3, 4]);
    expect(last(trace.steps).depth).toEqual({ 1: 0, 2: 1, 3: 1, 4: 2 });
    expect(trace.parent).toEqual({ 1: null, 2: 1, 3: 1, 4: 2 });
    expect(trace.unreached).toBe(1);
  });

  it('el árbol tiene |alcanzados| − 1 aristas y la cola termina vacía', () => {
    const final = last(trace.steps);
    expect(final.treeEdges).toHaveLength(trace.order.length - 1);
    expect(final.frontier).toEqual([]);
    expect(final.current).toBeNull();
    expect([...final.finished].sort()).toEqual([1, 2, 3, 4]);
    expect(final.message.id).toBe('gsDone');
  });

  it('cada arista de cada vértice alcanzado se examina una vez por extremo', () => {
    const examined = trace.steps.filter((step) => step.edge !== null).length;
    expect(examined).toBe(2 * EDGES.length);
  });

  it('la cola es FIFO: el desencolado es siempre el frente anterior', () => {
    for (let i = 1; i < trace.steps.length; i++) {
      const step = trace.steps[i];
      if (step.message.id !== 'gsDequeue') continue;
      expect(trace.steps[i - 1].frontier[0]).toBe(step.current);
    }
  });

  it('respeta la dirección en un digrafo', () => {
    const directed = bfsTrace(NODES, [edge(1, 2, 1), edge(2, 1, 3)], true, 1)!;
    expect(directed.order).toEqual([1, 3]);
  });

  it('origen inexistente: sin traza', () => {
    expect(bfsTrace(NODES, EDGES, false, 99)).toBeNull();
  });
});

describe('DFS', () => {
  const trace = dfsTrace(NODES, EDGES, false, 1)!;

  it('desciende antes de ensanchar', () => {
    expect(trace.order).toEqual([1, 2, 3, 4]);
    expect(trace.parent).toEqual({ 1: null, 2: 1, 3: 2, 4: 2 });
  });

  it('tiempos de descubrimiento y fin anidados (teorema del paréntesis)', () => {
    const { discoveredAt: d, finishedAt: f } = last(trace.steps);
    expect(d).toEqual({ 1: 1, 2: 2, 3: 3, 4: 5 });
    expect(f).toEqual({ 3: 4, 4: 6, 2: 7, 1: 8 });
    for (const [child, parent] of Object.entries(trace.parent)) {
      if (parent === null) continue;
      const c = Number(child);
      expect(d[parent] < d[c] && f[c] < f[parent]).toBe(true);
    }
  });

  it('la pila es el camino desde el origen hasta el vértice actual', () => {
    for (const step of trace.steps) {
      if (step.current === null) continue;
      if (step.message.id === 'gsFinish' || step.message.id === 'gsFinishRoot') {
        /* Al terminar, el vértice ya salió de la pila: su tope es el padre. */
        expect(step.finished).toContain(step.current);
        expect(step.frontier).not.toContain(step.current);
        if (step.frontier.length > 0) expect(last(step.frontier)).toBe(trace.parent[step.current]);
        continue;
      }
      expect(last(step.frontier)).toBe(step.current);
      for (let i = 1; i < step.frontier.length; i++) {
        expect(trace.parent[step.frontier[i]]).toBe(step.frontier[i - 1]);
      }
    }
  });

  it('no reexamina la arista por la que llegó al vértice', () => {
    const examined = trace.steps.filter((step) => step.edge !== null).length;
    /* 2|E| examinadas menos las 3 aristas del árbol vistas desde el hijo. */
    expect(examined).toBe(2 * EDGES.length - 3);
  });

  it('una arista paralela hacia el padre sí se examina', () => {
    const multi = dfsTrace(NODES, [edge(1, 1, 2), edge(2, 1, 2)], false, 1)!;
    expect(multi.steps.filter((s) => s.message.id === 'gsSeen')).toHaveLength(2);
  });
});

describe('graphReducer · recorridos', () => {
  const base: GraphState = { ...initialGraphState, nodes: NODES, edges: EDGES, nextNodeId: 6, nextEdgeId: 5 };

  it('RUN_SEARCH guarda la traza y reproduce si se anima', () => {
    const state = graphReducer(base, { type: 'RUN_SEARCH', kind: 'dfs', start: 1, animate: true });
    expect(state.searchKind).toBe('dfs');
    expect(state.search?.trace.kind).toBe('dfs');
    expect(state.search?.index).toBe(0);
    expect(state.search?.playing).toBe(true);
  });

  it('los pasos se acotan y la reproducción se detiene al final', () => {
    let state = graphReducer(base, { type: 'RUN_SEARCH', kind: 'bfs', start: 1, animate: true });
    const total = state.search!.trace.steps.length;
    state = graphReducer(state, { type: 'SEARCH_STEP_TO', index: total + 10 });
    expect(state.search?.index).toBe(total - 1);
    state = graphReducer(state, { type: 'SEARCH_PLAYING', playing: true });
    expect(state.search?.index).toBe(0);
    state = graphReducer(state, { type: 'SEARCH_STEP_TO', index: total - 2 });
    state = graphReducer(state, { type: 'SEARCH_PLAYING', playing: true });
    state = graphReducer(state, { type: 'SEARCH_STEP_NEXT' });
    expect(state.search?.playing).toBe(false);
  });

  it('cambiar la estructura descarta la traza; mover un vértice no', () => {
    const running = graphReducer(base, { type: 'RUN_SEARCH', kind: 'bfs', start: 1, animate: false });
    expect(graphReducer(running, { type: 'MOVE_NODE', id: 1, x: 5, y: 5 }).search).not.toBeNull();
    expect(graphReducer(running, { type: 'ADD_EDGE', u: 4, v: 5 }).search).toBeNull();
    expect(graphReducer(running, { type: 'DELETE_NODE', id: 5 }).search).toBeNull();
    expect(graphReducer(running, { type: 'TOGGLE_DIRECTED' }).search).toBeNull();
    expect(graphReducer(running, { type: 'TOGGLE_COMPLEMENT' }).search).toBeNull();
  });

  it('en la vista Ḡ no se recorre', () => {
    const complement = graphReducer(base, { type: 'TOGGLE_COMPLEMENT' });
    expect(graphReducer(complement, { type: 'RUN_SEARCH', kind: 'bfs', start: 1, animate: false })).toBe(complement);
  });

  it('LOAD_LESSON preselecciona el recorrido sin ejecutarlo', () => {
    const state = graphReducer(base, {
      type: 'LOAD_LESSON',
      lesson: { lab: 'graph', preset: 'simple', op: 'dfs' },
      size: { width: 800, height: 600 },
    });
    expect(state.searchKind).toBe('dfs');
    expect(state.search).toBeNull();
  });
});
