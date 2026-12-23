import { analyzeGraph } from '../../analysis';
import { bfsTrace, buildAdjacencyList, dfsTrace } from '../../graphSearch';
import type { GraphEdge, GraphNode } from '../../../types';
import { numericDistractors, pick, randInt, shuffle, uniqueDistractors } from '../sample';
import { param, type QuizBank } from '../types';

/* Banco de la evaluación de Grafos (tema 07). Textos en `i18n/{es,en}/quizBanks/graphs.ts`. */

/**
 * Grafo generado: vértices `v1…vn` (id = índice) y aristas `[u, v]` en el
 * orden en que se enuncian. En los no dirigidos, `u < v` y la lista va
 * ordenada; en los digrafos, `[u, v]` es el arco `(u, v)`.
 */
export interface GraphParams {
  n: number;
  edges: [number, number][];
}

/** Lista de adyacencia de `vertex` en un grafo no dirigido. */
export interface AdjListParams extends GraphParams {
  vertex: number;
}

/** Grados de entrada y salida de `vertex` en un digrafo. */
export interface DegreeParams extends GraphParams {
  vertex: number;
}

/** Grafo simple con `n` vértices y `m` aristas, para su complemento. */
export interface ComplementParams {
  n: number;
  m: number;
}

export const label = (v: number): string => `v${v}`;
export const seq = (values: number[]): string => values.map(label).join(' → ');
const pair = (a: number, b: number): string => `${label(Math.min(a, b))}, ${label(Math.max(a, b))}`;
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);

/** Nodos y aristas en el formato de `lib/` (sin coordenadas: la lógica no las usa). */
export function toGraph(p: GraphParams, nodeOrder?: number[]): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes = (nodeOrder ?? range(p.n)).map((id) => ({ id, label: label(id), x: 0, y: 0, partition: null }));
  const edges = p.edges.map(([u, v], id) => ({ id, u, v }));
  return { nodes, edges };
}

const sortEdges = (edges: [number, number][]): [number, number][] =>
  edges.map(([u, v]) => [Math.min(u, v), Math.max(u, v)] as [number, number]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);

const hasEdge = (edges: [number, number][], a: number, b: number) =>
  edges.some(([u, v]) => (u === a && v === b) || (u === b && v === a));

/** Añade hasta `extra` aristas nuevas entre vértices de `pool`. */
function addExtra(rand: () => number, edges: [number, number][], pool: number[], extra: number): void {
  for (let tries = 0, added = 0; added < extra && tries < 50; tries += 1) {
    const a = pick(rand, pool);
    const b = pick(rand, pool);
    if (a === b || hasEdge(edges, a, b)) continue;
    edges.push([a, b]);
    added += 1;
  }
}

/** Árbol aleatorio sobre `group` (cada vértice se cuelga de uno anterior en orden barajado). */
function spanningTree(rand: () => number, group: number[]): [number, number][] {
  const order = shuffle(group, rand);
  return order.slice(1).map((v, i) => [order[randInt(rand, 0, i)], v] as [number, number]);
}

/** Grafo simple conexo: árbol aleatorio más `extra` aristas. */
export function connectedGraph(rand: () => number, n: number, extra: number): GraphParams {
  const edges = spanningTree(rand, range(n));
  addExtra(rand, edges, range(n), extra);
  return { n, edges: sortEdges(edges) };
}

function searchGraph(rand: () => number): GraphParams {
  return connectedGraph(rand, randInt(rand, 6, 7), randInt(rand, 1, 3));
}

const bfsOrder = (p: GraphParams, nodeOrder?: number[]): number[] => {
  const { nodes, edges } = toGraph(p, nodeOrder);
  return bfsTrace(nodes, edges, false, 1)!.order;
};

const dfsOrder = (p: GraphParams, nodeOrder?: number[]): number[] => {
  const { nodes, edges } = toGraph(p, nodeOrder);
  return dfsTrace(nodes, edges, false, 1)!.order;
};

/** Órdenes erróneos de relleno: permutaciones que empiezan por el origen. */
const randomOrders = (p: GraphParams, rand: () => number): string[] =>
  Array.from({ length: 6 }, () => seq([1, ...shuffle(range(p.n).slice(1), rand)]));

/** Orden de los vértices con los vecinos explorados de mayor a menor (error típico). */
const descending = (p: GraphParams): number[] => range(p.n).reverse();

export function adjacency(p: GraphParams, vertex: number): number[] {
  const { nodes, edges } = toGraph(p);
  return buildAdjacencyList(nodes, edges, false)
    .get(vertex)!
    .map((e) => e.to);
}

