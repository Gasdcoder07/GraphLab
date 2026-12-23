import type { GraphEdge, GraphNode } from '../types';
import { msg, type Msg } from './msg';

/**
 * Recorridos BFS y DFS de GRAFO/LAB con traza paso a paso (TEMARIO 7.4–7.5,
 * DESIGN.md Parte VI.11). Lógica pura: cada paso es una instantánea completa
 * (frontera, descubiertos, terminados, aristas del árbol) para que la UI pueda
 * saltar a cualquier paso sin reconstruir nada.
 *
 * Convenciones:
 * - Los vecinos se exploran en el orden de la lista de adyacencia
 *   (`buildAdjacencyList`): orden de los vértices y, a igualdad, de las aristas.
 * - En un digrafo solo se siguen las aristas salientes.
 * - Los bucles no llevan a ningún vértice nuevo y se omiten.
 * - El recorrido parte de un origen y se limita a lo alcanzable desde él.
 */

export type SearchKind = 'bfs' | 'dfs';

/** Entrada de la lista de adyacencia: vecino y arista que lleva a él. */
export interface AdjacencyEntry {
  to: number;
  edgeId: number;
}

/**
 * Lista de adyacencia: para cada vértice, sus vecinos (sucesores en un
 * digrafo) en orden de vértices y de aristas. Las aristas paralelas aparecen
 * una vez por arista; un bucle aparece una vez en la lista de su vértice.
 */
export function buildAdjacencyList(
  nodes: GraphNode[],
  edges: GraphEdge[],
  directed: boolean,
): Map<number, AdjacencyEntry[]> {
  const position = new Map<number, number>();
  nodes.forEach((node, i) => position.set(node.id, i));
  const list = new Map<number, AdjacencyEntry[]>();
  nodes.forEach((node) => list.set(node.id, []));

  edges.forEach((edge) => {
    if (!position.has(edge.u) || !position.has(edge.v)) return;
    list.get(edge.u)!.push({ to: edge.v, edgeId: edge.id });
    if (!directed && edge.u !== edge.v) list.get(edge.v)!.push({ to: edge.u, edgeId: edge.id });
  });

  const edgeOrder = new Map<number, number>();
  edges.forEach((edge, i) => edgeOrder.set(edge.id, i));
  for (const entries of list.values()) {
    entries.sort(
      (a, b) =>
        position.get(a.to)! - position.get(b.to)! || edgeOrder.get(a.edgeId)! - edgeOrder.get(b.edgeId)!,
    );
  }
  return list;
}

export interface SearchStep {
  message: Msg;
  /** Vértice que se está expandiendo (BFS: el desencolado; DFS: el tope de la pila). */
  current: number | null;
  /** Arista que se examina en este paso. */
  edge: number | null;
  /** Cola (frente primero) en BFS; pila (base primero) en DFS. */
  frontier: number[];
  /** Vértices descubiertos, en orden de descubrimiento. */
  discovered: number[];
  /** BFS: vértices ya expandidos. DFS: vértices terminados. */
  finished: number[];
  /** Aristas del árbol de recorrido. */
  treeEdges: number[];
  /** BFS: distancia en aristas al origen, `d(v)`. */
  depth: Record<number, number>;
  /** DFS: tiempo de descubrimiento `d(v)` y de finalización `f(v)`. */
  discoveredAt: Record<number, number>;
  finishedAt: Record<number, number>;
}

export interface SearchTrace {
  kind: SearchKind;
  start: number;
  steps: SearchStep[];
  /** Orden de visita final (descubrimiento). */
  order: number[];
  /** Padre de cada vértice alcanzado en el árbol de recorrido. */
  parent: Record<number, number | null>;
  /** Vértices no alcanzables desde el origen. */
  unreached: number;
}

/** Estado mutable del recorrido; `snapshot` lo copia en un paso. */
interface Recorder {
  current: number | null;
  frontier: number[];
  discovered: number[];
  finished: number[];
  treeEdges: number[];
  depth: Record<number, number>;
  discoveredAt: Record<number, number>;
  finishedAt: Record<number, number>;
  steps: SearchStep[];
}

function record(rec: Recorder, message: Msg, edge: number | null = null): void {
  rec.steps.push({
    message,
    current: rec.current,
    edge,
    frontier: [...rec.frontier],
    discovered: [...rec.discovered],
    finished: [...rec.finished],
    treeEdges: [...rec.treeEdges],
    depth: { ...rec.depth },
    discoveredAt: { ...rec.discoveredAt },
    finishedAt: { ...rec.finishedAt },
  });
}

function emptyRecorder(): Recorder {
  return {
    current: null,
    frontier: [],
    discovered: [],
    finished: [],
    treeEdges: [],
    depth: {},
    discoveredAt: {},
    finishedAt: {},
    steps: [],
  };
}

/** Lista de etiquetas para los mensajes: `v1 v2 v3` o `∅`. */
function labelList(ids: number[], label: (id: number) => string): string {
  return ids.length > 0 ? ids.map(label).join(' ') : '∅';
}

/**
 * Recorrido en anchura desde `start`. Pasos: encolar el origen, desencolar
 * cada vértice y examinar cada arista saliente (descubrir y encolar, o
 * descartar si ya estaba descubierto), y un paso final con el orden.
 */
