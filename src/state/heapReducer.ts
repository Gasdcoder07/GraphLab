import { build, emptyHeap, extract, insert, sort } from '../lib/heaps/ops';
import { buildHeapSeed, HEAP_VARIANT_IDS, type HeapSeedKind } from '../lib/heaps/seeds';
import type { HeapModel, HeapParams, HeapResult, HeapStats, HeapStep, HeapVariant } from '../lib/heaps/types';
import { msg, MsgError, type Msg } from '../lib/msg';
import type { HeapLessonLab } from '../data/curriculum';

export type HeapOp = 'insert' | 'extract' | 'build' | 'sort';
export type HeapToggle = 'showIndices' | 'animate';

export interface HeapTrace {
  op: HeapOp;
  /** Clave insertada o número de valores construidos; la UI compone la etiqueta. */
  value?: number;
  count?: number;
  steps: HeapStep[];
  stats: HeapStats;
}

export interface HeapState {
  variant: HeapVariant;
  /** Cada variante (min / max) conserva su arreglo. */
  models: Record<HeapVariant, HeapModel>;
  history: Record<HeapVariant, HeapModel[]>;
  params: HeapParams;
  seedKind: HeapSeedKind;
  trace: HeapTrace | null;
  stepIndex: number;
  playing: boolean;
  showIndices: boolean;
  animate: boolean;
  notice: Msg | null;
}

export type HeapAction =
  | { type: 'SET_VARIANT'; variant: HeapVariant }
  | { type: 'LOAD_SEED'; kind: HeapSeedKind }
  | { type: 'LOAD_LESSON'; lesson: HeapLessonLab }
  | { type: 'SET_PARAM'; key: keyof HeapParams; value: number }
  | { type: 'RUN_OP'; op: HeapOp; value?: number; values?: number[] }
  | { type: 'REPORT'; message: Msg }
  | { type: 'STEP_TO'; index: number }
  | { type: 'STEP_NEXT' }
  | { type: 'STEP_PREV' }
  | { type: 'SET_PLAYING'; playing: boolean }
  | { type: 'UNDO' }
  | { type: 'CLEAR' }
  | { type: 'TOGGLE'; key: HeapToggle };

export const DEFAULT_HEAP_PARAMS: HeapParams = { n: 9 };

function perVariant<T>(make: (variant: HeapVariant) => T): Record<HeapVariant, T> {
  const out = {} as Record<HeapVariant, T>;
  for (const v of HEAP_VARIANT_IDS) out[v] = make(v);
  return out;
}

export function createInitialHeapState(): HeapState {
  return {
    variant: 'min',
    models: perVariant((v) => buildHeapSeed(v, 'canonical', DEFAULT_HEAP_PARAMS)),
    history: perVariant(() => []),
    params: DEFAULT_HEAP_PARAMS,
    seedKind: 'canonical',
    trace: null,
    stepIndex: 0,
    playing: false,
    showIndices: true,
    animate: true,
    notice: null,
  };
}

/** Estado con el que abre una lección de heaps (ver `createLessonListState`). */
export function createLessonHeapState(lesson: HeapLessonLab): HeapState {
  return heapReducer(createInitialHeapState(), { type: 'LOAD_LESSON', lesson });
}

const clampIndex = (index: number, steps: number) => Math.min(Math.max(0, index), Math.max(0, steps - 1));

function commit(state: HeapState, next: HeapModel): HeapState {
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

function execute(model: HeapModel, op: HeapOp, value: number, values?: number[]): HeapResult {
  switch (op) {
    case 'insert':
      return insert(model, value);
    case 'extract':
      return extract(model);
    case 'build':
      return build(model, values);
    case 'sort':
      return sort(model);
  }
}

export function heapReducer(state: HeapState, action: HeapAction): HeapState {
  switch (action.type) {
    case 'SET_VARIANT':
      return { ...state, variant: action.variant, trace: null, stepIndex: 0, playing: false, notice: null };

    case 'LOAD_SEED': {
      const model = buildHeapSeed(state.variant, action.kind, state.params);
      return { ...commit(state, model), seedKind: action.kind, notice: null };
    }

    case 'LOAD_LESSON': {
      const { variant, seed = 'canonical' } = action.lesson;
      return {
        ...state,
        variant,
        params: DEFAULT_HEAP_PARAMS,
        seedKind: seed,
        models: { ...state.models, [variant]: buildHeapSeed(variant, seed, DEFAULT_HEAP_PARAMS) },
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
      let result: HeapResult;
      try {
        result = execute(model, action.op, action.value ?? 0, action.values);
      } catch (error) {
        return { ...state, notice: error instanceof MsgError ? error.msg : msg('invalidOp') };
      }
      const base = commit(state, result.model);
      return {
        ...base,
        trace: {
          op: action.op,
          value: action.value,
          count: action.op === 'build' ? result.model.items.length : undefined,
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
      return { ...commit(state, emptyHeap(state.variant)), notice: null };

    case 'TOGGLE':
      return { ...state, [action.key]: !state[action.key] };
  }
}
