import type {
  GraphEdge,
  GraphNode,
  PresetId,
  PresetParams,
  Size,
} from '../types';

/** Textos de cada familia: viven en el diccionario (`t.graph.presets.items[id]`). */
export interface PresetDefinition {
  id: PresetId;
  name: string;
  badge: string;
  title: string;
  description: string;
  formula: string;
}

export const PRESET_IDS: PresetId[] = [
  'simple',
  'multigraph',
  'digraph',
  'complete',
  'bipartite',
  'disconnected',
  'euler_circuit',
  'euler_path',
];

interface BuiltGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
  directed: boolean;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function buildPreset(
  id: PresetId,
  params: PresetParams,
  size: Size,
): BuiltGraph {
  const width = Math.max(size.width, 320);
  const height = Math.max(size.height, 380);
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * 0.31;

  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  let nextNodeId = 1;
  let nextEdgeId = 1;

  const px = (value: number) => clamp(value, 30, width - 30);
  const py = (value: number) => clamp(value, 34, height - 48);

  const addNode = (
    x: number,
    y: number,
    partition: 1 | 2 | null = null,
  ): number => {
    const nodeId = nextNodeId++;
    nodes.push({
      id: nodeId,
      label: `v${nodeId}`,
      x: px(x),
      y: py(y),
      partition,
    });
    return nodeId;
  };

  const addEdge = (u: number, v: number) => {
    edges.push({ id: nextEdgeId++, u, v });
  };

  if (id === 'simple') {
    [
      [cx - radius * 0.8, cy - radius * 0.6],
      [cx + radius * 0.8, cy - radius * 0.6],
      [cx + radius * 0.9, cy + radius * 0.6],
      [cx - radius * 0.9, cy + radius * 0.6],
      [cx, cy],
    ].forEach(([x, y]) => addNode(x, y));
    [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
      [1, 5],
      [2, 5],
      [3, 5],
    ].forEach(([u, v]) => addEdge(u, v));
    return { nodes, edges, directed: false };
  }

  if (id === 'multigraph') {
    [
      [cx - radius * 0.75, cy - radius * 0.45],
      [cx + radius * 0.75, cy - radius * 0.45],
      [cx + radius * 0.65, cy + radius * 0.65],
      [cx - radius * 0.65, cy + radius * 0.65],
    ].forEach(([x, y]) => addNode(x, y));
    addEdge(1, 2);
    addEdge(1, 2);
    addEdge(2, 3);
    addEdge(3, 4);
    addEdge(3, 4);
    addEdge(4, 1);
    addEdge(1, 1);
    addEdge(3, 3);
    return { nodes, edges, directed: false };
  }

  if (id === 'digraph') {
    const n = 5;
    for (let i = 0; i < n; i++) {
      const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
      addNode(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
    }
    [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 1],
      [1, 3],
      [4, 2],
    ].forEach(([u, v]) => addEdge(u, v));
    return { nodes, edges, directed: true };
  }

  if (id === 'complete') {
    const n = clamp(Math.round(params.kn), 3, 7);
    for (let i = 0; i < n; i++) {
      const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
      addNode(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
    }
    for (let i = 1; i <= n; i++) {
      for (let j = i + 1; j <= n; j++) {
        addEdge(i, j);
      }
    }
    return { nodes, edges, directed: false };
  }

  if (id === 'bipartite') {
    const m = clamp(Math.round(params.km), 1, 5);
    const n = clamp(Math.round(params.kn2), 1, 5);
    const leftX = cx - radius * 0.85;
    const rightX = cx + radius * 0.85;
    const stepM = Math.min(72, (height * 0.62) / Math.max(m, 1));
    const stepN = Math.min(72, (height * 0.62) / Math.max(n, 1));
    const leftIds: number[] = [];
    const rightIds: number[] = [];

    for (let i = 0; i < m; i++) {
      const y = cy + (i - (m - 1) / 2) * stepM;
      leftIds.push(addNode(leftX, y, 1));
    }
    for (let j = 0; j < n; j++) {
      const y = cy + (j - (n - 1) / 2) * stepN;
      rightIds.push(addNode(rightX, y, 2));
    }
    leftIds.forEach((u) => rightIds.forEach((v) => addEdge(u, v)));
    return { nodes, edges, directed: false };
  }

  if (id === 'disconnected') {
    addNode(cx - radius * 0.85, cy - radius * 0.5);
    addNode(cx - radius * 0.35, cy + radius * 0.45);
    addNode(cx - radius * 1.15, cy + radius * 0.45);
    addEdge(1, 2);
    addEdge(2, 3);
    addEdge(3, 1);

    addNode(cx + radius * 0.45, cy - radius * 0.55);
    addNode(cx + radius * 1.05, cy - radius * 0.15);
    addEdge(4, 5);

    addNode(cx + radius * 0.65, cy + radius * 0.65);
    return { nodes, edges, directed: false };
  }

  if (id === 'euler_circuit') {
    // Octaedro: 6 vértices, 12 aristas, todos los grados iguales a 4.
    addNode(cx, cy - radius * 0.98); // v1
    addNode(cx + radius * 0.78, cy - radius * 0.4); // v2
    addNode(cx - radius * 0.78, cy - radius * 0.4); // v3
    addNode(cx - radius * 0.78, cy + radius * 0.4); // v4
    addNode(cx + radius * 0.78, cy + radius * 0.4); // v5
    addNode(cx, cy + radius * 0.98); // v6
    [
      [1, 2],
      [1, 3],
      [1, 4],
      [1, 5],
      [6, 2],
      [6, 3],
      [6, 4],
      [6, 5],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 2],
    ].forEach(([u, v]) => addEdge(u, v));
    return { nodes, edges, directed: false };
  }

  // Camino de Euler abierto: exactamente dos vértices de grado impar.
  addNode(cx, cy - radius * 0.95);
  addNode(cx - radius * 0.75, cy - radius * 0.25);
  addNode(cx + radius * 0.75, cy - radius * 0.25);
  addNode(cx - radius * 0.75, cy + radius * 0.8);
  addNode(cx + radius * 0.75, cy + radius * 0.8);
  [
    [1, 2],
    [1, 3],
    [2, 3],
    [2, 4],
    [3, 5],
    [4, 5],
    [2, 5],
    [3, 4],
  ].forEach(([u, v]) => addEdge(u, v));
  return { nodes, edges, directed: false };
}
