import { buildPreset } from '../data/presets';
import type { GraphLessonLab } from '../data/curriculum';
import { searchTrace, type SearchKind } from '../lib/graphSearch';
import type {
  GraphEdge,
  GraphMode,
  GraphState,
  MatrixTab,
  PresetId,
  PresetParams,
  Size,
} from '../types';

export type GraphAction =
  | { type: 'LOAD_PRESET'; presetId: PresetId; size: Size }
  | { type: 'LOAD_LESSON'; lesson: GraphLessonLab; size: Size }
  | { type: 'CLEAR' }
  | { type: 'SET_MODE'; mode: GraphMode }
  | { type: 'ADD_NODE'; x: number; y: number }
  | { type: 'MOVE_NODE'; id: number; x: number; y: number }
  | { type: 'ADD_EDGE'; u: number; v: number }
  | { type: 'DELETE_NODE'; id: number }
  | { type: 'DELETE_EDGE'; id: number }
  | { type: 'SET_EDGE_SOURCE'; id: number | null }
  | { type: 'TOGGLE_DIRECTED' }
  | { type: 'TOGGLE_DEGREES' }
  | { type: 'TOGGLE_COMPLEMENT' }
  | { type: 'SET_PARAM'; key: keyof PresetParams; value: number; size: Size }
  | { type: 'SET_MATRIX_TAB'; tab: MatrixTab }
  | { type: 'RESIZE_GRAPH'; from: Size; to: Size }
  | { type: 'SET_ADJACENCY'; u: number; v: number; count: number }
  | { type: 'SET_EDGE_ENDPOINTS'; id: number; u: number; v: number }
  | { type: 'SET_SEARCH_KIND'; kind: SearchKind }
  | { type: 'RUN_SEARCH'; kind: SearchKind; start: number; animate: boolean }
  | { type: 'SEARCH_STEP_TO'; index: number }
  | { type: 'SEARCH_STEP_NEXT' }
  | { type: 'SEARCH_STEP_PREV' }
  | { type: 'SEARCH_PLAYING'; playing: boolean }
  | { type: 'CLEAR_SEARCH' };

/** Tope de aristas paralelas editables desde una celda de A. */
export const MAX_PARALLEL_EDGES = 9;

