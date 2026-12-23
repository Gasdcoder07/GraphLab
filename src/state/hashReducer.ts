import { emptyTable, insert, remove, resize, search } from '../lib/hash/ops';
import { buildHashSeed, HASH_VARIANT_IDS, type HashSeedKind } from '../lib/hash/seeds';
import type { HashModel, HashParams, HashResult, HashStats, HashStep, HashVariant } from '../lib/hash/types';
import { msg, MsgError, type Msg } from '../lib/msg';
import type { HashLessonLab } from '../data/curriculum';

export type HashOp = 'insert' | 'search' | 'remove' | 'resize';
export type HashReprTab = 'table' | 'distribution' | 'probes';
export type HashToggle = 'showIndices' | 'showProbes' | 'showClusters' | 'animate';

/** Qué operaciones necesitan una clave. */
export const OP_NEEDS_KEY: Record<HashOp, boolean> = {
  insert: true,
  search: true,
  remove: true,
  resize: false,
};

export interface HashTrace {
  op: HashOp;
  /** Clave de la operación; la UI compone la etiqueta en el idioma activo. */
  key?: number;
  steps: HashStep[];
  stats: HashStats;
}

export interface HashState {
  variant: HashVariant;
  /** Cada variante conserva su tabla al cambiar de pestaña. */
  models: Record<HashVariant, HashModel>;
  history: Record<HashVariant, HashModel[]>;
  params: HashParams;
  seedKind: HashSeedKind;
  trace: HashTrace | null;
  stepIndex: number;
  playing: boolean;
  showIndices: boolean;
  showProbes: boolean;
  showClusters: boolean;
  animate: boolean;
  representationTab: HashReprTab;
  notice: Msg | null;
}

export type HashAction =
  | { type: 'SET_VARIANT'; variant: HashVariant }
  | { type: 'LOAD_SEED'; kind: HashSeedKind }
  | { type: 'LOAD_LESSON'; lesson: HashLessonLab }
  | { type: 'SET_PARAM'; key: keyof HashParams; value: number }
  | { type: 'RUN_OP'; op: HashOp; key?: number }
  | { type: 'REPORT'; message: Msg }
  | { type: 'STEP_TO'; index: number }
  | { type: 'STEP_NEXT' }
  | { type: 'STEP_PREV' }
  | { type: 'SET_PLAYING'; playing: boolean }
  | { type: 'UNDO' }
  | { type: 'CLEAR' }
  | { type: 'TOGGLE'; key: HashToggle }
  | { type: 'SET_REPR_TAB'; tab: HashReprTab };

export const DEFAULT_HASH_PARAMS: HashParams = { n: 6, m: 11 };

function perVariant<T>(make: (variant: HashVariant) => T): Record<HashVariant, T> {
  const out = {} as Record<HashVariant, T>;
  for (const v of HASH_VARIANT_IDS) out[v] = make(v);
  return out;
}

export function createInitialHashState(): HashState {
  return {
    variant: 'chaining',
    /* Todas las variantes arrancan con la semilla de ejemplo: el lienzo nunca abre vacío. */
    models: perVariant((v) => buildHashSeed(v, 'canonical', DEFAULT_HASH_PARAMS)),
    history: perVariant(() => []),
    params: DEFAULT_HASH_PARAMS,
    seedKind: 'canonical',
    trace: null,
    stepIndex: 0,
    playing: false,
    showIndices: true,
    showProbes: true,
    showClusters: false,
    animate: true,
    representationTab: 'table',
    notice: null,
  };
}

/** Estado con el que abre una lección de tablas hash (ver `createLessonListState`). */
export function createLessonHashState(lesson: HashLessonLab): HashState {
  return hashReducer(createInitialHashState(), { type: 'LOAD_LESSON', lesson });
}

const clampIndex = (index: number, steps: number) => Math.min(Math.max(0, index), Math.max(0, steps - 1));

function commit(state: HashState, next: HashModel): HashState {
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

function execute(model: HashModel, op: HashOp, key: number): HashResult {
  switch (op) {
    case 'insert':
      return insert(model, key);
    case 'search':
      return search(model, key);
    case 'remove':
      return remove(model, key);
    case 'resize':
      return resize(model);
  }
}

export function hashReducer(state: HashState, action: HashAction): HashState {
  switch (action.type) {
    case 'SET_VARIANT':
      return { ...state, variant: action.variant, trace: null, stepIndex: 0, playing: false, notice: null };

    case 'LOAD_SEED': {
      const model = buildHashSeed(state.variant, action.kind, state.params);
      return { ...commit(state, model), seedKind: action.kind, notice: null };
    }

    case 'LOAD_LESSON': {
      const { variant, seed = 'canonical' } = action.lesson;
      return {
        ...state,
        variant,
        params: DEFAULT_HASH_PARAMS,
        seedKind: seed,
        models: { ...state.models, [variant]: buildHashSeed(variant, seed, DEFAULT_HASH_PARAMS) },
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
      let result: HashResult;
      try {
        result = execute(model, action.op, action.key ?? 0);
      } catch (error) {
        return { ...state, notice: error instanceof MsgError ? error.msg : msg('invalidOp') };
      }
      const changed = result.model !== model;
      const base = changed ? commit(state, result.model) : state;
      return {
        ...base,
        trace: { op: action.op, key: action.key, steps: result.steps, stats: result.stats },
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
      return { ...commit(state, emptyTable(state.variant, state.params.m)), notice: null };

    case 'TOGGLE':
      return { ...state, [action.key]: !state[action.key] };

    case 'SET_REPR_TAB':
      return { ...state, representationTab: action.tab };
  }
}
