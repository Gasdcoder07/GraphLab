import { TREE_ALGORITHMS } from '../lib/trees/registry';
import { buildSeed, type SeedKind } from '../lib/trees/seeds';
import type { OpStats, TraceStep, TreeKey, TreeParams, TreeVariant } from '../lib/trees/types';
import { TREE_VARIANTS } from '../lib/trees/registry';
import { msg, MsgError, type Msg } from '../lib/msg';
import type { TreeLessonLab } from '../data/curriculum';

export type TreeOp = 'insert' | 'search' | 'remove';
export type RepresentationTab = 'traversal' | 'array' | 'parens';
export type TreeToggle = 'showKeys' | 'showHeight' | 'showNulls' | 'animate';

export interface TraceState {
  op: TreeOp;
  key: TreeKey;
  steps: TraceStep[];
  stats: OpStats;
}

export interface TreeState {
  variant: TreeVariant;
  /** Cada variante conserva su árbol al cambiar de pestaña. */
  models: Record<TreeVariant, unknown>;
  /** Pila de modelos previos para deshacer, por variante. */
  history: Record<TreeVariant, unknown[]>;
  params: TreeParams;
  seedKind: SeedKind;
  trace: TraceState | null;
  stepIndex: number;
  playing: boolean;
  showKeys: boolean;
  showHeight: boolean;
  showNulls: boolean;
  animate: boolean;
  representationTab: RepresentationTab;
  /** Mensaje de la última acción no ejecutada (validación, clave repetida no aplica). */
  notice: Msg | null;
}

export type TreeAction =
  | { type: 'SET_VARIANT'; variant: TreeVariant }
  | { type: 'LOAD_SEED'; kind: SeedKind }
  | { type: 'LOAD_LESSON'; lesson: TreeLessonLab }
  | { type: 'SET_PARAM'; key: keyof TreeParams; value: number }
  | { type: 'RUN_OP'; op: TreeOp; key: TreeKey }
  | { type: 'REPORT'; message: Msg }
  | { type: 'STEP_TO'; index: number }
  | { type: 'STEP_NEXT' }
  | { type: 'STEP_PREV' }
  | { type: 'SET_PLAYING'; playing: boolean }
  | { type: 'UNDO' }
  | { type: 'CLEAR' }
  | { type: 'TOGGLE'; key: TreeToggle }
  | { type: 'SET_REPR_TAB'; tab: RepresentationTab };

export const DEFAULT_PARAMS: TreeParams = { n: 7, t: 2 };

function emptyModels(params: TreeParams): Record<TreeVariant, unknown> {
  const out = {} as Record<TreeVariant, unknown>;
  for (const v of TREE_VARIANTS) out[v] = TREE_ALGORITHMS[v].empty(params);
  return out;
}

function emptyHistory(): Record<TreeVariant, unknown[]> {
  const out = {} as Record<TreeVariant, unknown[]>;
  for (const v of TREE_VARIANTS) out[v] = [];
  return out;
}

export function createInitialTreeState(): TreeState {
  const models = emptyModels(DEFAULT_PARAMS);
  models.bst = buildSeed('bst', 'canonical', DEFAULT_PARAMS);
  return {
    variant: 'bst',
    models,
    history: emptyHistory(),
    params: DEFAULT_PARAMS,
    seedKind: 'canonical',
    trace: null,
    stepIndex: 0,
    playing: false,
    showKeys: true,
    showHeight: false,
    showNulls: false,
    animate: true,
    representationTab: 'traversal',
    notice: null,
  };
}

/** Estado con el que abre una lección de árboles (ver `createLessonListState`). */
export function createLessonTreeState(lesson: TreeLessonLab): TreeState {
  return treeReducer(createInitialTreeState(), { type: 'LOAD_LESSON', lesson });
}

const clampIndex = (index: number, steps: number) => Math.min(Math.max(0, index), Math.max(0, steps - 1));

/** Guarda el modelo actual en la historia y lo sustituye. */
function commit(state: TreeState, variant: TreeVariant, next: unknown): TreeState {
  return {
    ...state,
    models: { ...state.models, [variant]: next },
    history: { ...state.history, [variant]: [...state.history[variant], state.models[variant]] },
    trace: null,
    stepIndex: 0,
    playing: false,
  };
}

