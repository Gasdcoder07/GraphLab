import { emptyList, insertAt, insertHead, insertTail, removeAt, removeValue, reverse, search } from '../lib/lists/ops';
import { buildListSeed, LIST_VARIANT_IDS, type SeedKind } from '../lib/lists/seeds';
import type { ListModel, ListParams, ListResult, ListStats, ListStep, ListVariant } from '../lib/lists/types';
import { msg, MsgError, type Msg } from '../lib/msg';
import type { ListLessonLab } from '../data/curriculum';

export type ListOp = 'insertHead' | 'insertTail' | 'insertAt' | 'search' | 'removeValue' | 'removeAt' | 'reverse';
export type ListReprTab = 'traversal' | 'memory' | 'notation';
export type ListToggle = 'showIndices' | 'showAddresses' | 'showNulls' | 'animate';

/** Qué campos necesita cada operación. */
export const OP_NEEDS: Record<ListOp, { value: boolean; index: boolean }> = {
  insertHead: { value: true, index: false },
  insertTail: { value: true, index: false },
  insertAt: { value: true, index: true },
  search: { value: true, index: false },
  removeValue: { value: true, index: false },
  removeAt: { value: false, index: true },
  reverse: { value: false, index: false },
};

export interface ListTrace {
  op: ListOp;
  /** Argumentos de la operación; la UI compone la etiqueta en el idioma activo. */
  value?: number;
  index?: number;
  steps: ListStep[];
  stats: ListStats;
}

export interface ListState {
  variant: ListVariant;
  /** Cada variante conserva su lista al cambiar de pestaña. */
  models: Record<ListVariant, ListModel>;
  history: Record<ListVariant, ListModel[]>;
  params: ListParams;
  seedKind: SeedKind;
  trace: ListTrace | null;
  stepIndex: number;
  playing: boolean;
  showIndices: boolean;
  showAddresses: boolean;
  showNulls: boolean;
  animate: boolean;
  representationTab: ListReprTab;
  notice: Msg | null;
}

export type ListAction =
  | { type: 'SET_VARIANT'; variant: ListVariant }
  | { type: 'LOAD_SEED'; kind: SeedKind }
  | { type: 'LOAD_LESSON'; lesson: ListLessonLab }
  | { type: 'SET_PARAM'; key: keyof ListParams; value: number }
  | { type: 'RUN_OP'; op: ListOp; value?: number; index?: number }
  | { type: 'REPORT'; message: Msg }
  | { type: 'STEP_TO'; index: number }
  | { type: 'STEP_NEXT' }
  | { type: 'STEP_PREV' }
  | { type: 'SET_PLAYING'; playing: boolean }
  | { type: 'UNDO' }
  | { type: 'CLEAR' }
  | { type: 'TOGGLE'; key: ListToggle }
  | { type: 'SET_REPR_TAB'; tab: ListReprTab };

export const DEFAULT_LIST_PARAMS: ListParams = { n: 6 };

function perVariant<T>(make: (variant: ListVariant) => T): Record<ListVariant, T> {
  const out = {} as Record<ListVariant, T>;
  for (const v of LIST_VARIANT_IDS) out[v] = make(v);
  return out;
}

export function createInitialListState(): ListState {
  return {
    variant: 'singly',
    /* Todas las variantes arrancan con la semilla de ejemplo: el lienzo nunca abre vacío. */
    models: perVariant((v) => buildListSeed(v, 'canonical', DEFAULT_LIST_PARAMS)),
    history: perVariant(() => []),
    params: DEFAULT_LIST_PARAMS,
    seedKind: 'canonical',
    trace: null,
    stepIndex: 0,
    playing: false,
    showIndices: true,
    showAddresses: false,
    showNulls: true,
    animate: true,
    representationTab: 'traversal',
    notice: null,
  };
}

/**
 * Estado con el que abre una lección: la variante de la lección con su semilla
 * (por defecto `canonical`) y parámetros por defecto, sin traza ni historial.
 * La operación sugerida no se ejecuta: la preselecciona la barra (ListLab).
 */
export function createLessonListState(lesson: ListLessonLab): ListState {
  return listReducer(createInitialListState(), { type: 'LOAD_LESSON', lesson });
}

const clampIndex = (index: number, steps: number) => Math.min(Math.max(0, index), Math.max(0, steps - 1));

function commit(state: ListState, next: ListModel): ListState {
  const variant = state.variant;
  return {
    ...state,
    models: { ...state.models, [variant]: next },
    history: { ...state.history, [variant]: [...state.history[variant], state.models[variant]] },
    trace: null,
    stepIndex: 0,
    playing: false,
  };
}

function execute(model: ListModel, op: ListOp, value: number, index: number): ListResult {
  switch (op) {
    case 'insertHead':
      return insertHead(model, value);
    case 'insertTail':
      return insertTail(model, value);
    case 'insertAt':
      return insertAt(model, index, value);
    case 'search':
      return search(model, value);
    case 'removeValue':
      return removeValue(model, value);
    case 'removeAt':
      return removeAt(model, index);
    case 'reverse':
      return reverse(model);
  }
}

export function listReducer(state: ListState, action: ListAction): ListState {
  switch (action.type) {
    case 'SET_VARIANT':
      return { ...state, variant: action.variant, trace: null, stepIndex: 0, playing: false, notice: null };

    case 'LOAD_SEED': {
      const model = buildListSeed(state.variant, action.kind, state.params);
      return { ...commit(state, model), seedKind: action.kind, notice: null };
    }

    case 'LOAD_LESSON': {
      const { variant, seed = 'canonical' } = action.lesson;
      return {
        ...state,
        variant,
        params: DEFAULT_LIST_PARAMS,
        seedKind: seed,
        models: { ...state.models, [variant]: buildListSeed(variant, seed, DEFAULT_LIST_PARAMS) },
        history: { ...state.history, [variant]: [] },
        trace: null,
        stepIndex: 0,
        playing: false,
        notice: null,
      };
    }

    case 'SET_PARAM':
      return { ...state, params: { ...state.params, [action.key]: action.value } };

    case 'RUN_OP': {
      const model = state.models[state.variant];
      let result: ListResult;
      try {
        result = execute(model, action.op, action.value ?? 0, action.index ?? 0);
      } catch (error) {
        return { ...state, notice: error instanceof MsgError ? error.msg : msg('invalidOp') };
      }
      const changed = result.model !== model;
      const base = changed ? commit(state, result.model) : state;
      return {
        ...base,
        trace: {
          op: action.op,
          value: action.value,
          index: action.index,
          steps: result.steps,
          stats: result.stats,
        },
        stepIndex: 0,
        playing: state.animate && result.steps.length > 1,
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
      return { ...state, playing: action.playing && state.stepIndex < steps - 1 };
    }

    case 'UNDO': {
      const stack = state.history[state.variant];
      if (stack.length === 0) return state;
      return {
        ...state,
        models: { ...state.models, [state.variant]: stack[stack.length - 1] },
        history: { ...state.history, [state.variant]: stack.slice(0, -1) },
        trace: null,
        stepIndex: 0,
        playing: false,
        notice: null,
      };
    }

    case 'CLEAR':
      return { ...commit(state, emptyList(state.variant)), notice: null };

    case 'TOGGLE':
      return { ...state, [action.key]: !state[action.key] };

    case 'SET_REPR_TAB':
      return { ...state, representationTab: action.tab };
  }
}
