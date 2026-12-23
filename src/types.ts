import type { SearchKind, SearchTrace } from './lib/graphSearch';

export type NodePartition = 1 | 2 | null;

export interface GraphNode {
  id: number;
  label: string;
  x: number;
  y: number;
  partition: NodePartition;
}

export interface GraphEdge {
  id: number;
  u: number;
  v: number;
}

export type GraphMode = 'move' | 'addNode' | 'addEdge' | 'delete';

/** Pestañas del modal de representaciones: A, M y lista de adyacencia. */
export type MatrixTab = 'adj' | 'inc' | 'list';

export type PresetId =
  | 'simple'
  | 'multigraph'
  | 'digraph'
  | 'complete'
  | 'bipartite'
  | 'disconnected'
  | 'euler_circuit'
  | 'euler_path';

export interface PresetParams {
  kn: number;
  km: number;
  kn2: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface ComplementSnapshot {
  edges: GraphEdge[];
  directed: boolean;
}

/** Recorrido BFS/DFS en curso: traza completa y paso mostrado. */
export interface GraphSearchState {
  trace: SearchTrace;
  index: number;
  playing: boolean;
}

export interface GraphState {
  nodes: GraphNode[];
  edges: GraphEdge[];
  directed: boolean;
  showDegrees: boolean;
  mode: GraphMode;
  activePreset: PresetId;
  params: PresetParams;
  matrixTab: MatrixTab;
  complement: {
    active: boolean;
    snapshot: ComplementSnapshot | null;
  };
  edgeSource: number | null;
  nextNodeId: number;
  nextEdgeId: number;
  /** Recorrido seleccionado en la barra (lo fija una lección con `op`). */
  searchKind: SearchKind;
  /** Traza del último recorrido; se descarta al cambiar la estructura. */
  search: GraphSearchState | null;
}