export function treeReducer(state: TreeState, action: TreeAction): TreeState {
  switch (action.type) {
    case 'SET_VARIANT':
      return { ...state, variant: action.variant, trace: null, stepIndex: 0, playing: false, notice: null };

    case 'LOAD_SEED': {
      const model = buildSeed(state.variant, action.kind, state.params);
      return { ...commit(state, state.variant, model), seedKind: action.kind, notice: null };
    }

    case 'LOAD_LESSON': {
      const { variant, seed = 'canonical', panel } = action.lesson;
      return {
        ...state,
        variant,
        params: DEFAULT_PARAMS,
        seedKind: seed,
        models: { ...state.models, [variant]: buildSeed(variant, seed, DEFAULT_PARAMS) },
        history: { ...state.history, [variant]: [] },
        representationTab: panel === 'traversals' ? 'traversal' : state.representationTab,
        trace: null,
        stepIndex: 0,
        playing: false,
        notice: null,
      };
    }

    case 'SET_PARAM': {
      const params = { ...state.params, [action.key]: action.value } as TreeParams;
      // Cambiar el orden t reconstruye la semilla actual del B-tree con la nueva configuración.
      const rebuild = action.key === 't' && state.variant === 'btree';
      if (rebuild) {
        const model = buildSeed(state.variant, state.seedKind, params);
        return { ...commit({ ...state, params }, state.variant, model), params };
      }
      return { ...state, params };
    }

    case 'RUN_OP': {
      const algorithm = TREE_ALGORITHMS[state.variant];
      const model = state.models[state.variant];
      let result;
      try {
        if (action.op === 'insert') result = algorithm.insert(model, action.key);
        else if (action.op === 'remove') result = algorithm.remove(model, action.key);
        else result = algorithm.search(model, action.key);
      } catch (error) {
        return { ...state, notice: error instanceof MsgError ? error.msg : msg('invalidOp') };
      }
      const changed = result.model !== model;
      const base = changed ? commit(state, state.variant, result.model) : state;
      const playing = state.animate && result.steps.length > 1;
      return {
        ...base,
        trace: { op: action.op, key: action.key, steps: result.steps, stats: result.stats },
        stepIndex: 0,
        playing,
        notice: null,
      };
    }

    case 'REPORT':
      return { ...state, notice: action.message };

    case 'STEP_TO': {
      const steps = state.trace?.steps.length ?? 0;
      const index = clampIndex(action.index, steps);
      return { ...state, stepIndex: index, playing: state.playing && index < steps - 1 };
    }

    case 'STEP_NEXT': {
      const steps = state.trace?.steps.length ?? 0;
      const index = clampIndex(state.stepIndex + 1, steps);
      return { ...state, stepIndex: index, playing: state.playing && index < steps - 1 };
    }

    case 'STEP_PREV': {
      const steps = state.trace?.steps.length ?? 0;
      return { ...state, stepIndex: clampIndex(state.stepIndex - 1, steps), playing: false };
    }

    case 'SET_PLAYING': {
      const steps = state.trace?.steps.length ?? 0;
      const atEnd = state.stepIndex >= steps - 1;
      return { ...state, playing: action.playing && !atEnd };
    }

    case 'UNDO': {
      const stack = state.history[state.variant];
      if (stack.length === 0) return state;
      const previous = stack[stack.length - 1];
      return {
        ...state,
        models: { ...state.models, [state.variant]: previous },
        history: { ...state.history, [state.variant]: stack.slice(0, -1) },
        trace: null,
        stepIndex: 0,
        playing: false,
        notice: null,
      };
    }

    case 'CLEAR': {
      const empty = TREE_ALGORITHMS[state.variant].empty(state.params);
      return { ...commit(state, state.variant, empty), notice: null };
    }

    case 'TOGGLE':
      return { ...state, [action.key]: !state[action.key] };

    case 'SET_REPR_TAB':
      return { ...state, representationTab: action.tab };
  }
}
