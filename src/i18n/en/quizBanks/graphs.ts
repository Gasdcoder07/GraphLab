import type { AdjListParams, ComplementParams, DegreeParams, GraphParams } from '../../../lib/quiz/banks/graphs';
import type { graphsQuestions as Es } from '../../es/quizBanks/graphs';

/** `V = {v1, …, vn}` and `E = {{v1,v2}, …}` (or arcs `(v1,v2)` in a digraph), in mono. */
const vertices = (n: number) => `\`V = {v1, …, v${n}}\``;
const edgeSet = (p: GraphParams) => `\`E = {${p.edges.map(([u, v]) => `{v${u},v${v}}`).join(', ')}}\``;
const arcSet = (p: GraphParams) => `\`E = {${p.edges.map(([u, v]) => `(v${u},v${v})`).join(', ')}}\``;
const graph = (p: GraphParams) => `${vertices(p.n)} and ${edgeSet(p)}`;

export const graphsQuestions: typeof Es = {
  'g-01': {
    prompt: 'At most how many edges can a simple graph with `n` vertices have?',
    options: ['`n(n − 1)/2`', '`n²`', '`n(n + 1)/2`', '`n − 1`'],
    explanation:
      'In a simple graph every edge is an unordered pair of distinct vertices and none repeats: there are as many as pairs, `n(n − 1)/2`. `n²` would count ordered pairs and loops; `n − 1` is the minimum for a connected graph.',
  },
  'g-02': {
    prompt: 'In a digraph, the arcs `(u, v)` and `(v, u)` are the same arc.',
    explanation:
      'False. In a digraph edges are ordered pairs: `(u, v)` leaves `u` and enters `v`, and `(v, u)` goes the opposite way. Only in an undirected graph do `{u, v}` and `{v, u}` coincide.',
  },
  'g-03': {
    prompt: 'What does a multigraph allow that a simple graph does not?',
    options: [
      'Parallel edges between the same pair of vertices and loops `{v, v}`',
      'Edges with a direction',
      'Vertices with no edges',
      'Cycles',
    ],
    explanation:
      'A multigraph takes its edges from a multiset: it can repeat a pair (parallel edges) and join a vertex to itself (loop). Direction defines the digraph, and isolated vertices and cycles already fit in a simple graph.',
  },
  'g-04': {
    prompt: 'How much space does the adjacency matrix of a graph take, even with few edges?',
    options: ['`O(|V|²)`', '`O(|V| + |E|)`', '`O(|E|)`', '`O(|V| · |E|)`'],
    explanation:
      'The matrix reserves one cell per pair of vertices, `|V| × |V|`, whether there is an edge or not. That is why sparse graphs are stored as an adjacency list, which takes `O(|V| + |E|)`; `O(|V| · |E|)` is the incidence matrix.',
  },
  'g-05': {
    prompt: 'In the incidence matrix of an undirected graph, every column sums to 2.',
    explanation:
      'True. Each column is an edge: it has a 1 in the row of each of its two endpoints, or a 2 in its vertex’s row if it is a loop. In a digraph, with `−1` at the tail and `+1` at the head, it sums to 0.',
  },
  'gp-adjlist': {
    prompt: (p: AdjListParams) =>
      `Undirected graph with ${graph(p)}. What is the adjacency list of v${p.vertex}, with neighbours in vertex order?`,
    explanation: (p: AdjListParams, answer: string) =>
      `Every edge \`{u, v}\` appears in the lists of both endpoints, including those written as \`{·, v${p.vertex}}\`: the list of v${p.vertex} is ${answer}.`,
  },
  'g-06': {
    prompt: 'Why does `Σ deg(v) = 2|E|` hold in every undirected graph?',
    options: [
      'Each edge adds 1 to the degree of each of its two endpoints',
      'Every vertex has even degree',
      'The adjacency matrix stores every edge twice',
      'Loops do not count towards the degree',
    ],
    explanation:
      'When degrees are added up, each edge is counted once per endpoint, that is, twice; a loop adds 2 to its only vertex. The degrees need not be even: their sum is.',
  },
  'g-07': {
    prompt: 'A graph can have exactly three vertices of odd degree.',
    explanation:
      'False. `Σ deg(v) = 2|E|` is even, and a sum of integers is even only if it has an even number of odd terms: the odd-degree vertices always come in an even number.',
  },
  'gp-indeg': {
    prompt: (p: DegreeParams) =>
      `Digraph with ${vertices(p.n)} and arcs ${arcSet(p)}. What are the degrees of v${p.vertex}, written \`−deg⁻ +deg⁺\` as in the lab?`,
    explanation: (p: DegreeParams, answer: string) =>
      `\`deg⁻(v${p.vertex})\` counts the arcs \`(·, v${p.vertex})\`, which enter, and \`deg⁺(v${p.vertex})\` the arcs \`(v${p.vertex}, ·)\`, which leave: ${answer}.`,
  },
  'g-08': {
    prompt: 'Why does BFS compute the distance in edges from the source to every vertex?',
    options: [
      'The FIFO queue removes every vertex at distance `k` before any at distance `k + 1`',
      'It explores the neighbours with the lowest degree first',
      'It backtracks when a vertex runs out of neighbours',
      'It examines every edge only once',
    ],
    explanation:
      'Vertices enter the queue by layers: when one at distance `k` leaves, its new neighbours line up behind the whole layer `k`. Backtracking when neighbours run out is what DFS does.',
  },
  'g-09': {
    prompt: 'In the BFS tree, the path from the source to `v` is a shortest path in number of edges.',
    explanation:
      'True. Each vertex is discovered from one in the previous layer, so `d(v) = d(parent(v)) + 1` and the tree path is exactly `d(v)` long, the minimum distance.',
  },
  'gp-bfs': {
    prompt: (p: GraphParams) =>
      `Undirected graph with ${graph(p)}. In what order does BFS visit the vertices from v1, exploring neighbours in vertex order?`,
    explanation: (_p: GraphParams, answer: string) =>
      `The queue removes v1 first and enqueues its neighbours in order; then every dequeued vertex enqueues its still undiscovered neighbours. The discovery order is ${answer}.`,
  },
  'g-10': {
    prompt: 'In a DFS from a source, which vertex finishes last?',
    options: ['The source', 'The last vertex discovered', 'The vertex with the highest degree', 'The vertex farthest from the source'],
    explanation:
      'The source is the first to enter the stack and only leaves once every reachable vertex is exhausted: it has `d = 1` and the highest `f`, and its interval contains all the others.',
  },
  'g-11': {
    prompt:
      'In a DFS, the interval `[d(v), f(v)]` of a descendant `v` of `u` may only partly overlap `[d(u), f(u)]`.',
    explanation:
      'False. By the parenthesis theorem, two intervals are either nested or disjoint: `v` starts and finishes while `u` is still on the stack, so `[d(v), f(v)]` lies inside `[d(u), f(u)]`.',
  },
  'gp-dfs': {
    prompt: (p: GraphParams) =>
      `Undirected graph with ${graph(p)}. In what order does DFS discover the vertices from v1, exploring neighbours in vertex order?`,
    explanation: (_p: GraphParams, answer: string) =>
      `DFS always descends to the first still undiscovered neighbour of the vertex on top of the stack and only backtracks when they run out: the discovery order is ${answer}.`,
  },
  'g-12': {
    prompt: 'At least how many edges does a connected graph with `n` vertices have?',
    options: ['`n − 1`', '`n`', '`n(n − 1)/2`', '`⌈n/2⌉`'],
    explanation:
      'Each edge merges at most two components into one, and you start with `n` components: it takes `n − 1` edges to reach one. With exactly `n − 1`, the connected graph is a tree.',
  },
  'g-13': {
    prompt: 'An isolated vertex forms a connected component on its own.',
    explanation:
      'True. Components are the classes of the relation “there is a path between u and v”, which is reflexive: a vertex with no edges is related only to itself and forms its own class.',
  },
  'gp-components': {
    prompt: (p: GraphParams) => `Undirected graph with ${graph(p)}. How many connected components does it have?`,
    explanation: (_p: GraphParams, answer: string) =>
      `A traversal from each still unvisited vertex covers a whole component; every isolated vertex counts as one. In total, ${answer}.`,
  },
  'g-14': {
    prompt: 'How many edges does the complete bipartite graph `Kₘ,ₙ` have?',
    options: ['`m · n`', '`m + n`', '`(m + n)(m + n − 1)/2`', '`m · n / 2`'],
    explanation:
      'Each of the `m` vertices of `V₁` is joined to each of the `n` of `V₂`, and there are no edges inside either part: `m · n`. `(m + n)(m + n − 1)/2` are the edges of `Kₘ₊ₙ`.',
  },
  'g-15': {
    prompt: 'A graph is bipartite if and only if it has no cycles of odd length.',
    explanation:
      'True. A cycle alternates between `V₁` and `V₂`, so in a bipartite graph every cycle is even; and with no odd cycles, colouring by the parity of the BFS distance gives a valid bipartition.',
  },
  'gp-complement': {
    prompt: (p: ComplementParams) =>
      `A simple graph \`G\` has \`|V| = ${p.n}\` and \`|E| = ${p.m}\`. How many edges does its complement \`Ḡ\` have?`,
    explanation: (p: ComplementParams, answer: string) =>
      `\`Ḡ\` joins exactly the pairs \`G\` does not: \`|E(Ḡ)| = n(n − 1)/2 − |E(G)| = ${(p.n * (p.n - 1)) / 2} − ${p.m} = ${answer}\`.`,
  },
  'g-16': {
    prompt: 'If the part of a graph with edges is connected, when does it have an Euler circuit?',
    options: [
      'When all its vertices have even degree',
      'When it has exactly two vertices of odd degree',
      'When all its vertices have the same degree',
      'Always, since it is connected',
    ],
    explanation:
      'Every pass through a vertex uses two edges, one in and one out; in a closed walk that includes the start. With exactly two odd vertices there is only an open path, which starts and ends at them.',
  },
  'g-17': {
    prompt: 'A connected graph with four vertices of odd degree has an Euler path.',
    explanation:
      'False. In an Euler path only the start and the end can have odd degree; with more than two odd vertices there is neither a path nor a circuit.',
  },
  'gp-euler': {
    prompt: (p: GraphParams) =>
      `Undirected graph with ${graph(p)}. It has an open Euler path: which two vertices are its start and end?`,
    explanation: (_p: GraphParams, answer: string) =>
      `Only the start and the end of an open path are left with odd degree; the odd-degree vertices are ${answer}, and every other vertex has even degree.`,
  },
};