export function bfsTrace(
  nodes: GraphNode[],
  edges: GraphEdge[],
  directed: boolean,
  start: number,
): SearchTrace | null {
  const labels = new Map(nodes.map((node) => [node.id, node.label]));
  if (!labels.has(start)) return null;
  const label = (id: number) => labels.get(id) ?? '?';
  const adjacency = buildAdjacencyList(nodes, edges, directed);
  const rec = emptyRecorder();
  const parent: Record<number, number | null> = { [start]: null };

  rec.discovered.push(start);
  rec.frontier.push(start);
  rec.depth[start] = 0;
  record(rec, msg('gsBfsStart', label(start)));

  while (rec.frontier.length > 0) {
    if (rec.current !== null) rec.finished.push(rec.current);
    const u = rec.frontier.shift()!;
    rec.current = u;
    record(rec, msg('gsDequeue', label(u), rec.depth[u], labelList(rec.frontier, label)));

    for (const { to, edgeId } of adjacency.get(u) ?? []) {
      if (to === u) continue;
      if (rec.depth[to] !== undefined) {
        record(rec, msg('gsSeen', label(u), label(to)), edgeId);
        continue;
      }
      rec.depth[to] = rec.depth[u] + 1;
      parent[to] = u;
      rec.discovered.push(to);
      rec.frontier.push(to);
      rec.treeEdges.push(edgeId);
      record(rec, msg('gsEnqueue', label(u), label(to), rec.depth[to]), edgeId);
    }
  }

  if (rec.current !== null) rec.finished.push(rec.current);
  rec.current = null;
  const unreached = nodes.length - rec.discovered.length;
  record(rec, msg('gsDone', labelList(rec.discovered, label), unreached));

  return { kind: 'bfs', start, steps: rec.steps, order: [...rec.discovered], parent, unreached };
}

/**
 * Recorrido en profundidad desde `start`, con pila explícita (la de la
 * recursión). Cada vértice recibe tiempo de descubrimiento y de finalización
 * con un único reloj. Pasos: visitar el origen, examinar cada arista del tope
 * (descender a un vértice nuevo o descartar uno ya descubierto), terminar un
 * vértice al agotar sus vecinos (retroceder) y un paso final con el orden.
 */
export function dfsTrace(
  nodes: GraphNode[],
  edges: GraphEdge[],
  directed: boolean,
  start: number,
): SearchTrace | null {
  const labels = new Map(nodes.map((node) => [node.id, node.label]));
  if (!labels.has(start)) return null;
  const label = (id: number) => labels.get(id) ?? '?';
  const adjacency = buildAdjacencyList(nodes, edges, directed);
  const rec = emptyRecorder();
  const parent: Record<number, number | null> = { [start]: null };
  /* Arista por la que se llegó a cada vértice: no se reexamina hacia el padre. */
  const via: Record<number, number | null> = { [start]: null };
  /* Siguiente vecino por examinar de cada vértice en la pila. */
  const cursor = new Map<number, number>();
  let clock = 0;

  rec.discovered.push(start);
  rec.frontier.push(start);
  rec.discoveredAt[start] = ++clock;
  rec.current = start;
  cursor.set(start, 0);
  record(rec, msg('gsDfsStart', label(start), clock));

  while (rec.frontier.length > 0) {
    const u = rec.frontier[rec.frontier.length - 1];
    rec.current = u;
    const entries = adjacency.get(u) ?? [];
    const i = cursor.get(u) ?? 0;

    if (i >= entries.length) {
      rec.frontier.pop();
      rec.finished.push(u);
      rec.finishedAt[u] = ++clock;
      const back = rec.frontier.length > 0 ? rec.frontier[rec.frontier.length - 1] : null;
      record(
        rec,
        back !== null ? msg('gsFinish', label(u), clock, label(back)) : msg('gsFinishRoot', label(u), clock),
      );
      continue;
    }

    cursor.set(u, i + 1);
    const { to, edgeId } = entries[i];
    if (to === u) continue;
    if (!directed && via[u] === edgeId) continue;

    if (rec.discoveredAt[to] !== undefined) {
      record(rec, msg('gsSeen', label(u), label(to)), edgeId);
      continue;
    }

    parent[to] = u;
    via[to] = edgeId;
    rec.discovered.push(to);
    rec.frontier.push(to);
    rec.treeEdges.push(edgeId);
    rec.discoveredAt[to] = ++clock;
    cursor.set(to, 0);
    rec.current = to;
    record(rec, msg('gsDescend', label(u), label(to), clock), edgeId);
  }

  rec.current = null;
  const unreached = nodes.length - rec.discovered.length;
  record(rec, msg('gsDone', labelList(rec.discovered, label), unreached));

  return { kind: 'dfs', start, steps: rec.steps, order: [...rec.discovered], parent, unreached };
}

export function searchTrace(
  kind: SearchKind,
  nodes: GraphNode[],
  edges: GraphEdge[],
  directed: boolean,
  start: number,
): SearchTrace | null {
  return kind === 'bfs' ? bfsTrace(nodes, edges, directed, start) : dfsTrace(nodes, edges, directed, start);
}