function adjListGraph(rand: () => number): AdjListParams {
  for (;;) {
    const p = connectedGraph(rand, randInt(rand, 5, 6), randInt(rand, 2, 3));
    /* Vértice con grado ≥ 2 que también es el segundo extremo de alguna arista enunciada. */
    const candidates = range(p.n).filter(
      (v) => adjacency(p, v).length >= 2 && p.edges.some(([, b]) => b === v) && p.edges.some(([a]) => a === v),
    );
    if (candidates.length > 0) return { ...p, vertex: pick(rand, candidates) };
  }
}

export function inOut(p: DegreeParams): [number, number] {
  const { nodes, edges } = toGraph(p);
  const a = analyzeGraph(nodes, edges, true);
  const i = a.idToIndex.get(p.vertex)!;
  return [a.inDeg[i], a.outDeg[i]];
}

const inOutText = (din: number, dout: number): string => `−${din} +${dout}`;

function digraph(rand: () => number): DegreeParams {
  const n = 5;
  const arcs: [number, number][] = [];
  const target = randInt(rand, 6, 8);
  while (arcs.length < target) {
    const u = randInt(rand, 1, n);
    const v = randInt(rand, 1, n);
    if (u === v || arcs.some(([a, b]) => a === u && b === v)) continue;
    arcs.push([u, v]);
  }
  arcs.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const base = { n, edges: arcs };
  const uneven = range(n).filter((v) => {
    const [din, dout] = inOut({ ...base, vertex: v });
    return din !== dout && din + dout >= 2;
  });
  return { ...base, vertex: pick(rand, uneven.length > 0 ? uneven : range(n)) };
}

/** Grafo con 2–4 componentes: cada grupo de vértices es un árbol, a veces con un ciclo. */
function componentsGraph(rand: () => number): GraphParams {
  const n = randInt(rand, 6, 8);
  const k = randInt(rand, 2, 4);
  const order = shuffle(range(n), rand);
  const cuts = shuffle(range(n - 1), rand)
    .slice(0, k - 1)
    .sort((a, b) => a - b);
  const bounds = [0, ...cuts, n];
  const edges: [number, number][] = [];
  for (let g = 0; g < k; g += 1) {
    const group = order.slice(bounds[g], bounds[g + 1]);
    edges.push(...spanningTree(rand, group));
    if (group.length >= 3 && rand() < 0.5) addExtra(rand, edges, group, 1);
  }
  return { n, edges: sortEdges(edges) };
}

export function analyze(p: GraphParams) {
  const { nodes, edges } = toGraph(p);
  return analyzeGraph(nodes, edges, false);
}

/** Vértices de grado impar (en orden). */
export function oddVertices(p: GraphParams): number[] {
  const a = analyze(p);
  return range(p.n).filter((v) => a.deg[a.idToIndex.get(v)!] % 2 === 1);
}

/** Grafo conexo con exactamente dos vértices de grado impar (camino de Euler abierto). */
function eulerPathGraph(rand: () => number): GraphParams {
  for (;;) {
    const p = connectedGraph(rand, randInt(rand, 5, 6), randInt(rand, 1, 3));
    let edges = p.edges;
    /* Une pares de impares no adyacentes hasta dejar dos. */
    for (let guard = 0; guard < 4; guard += 1) {
      const odd = oddVertices({ n: p.n, edges });
      if (odd.length <= 2) break;
      const fix = odd.flatMap((a, i) => odd.slice(i + 1).map((b) => [a, b] as [number, number])).filter(([a, b]) => !hasEdge(edges, a, b));
      if (fix.length === 0) break;
      edges = sortEdges([...edges, pick(rand, fix)]);
    }
    const q = { n: p.n, edges };
    if (analyze(q).eulerStatus === 'path') return q;
  }
}

