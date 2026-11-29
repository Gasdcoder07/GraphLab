import type { GraphEdge, GraphNode } from '../types';

/**
 * Profundidad de cada vértice del grafo.
 *
 * Recorrido BFS desde el origen del componente (vértice de menor id) y se
 * registra por componente, de modo que cada componente conexo arranca en
 * profundidad 0. Las aristas se atenuan con esta profundidad: más lejos del
 * origen, más tenues y finas.
 */
export function computeDepths(
  nodes: GraphNode[],
  edges: GraphEdge[],
): Map<number, number> {
  const adjacency = new Map<number, number[]>();
  nodes.forEach((node) => adjacency.set(node.id, []));
  edges.forEach((edge) => {
    if (!adjacency.has(edge.u) || !adjacency.has(edge.v)) return;
    if (edge.u === edge.v) return;
    adjacency.get(edge.u)!.push(edge.v);
    adjacency.get(edge.v)!.push(edge.u);
  });

  const depths = new Map<number, number>();
  const visited = new Set<number>();
  const sortedIds = [...adjacency.keys()].sort((a, b) => a - b);

  for (const start of sortedIds) {
    if (visited.has(start)) continue;
    visited.add(start);
    depths.set(start, 0);
    const queue: number[] = [start];
    for (let head = 0; head < queue.length; head += 1) {
      const current = queue[head];
      const depth = depths.get(current) ?? 0;
      for (const next of adjacency.get(current) ?? []) {
        if (visited.has(next)) continue;
        visited.add(next);
        depths.set(next, depth + 1);
        queue.push(next);
      }
    }
  }

  return depths;
}

/**
 * Recorrido BFS de las aristas, desde un origen dado (o el vértice de menor id
 * como origen por defecto) hasta agotar todas las aristas alcanzables.
 * Las aristas se devuelven en el orden de visita, como un recorrido real.
 */
export function buildTraversal(
  nodes: GraphNode[],
  edges: GraphEdge[],
  directed: boolean,
  rootId: number | null = null,
): GraphEdge[] {
  const outgoing = new Map<number, GraphEdge[]>();
  nodes.forEach((node) => outgoing.set(node.id, []));
  edges.forEach((edge) => {
    const forward = outgoing.get(edge.u);
    if (forward) forward.push(edge);
    if (!directed && edge.u !== edge.v) {
      const backward = outgoing.get(edge.v);
      if (backward) backward.push(edge);
    }
  });

  if (nodes.length === 0) return [];
  const start =
    rootId !== null && outgoing.has(rootId)
      ? rootId
      : Math.min(...nodes.map((node) => node.id));

  const visited = new Set<number>([start]);
  const queue: number[] = [start];
  const usedEdges = new Set<number>();
  const traversal: GraphEdge[] = [];

  while (queue.length > 0) {
    const current = queue.shift() as number;
    const incident = outgoing.get(current) ?? [];
    for (const edge of incident) {
      if (usedEdges.has(edge.id)) continue;
      if (directed ? edge.u !== current : edge.u !== current && edge.v !== current) {
        continue;
      }
      usedEdges.add(edge.id);
      traversal.push(edge);

      const next =
        edge.u === edge.v ? current : edge.u === current ? edge.v : edge.u;
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }

  return traversal;
}
