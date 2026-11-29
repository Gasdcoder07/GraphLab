import { describe, expect, it } from 'vitest';
import { buildTraversal, computeDepths } from '../lib/traversal';
import type { GraphEdge, GraphNode } from '../types';

function makeNode(id: number): GraphNode {
  return { id, label: `v${id}`, x: 0, y: 0, partition: null };
}

function makeEdge(id: number, u: number, v: number): GraphEdge {
  return { id, u, v };
}

describe('computeDepths', () => {
  it('asigna profundidad cero al origen del componente', () => {
    const depths = computeDepths([makeNode(1), makeNode(2)], [
      makeEdge(1, 1, 2),
    ]);

    expect(depths.get(1)).toBe(0);
    expect(depths.get(2)).toBe(1);
  });

  it('calcula la profundidad con recorrido BFS desde el menor id', () => {
    const nodes = [makeNode(1), makeNode(2), makeNode(3), makeNode(4)];
    const edges: GraphEdge[] = [
      makeEdge(1, 1, 2),
      makeEdge(2, 2, 3),
      makeEdge(3, 1, 4),
    ];

    const depths = computeDepths(nodes, edges);

    expect(depths.get(1)).toBe(0);
    expect(depths.get(2)).toBe(1);
    expect(depths.get(3)).toBe(2);
    expect(depths.get(4)).toBe(1);
  });

  it('reinicia la profundidad en cada componente conexo', () => {
    const depths = computeDepths(
      [makeNode(1), makeNode(2), makeNode(3)],
      [makeEdge(1, 1, 2)],
    );

    expect(depths.get(1)).toBe(0);
    expect(depths.get(2)).toBe(1);
    expect(depths.get(3)).toBe(0);
  });
});

describe('buildTraversal', () => {
  it('recorre BFS desde el origen hasta agotar las aristas', () => {
    const nodes = [makeNode(1), makeNode(2), makeNode(3), makeNode(4)];
    const edges: GraphEdge[] = [
      makeEdge(1, 1, 2),
      makeEdge(2, 2, 3),
      makeEdge(3, 1, 4),
    ];

    const traversal = buildTraversal(nodes, edges, false);

    expect(traversal.map((edge) => edge.id)).toEqual([1, 3, 2]);
  });

  it('en un digrafo solo recorre en dirección de la arista', () => {
    const nodes = [makeNode(1), makeNode(2)];
    const edges: GraphEdge[] = [makeEdge(1, 2, 1)];

    const traversal = buildTraversal(nodes, edges, true, 2);

    expect(traversal.map((edge) => edge.id)).toEqual([1]);
  });

  it('devuelve una lista vacía sin vértices', () => {
    expect(buildTraversal([], [], false)).toEqual([]);
  });
});