export const graphsBank: QuizBank = {
  topic: 'graphs',
  questions: [
    { kind: 'choice', id: 'g-01', lesson: 'definiciones', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'g-02', lesson: 'definiciones', correct: false },
    { kind: 'choice', id: 'g-03', lesson: 'definiciones', options: 4, correct: 0 },
    { kind: 'choice', id: 'g-04', lesson: 'representaciones', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'g-05', lesson: 'representaciones', correct: true },
    param<AdjListParams>({
      id: 'gp-adjlist',
      lesson: 'representaciones',
      generate: adjListGraph,
      solve: (p) => seq(adjacency(p, p.vertex)),
      distractors: (p, rand) => {
        const list = adjacency(p, p.vertex);
        const answer = seq(list);
        /* Error típico: solo las aristas enunciadas como {vX, ·}, olvidando que cada arista va en las dos listas. */
        const firstOnly = p.edges.filter(([a]) => a === p.vertex).map(([, b]) => b);
        const outside = range(p.n).filter((v) => v !== p.vertex && !list.includes(v));
        const withExtra = outside.length > 0 ? [...list, pick(rand, outside)].sort((a, b) => a - b) : list;
        const others = shuffle(
          range(p.n).filter((v) => v !== p.vertex),
          rand,
        ).map((v) => seq(adjacency(p, v)));
        return uniqueDistractors(answer, [
          seq(firstOnly),
          seq(list.slice(0, -1)),
          seq(withExtra),
          seq([...list].reverse()),
          ...others,
        ]);
      },
    }),
    { kind: 'choice', id: 'g-06', lesson: 'grados', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'g-07', lesson: 'grados', correct: false },
    param<DegreeParams>({
      id: 'gp-indeg',
      lesson: 'grados',
      generate: digraph,
      solve: (p) => inOutText(...inOut(p)),
      distractors: (p, rand) => {
        const [din, dout] = inOut(p);
        const total = din + dout;
        /* Relleno: pares con suma cercana al grado total. */
        const sums = [total - 1, total, total + 1].filter((s) => s >= 0);
        const pool = shuffle(
          sums.flatMap((s) => Array.from({ length: s + 1 }, (_, x) => inOutText(x, s - x))),
          rand,
        );
        return uniqueDistractors(inOutText(din, dout), [
          inOutText(dout, din),
          inOutText(total, total),
          inOutText(din + 1, dout),
          inOutText(din, dout + 1),
          ...pool,
        ]);
      },
    }),
    { kind: 'choice', id: 'g-08', lesson: 'bfs', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'g-09', lesson: 'bfs', correct: true },
    param<GraphParams>({
      id: 'gp-bfs',
      lesson: 'bfs',
      generate: searchGraph,
      solve: (p) => seq(bfsOrder(p)),
      distractors: (p, rand) =>
        uniqueDistractors(seq(bfsOrder(p)), [
          seq(dfsOrder(p)),
          seq(bfsOrder(p, descending(p))),
          seq(range(p.n)),
          seq(dfsOrder(p, descending(p))),
          ...randomOrders(p, rand),
        ]),
    }),
    { kind: 'choice', id: 'g-10', lesson: 'dfs', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'g-11', lesson: 'dfs', correct: false },
    param<GraphParams>({
      id: 'gp-dfs',
      lesson: 'dfs',
      generate: searchGraph,
      solve: (p) => seq(dfsOrder(p)),
      distractors: (p, rand) =>
        uniqueDistractors(seq(dfsOrder(p)), [
          seq(bfsOrder(p)),
          seq(dfsOrder(p, descending(p))),
          seq(range(p.n)),
          seq(bfsOrder(p, descending(p))),
          ...randomOrders(p, rand),
        ]),
    }),
    { kind: 'choice', id: 'g-12', lesson: 'conexidad', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'g-13', lesson: 'conexidad', correct: true },
    param<GraphParams>({
      id: 'gp-components',
      lesson: 'conexidad',
      generate: componentsGraph,
      solve: (p) => String(analyze(p).components),
      distractors: (p, rand) => {
        const a = analyze(p);
        const isolated = a.deg.filter((d) => d === 0).length;
        return numericDistractors(
          a.components,
          [a.components - isolated, p.n - p.edges.length, a.components + 1, a.components - 1],
          rand,
          1,
          p.n,
        );
      },
    }),
    { kind: 'choice', id: 'g-14', lesson: 'grafos-especiales', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'g-15', lesson: 'grafos-especiales', correct: true },
    param<ComplementParams>({
      id: 'gp-complement',
      lesson: 'grafos-especiales',
      generate: (rand) => {
        const n = randInt(rand, 5, 8);
        return { n, m: randInt(rand, n - 1, (n * (n - 1)) / 2 - 2) };
      },
      solve: (p) => String((p.n * (p.n - 1)) / 2 - p.m),
      distractors: (p, rand) => {
        const max = (p.n * (p.n - 1)) / 2;
        const answer = max - p.m;
        return numericDistractors(answer, [p.n * (p.n - 1) - p.m, p.n * p.n - p.m, max, p.m, answer - 1, answer + 1], rand, 0, p.n * p.n);
      },
    }),
    { kind: 'choice', id: 'g-16', lesson: 'euler', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'g-17', lesson: 'euler', correct: false },
    param<GraphParams>({
      id: 'gp-euler',
      lesson: 'euler',
      generate: eulerPathGraph,
      solve: (p) => {
        const [a, b] = oddVertices(p);
        return pair(a, b);
      },
      distractors: (p, rand) => {
        const [a, b] = oddVertices(p);
        const deg = analyze(p).deg;
        /* Error típico: los vértices de más grado, o un impar con un par. */
        const byDegree = range(p.n).sort((x, y) => deg[y - 1] - deg[x - 1] || x - y);
        const even = range(p.n).filter((v) => v !== a && v !== b);
        const all = range(p.n).flatMap((x) => range(p.n).filter((y) => y > x).map((y) => pair(x, y)));
        return uniqueDistractors(pair(a, b), [
          pair(byDegree[0], byDegree[1]),
          pair(a, pick(rand, even)),
          pair(b, pick(rand, even)),
          ...shuffle(all, rand),
        ]);
      },
    }),
  ],
};