export const initialGraphState: GraphState = {
  nodes: [],
  edges: [],
  directed: false,
  showDegrees: true,
  mode: 'move',
  activePreset: 'simple',
  params: {
    kn: 5,
    km: 3,
    kn2: 3,
  },
  matrixTab: 'adj',
  complement: {
    active: false,
    snapshot: null,
  },
  edgeSource: null,
  nextNodeId: 1,
  nextEdgeId: 1,
  searchKind: 'bfs',
  search: null,
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function graphFromPreset(
  presetId: PresetId,
  params: PresetParams,
  size: Size,
): Pick<
  GraphState,
  | 'nodes'
  | 'edges'
  | 'directed'
  | 'activePreset'
  | 'complement'
  | 'edgeSource'
  | 'nextNodeId'
  | 'nextEdgeId'
> {
  const built = buildPreset(presetId, params, size);
  return {
    nodes: built.nodes,
    edges: built.edges,
    directed: built.directed,
    activePreset: presetId,
    complement: { active: false, snapshot: null },
    edgeSource: null,
    nextNodeId:
      built.nodes.reduce((max, node) => Math.max(max, node.id), 0) + 1,
    nextEdgeId:
      built.edges.reduce((max, edge) => Math.max(max, edge.id), 0) + 1,
  };
}

/**
 * Reducer de GRAFO/LAB. Cualquier cambio de estructura (vértices, aristas o
 * dirección) descarta la traza del recorrido, que dejaría de corresponder al
 * grafo; mover vértices o redimensionar el lienzo la conserva.
 */
export function graphReducer(
  state: GraphState,
  action: GraphAction,
): GraphState {
  const next = reduceGraph(state, action);
  if (
    next.search &&
    next !== state &&
    (next.edges !== state.edges ||
      next.directed !== state.directed ||
      next.nodes.length !== state.nodes.length)
  ) {
    return { ...next, search: null };
  }
  return next;
}

const clampStep = (index: number, total: number) =>
  Math.min(Math.max(0, index), Math.max(0, total - 1));

function reduceGraph(state: GraphState, action: GraphAction): GraphState {
  switch (action.type) {
    case 'LOAD_PRESET':
      return {
        ...state,
        ...graphFromPreset(action.presetId, state.params, action.size),
      };

    /* Las coordenadas son píxeles del lienzo: la lección se carga cuando este informa su tamaño.
       `op` (bfs/dfs) preselecciona el recorrido de la barra, sin ejecutarlo. */
    case 'LOAD_LESSON': {
      const { preset, panel, op } = action.lesson;
      return {
        ...state,
        ...graphFromPreset(preset, initialGraphState.params, action.size),
        params: initialGraphState.params,
        mode: 'move',
        matrixTab: panel === 'matrices' ? 'adj' : state.matrixTab,
        showDegrees: panel === 'degrees' ? true : state.showDegrees,
        searchKind: op ?? state.searchKind,
        search: null,
      };
    }

    case 'CLEAR':
      return {
        ...state,
        nodes: [],
        edges: [],
        mode: 'move',
        complement: { active: false, snapshot: null },
        edgeSource: null,
        nextNodeId: 1,
        nextEdgeId: 1,
      };

    case 'SET_MODE':
      return {
        ...state,
        mode: action.mode,
        edgeSource: null,
      };

    case 'ADD_NODE': {
      if (state.complement.active) return state;
      const id = state.nextNodeId;
      return {
        ...state,
        nodes: [
          ...state.nodes,
          {
            id,
            label: `v${id}`,
            x: action.x,
            y: action.y,
            partition: null,
          },
        ],
        nextNodeId: id + 1,
      };
    }

    case 'MOVE_NODE':
      return {
        ...state,
        nodes: state.nodes.map((node) =>
          node.id === action.id
            ? { ...node, x: action.x, y: action.y }
            : node,
        ),
      };

    case 'ADD_EDGE': {
      if (state.complement.active) return state;
      const exists = state.nodes.some(
        (node) => node.id === action.u || node.id === action.v,
      );
      const uExists = state.nodes.some((node) => node.id === action.u);
      const vExists = state.nodes.some((node) => node.id === action.v);
      if (!exists || !uExists || !vExists) return state;
      const id = state.nextEdgeId;
      return {
        ...state,
        edges: [...state.edges, { id, u: action.u, v: action.v }],
        nextEdgeId: id + 1,
        edgeSource: null,
      };
    }

    case 'DELETE_NODE': {
      if (state.complement.active) return state;
      return {
        ...state,
        nodes: state.nodes.filter((node) => node.id !== action.id),
        edges: state.edges.filter(
          (edge) => edge.u !== action.id && edge.v !== action.id,
        ),
        edgeSource:
          state.edgeSource === action.id ? null : state.edgeSource,
      };
    }

    case 'DELETE_EDGE': {
      if (state.complement.active) return state;
      return {
        ...state,
        edges: state.edges.filter((edge) => edge.id !== action.id),
      };
    }

    case 'SET_EDGE_SOURCE':
      return {
        ...state,
        edgeSource: action.id,
      };

    case 'TOGGLE_DIRECTED':
      if (state.complement.active) return state;
      return {
        ...state,
        directed: !state.directed,
      };

    case 'TOGGLE_DEGREES':
      return {
        ...state,
        showDegrees: !state.showDegrees,
      };

    case 'TOGGLE_COMPLEMENT': {
      if (state.nodes.length === 0) return state;

      if (state.complement.active) {
        const snapshot = state.complement.snapshot;
        if (!snapshot) {
          return {
            ...state,
            mode: 'move',
            complement: { active: false, snapshot: null },
            edgeSource: null,
          };
        }
        return {
          ...state,
          edges: snapshot.edges.map((edge) => ({ ...edge })),
          directed: snapshot.directed,
          mode: 'move',
          complement: { active: false, snapshot: null },
          edgeSource: null,
          nextEdgeId:
            snapshot.edges.reduce(
              (max, edge) => Math.max(max, edge.id),
              0,
            ) + 1,
        };
      }

      const snapshot: GraphState['complement']['snapshot'] = {
        edges: state.edges.map((edge) => ({ ...edge })),
        directed: state.directed,
      };
      const existing = new Set<string>();
      snapshot.edges.forEach((edge) => {
        const key = `${Math.min(edge.u, edge.v)}-${Math.max(edge.u, edge.v)}`;
        existing.add(key);
      });

      const complementEdges: GraphEdge[] = [];
      let edgeId = 1;
      for (let i = 0; i < state.nodes.length; i++) {
        for (let j = i + 1; j < state.nodes.length; j++) {
          const u = state.nodes[i].id;
          const v = state.nodes[j].id;
          const key = `${Math.min(u, v)}-${Math.max(u, v)}`;
          if (!existing.has(key)) {
            complementEdges.push({ id: edgeId++, u, v });
          }
        }
      }

      return {
        ...state,
        edges: complementEdges,
        directed: false,
        mode: 'move',
        complement: { active: true, snapshot },
        edgeSource: null,
        nextEdgeId: edgeId,
      };
    }

    case 'SET_PARAM': {
      const params: PresetParams = {
        ...state.params,
        [action.key]: action.value,
      };
      const shouldRebuild =
        (state.activePreset === 'complete' && action.key === 'kn') ||
        (state.activePreset === 'bipartite' &&
          (action.key === 'km' || action.key === 'kn2'));

      if (!shouldRebuild) {
        return { ...state, params };
      }

      return {
        ...state,
        params,
        ...graphFromPreset(state.activePreset, params, action.size),
      };
    }

    case 'SET_MATRIX_TAB':
      return {
        ...state,
        matrixTab: action.tab,
      };

    case 'RESIZE_GRAPH': {
      if (
        action.from.width <= 0 ||
        action.from.height <= 0 ||
        state.nodes.length === 0
      ) {
        return state;
      }
      const sx = action.to.width / action.from.width;
      const sy = action.to.height / action.from.height;
      return {
        ...state,
        nodes: state.nodes.map((node) => ({
          ...node,
          x: clamp(node.x * sx, 30, Math.max(30, action.to.width - 30)),
          y: clamp(node.y * sy, 34, Math.max(34, action.to.height - 48)),
        })),
      };
    }

    case 'SET_ADJACENCY': {
      if (state.complement.active) return state;
      const { u, v } = action;
      const ids = new Set(state.nodes.map((node) => node.id));
      if (!ids.has(u) || !ids.has(v)) return state;

      const matches = (edge: GraphEdge) =>
        state.directed
          ? edge.u === u && edge.v === v
          : (edge.u === u && edge.v === v) || (edge.u === v && edge.v === u);
      const current = state.edges.filter(matches);
      const target = clamp(Math.round(action.count), 0, MAX_PARALLEL_EDGES);
      if (target === current.length) return state;

      if (target < current.length) {
        const removed = new Set(
          current.slice(target).map((edge) => edge.id),
        );
        return {
          ...state,
          edges: state.edges.filter((edge) => !removed.has(edge.id)),
          edgeSource: null,
        };
      }

      const added: GraphEdge[] = [];
      let nextEdgeId = state.nextEdgeId;
      for (let k = current.length; k < target; k++) {
        added.push({ id: nextEdgeId++, u, v });
      }
      return {
        ...state,
        edges: [...state.edges, ...added],
        nextEdgeId,
        edgeSource: null,
      };
    }

    case 'SET_EDGE_ENDPOINTS': {
      if (state.complement.active) return state;
      const ids = new Set(state.nodes.map((node) => node.id));
      if (!ids.has(action.u) || !ids.has(action.v)) return state;
      if (!state.edges.some((edge) => edge.id === action.id)) return state;
      return {
        ...state,
        edges: state.edges.map((edge) =>
          edge.id === action.id
            ? { ...edge, u: action.u, v: action.v }
            : edge,
        ),
        edgeSource: null,
      };
    }

    case 'SET_SEARCH_KIND':
      return state.searchKind === action.kind ? state : { ...state, searchKind: action.kind };

    /* En la vista Ḡ no se recorre: sus aristas son discontinuas y el árbol se dibuja sólido. */
    case 'RUN_SEARCH': {
      if (state.complement.active) return state;
      const trace = searchTrace(action.kind, state.nodes, state.edges, state.directed, action.start);
      if (!trace) return state;
      return {
        ...state,
        searchKind: action.kind,
        search: { trace, index: 0, playing: action.animate && trace.steps.length > 1 },
      };
    }

    case 'SEARCH_STEP_TO': {
      if (!state.search) return state;
      const index = clampStep(action.index, state.search.trace.steps.length);
      return { ...state, search: { ...state.search, index, playing: false } };
    }

    case 'SEARCH_STEP_NEXT': {
      if (!state.search) return state;
      const total = state.search.trace.steps.length;
      const index = clampStep(state.search.index + 1, total);
      return { ...state, search: { ...state.search, index, playing: state.search.playing && index < total - 1 } };
    }

    case 'SEARCH_STEP_PREV': {
      if (!state.search) return state;
      const index = clampStep(state.search.index - 1, state.search.trace.steps.length);
      return { ...state, search: { ...state.search, index, playing: false } };
    }

    case 'SEARCH_PLAYING': {
      if (!state.search) return state;
      const total = state.search.trace.steps.length;
      /* Reproducir desde el final vuelve a empezar. */
      const index = action.playing && state.search.index >= total - 1 ? 0 : state.search.index;
      return { ...state, search: { ...state.search, index, playing: action.playing && total > 1 } };
    }

    case 'CLEAR_SEARCH':
      return state.search ? { ...state, search: null } : state;

    default:
      return state;
  }
}
