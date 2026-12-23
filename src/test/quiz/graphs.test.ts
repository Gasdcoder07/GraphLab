import { describe, expect, it } from 'vitest';
import { analyzeGraph } from '../../lib/analysis';
import { bfsTrace, dfsTrace } from '../../lib/graphSearch';
import { buildAdjacencyMatrix } from '../../lib/matrices';
import {
  analyze,
  toGraph,
  type AdjListParams,
  type ComplementParams,
  type DegreeParams,
  type GraphParams,
} from '../../lib/quiz/banks/graphs';
import { QUIZ_BANKS } from '../../lib/quiz/registry';
import type { ParamDef } from '../../lib/quiz/types';
import { mulberry32 } from '../../lib/trees/seeds';

const def = (id: string) => QUIZ_BANKS.graphs!.questions.find((q) => q.id === id) as ParamDef;
const SEEDS = 200;
const labels = (text: string) => text.split(' → ').map((s) => Number(s.slice(1)));

/** BFS de referencia por capas, independiente de `graphSearch`. */
function layeredBfs(p: GraphParams): number[] {
  const order = [1];
  for (let i = 0; i < order.length; i += 1) {
    const u = order[i];
    const next = p.edges
      .flatMap(([a, b]) => (a === u ? [b] : b === u ? [a] : []))
      .filter((v) => !order.includes(v))
      .sort((a, b) => a - b);
    for (const v of next) if (!order.includes(v)) order.push(v);
  }
  return order;
}

describe('quiz: las paramétricas de grafos coinciden con lib/', () => {
  it('los grafos de los recorridos son simples y conexos', () => {
    for (const id of ['gp-bfs', 'gp-dfs', 'gp-adjlist', 'gp-euler']) {
      for (let seed = 0; seed < SEEDS; seed += 1) {
        const a = analyze(def(id).generate(mulberry32(seed)) as GraphParams);
        expect(a.isSimple, `${id} seed ${seed}`).toBe(true);
        expect(a.isConnected, `${id} seed ${seed}`).toBe(true);
      }
    }
  });

  it('el orden BFS es el de bfsTrace y coincide con un BFS por capas', () => {
    const q = def('gp-bfs');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as GraphParams;
      const { nodes, edges } = toGraph(p);
      const order = labels(q.solve(p));
      expect(order).toEqual(bfsTrace(nodes, edges, false, 1)!.order);
      expect(order).toEqual(layeredBfs(p));
      expect(order).toHaveLength(p.n);
    }
  });

  it('el orden DFS es el de dfsTrace y desciende siempre desde un vértice de la pila', () => {
    const q = def('gp-dfs');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as GraphParams;
      const { nodes, edges } = toGraph(p);
      const trace = dfsTrace(nodes, edges, false, 1)!;
      const order = labels(q.solve(p));
      expect(order).toEqual(trace.order);
      /* Cada vértice salvo el origen tiene un padre ya descubierto y adyacente. */
      for (const v of order.slice(1)) {
        const parent = trace.parent[v]!;
        expect(order.indexOf(parent)).toBeLessThan(order.indexOf(v));
        expect(p.edges.some(([a, b]) => (a === parent && b === v) || (a === v && b === parent))).toBe(true);
      }
    }
  });

  it('la lista de adyacencia coincide con la fila de la matriz A', () => {
    const q = def('gp-adjlist');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as AdjListParams;
      const { nodes, edges } = toGraph(p);
      const a = analyzeGraph(nodes, edges, false);
      const row = buildAdjacencyMatrix(nodes, edges, false, a.idToIndex)[p.vertex - 1];
      const fromMatrix = row.flatMap((c, j) => (c > 0 ? [j + 1] : []));
      expect(labels(q.solve(p))).toEqual(fromMatrix);
    }
  });

  it('los grados −deg⁻ +deg⁺ cuentan los arcos que entran y salen', () => {
    const q = def('gp-indeg');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as DegreeParams;
      const din = p.edges.filter(([, v]) => v === p.vertex).length;
      const dout = p.edges.filter(([u]) => u === p.vertex).length;
      expect(q.solve(p)).toBe(`−${din} +${dout}`);
      const { nodes, edges } = toGraph(p);
      const a = analyzeGraph(nodes, edges, true);
      const sumIn = a.inDeg.reduce((s, d) => s + d, 0);
      const sumOut = a.outDeg.reduce((s, d) => s + d, 0);
      expect([sumIn, sumOut]).toEqual([p.edges.length, p.edges.length]);
    }
  });

  it('las componentes coinciden con analyzeGraph y hay al menos dos', () => {
    const q = def('gp-components');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as GraphParams;
      const a = analyze(p);
      expect(Number(q.solve(p))).toBe(a.components);
      expect(a.components).toBeGreaterThanOrEqual(2);
      expect(a.isSimple).toBe(true);
    }
  });

  it('G ∪ Ḡ es Kₙ: el complemento construido tiene las aristas que da la respuesta', () => {
    const q = def('gp-complement');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as ComplementParams;
      /* Cualquier G simple con esos n y m: las m primeras parejas. */
      const pairs: [number, number][] = [];
      for (let u = 1; u <= p.n; u += 1) for (let v = u + 1; v <= p.n; v += 1) pairs.push([u, v]);
      const g = pairs.slice(0, p.m);
      const complement = pairs.slice(p.m);
      expect(Number(q.solve(p))).toBe(complement.length);
      const union = analyze({ n: p.n, edges: [...g, ...complement] });
      expect(union.isComplete).toBe(true);
    }
  });

  it('el camino de Euler empieza y termina en los dos únicos vértices impares', () => {
    const q = def('gp-euler');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as GraphParams;
      const a = analyze(p);
      expect(a.eulerStatus).toBe('path');
      expect(a.oddDegreeCount).toBe(2);
      const ends = q
        .solve(p)
        .split(', ')
        .map((s) => Number(s.slice(1)));
      for (const v of ends) expect(a.deg[v - 1] % 2).toBe(1);
    }
  });
});
