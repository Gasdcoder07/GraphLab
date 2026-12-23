import { emptyStack, runStackOp } from '../lib/stacks/ops';
import { buildStackSeed, STACK_VARIANT_IDS, type StackSeedKind } from '../lib/stacks/seeds';
import type { StackModel, StackOp, StackParams, StackResult, StackStats, StackStep, StackVariant } from '../lib/stacks/types';
import { msg, MsgError, type Msg } from '../lib/msg';
import type { StackLessonLab } from '../data/curriculum';

export type StackToggle = 'showIndices' | 'showNulls' | 'animate';

export interface StackTrace {
  op: StackOp;
  value?: number;
  steps: StackStep[];
  stats: StackStats;
}

export interface StackState {
  variant: StackVariant;
  /** Cada variante conserva su estructura al cambiar de pestaña. */
  models: Record<StackVariant, StackModel>;
  history: Record<StackVariant, StackModel[]>;
  params: StackParams;
  seedKind: StackSeedKind;
  trace: StackTrace | null;
  stepIndex: number;
  playing: boolean;
  showIndices: boolean;
  showNulls: boolean;
  animate: boolean;
  notice: Msg | null;
}

export type StackAction =
  | { type: 'SET_VARIANT'; variant: StackVariant }
  | { type: 'LOAD_SEED'; kind: StackSeedKind }
  | { type: 'LOAD_LESSON'; lesson: StackLessonLab }
  | { type: 'SET_PARAM'; key: keyof StackParams; value: number }
  | { type: 'RUN_OP'; op: StackOp; value?: number }
  | { type: 'REPORT'; message: Msg }
  | { type: 'STEP_TO'; index: number }
  | { type: 'STEP_NEXT' }
  | { type: 'STEP_PREV' }
  | { type: 'SET_PLAYING'; playing: boolean }
  | { type: 'UNDO' }
  | { type: 'CLEAR' }
  | { type: 'TOGGLE'; key: StackToggle };

export const DEFAULT_STACK_PARAMS: StackParams = { n: 5 };

function perVariant<T>(make: (variant: StackVariant) => T): Record<StackVariant, T> {
  const out = {} as Record<StackVariant, T>;
  for (const v of STACK_VARIANT_IDS) out[v] = make(v);
  return out;
}

export function createInitialStackState(): StackState {
  return {
    variant: 'stack-list',
    models: perVariant((v) => buildStackSeed(v, 'canonical', DEFAULT_STACK_PARAMS)),
    history: perVariant(() => []),
    params: DEFAULT_STACK_PARAMS,
    seedKind: 'canonical',
    trace: null,
    stepIndex: 0,
    playing: false,
    showIndices: true,
    showNulls: true,
    animate: true,
    notice: null,
  };
}

/** Estado con el que abre una lección de pilas y colas (ver `createLessonListState`). */
export function createLessonStackState(lesson: StackLessonLab): StackState {
  return stackReducer(createInitialStackState(), { type: 'LOAD_LESSON', lesson });
}

const clampIndex = (index: number, steps: number) => Math.min(Math.max(0, index), Math.max(0, steps - 1));

function commit(state: StackState, next: StackModel): StackState {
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

export function stackReducer(state: StackState, action: StackAction): StackState {
  switch (action.type) {
    case 'SET_VARIANT':
      return { ...state, variant: action.variant, trace: null, stepIndex: 0, playing: false, notice: null };

    case 'LOAD_SEED': {
      const model = buildStackSeed(state.variant, action.kind, state.params);
      return { ...commit(state, model), seedKind: action.kind, notice: null };
    }

    case 'LOAD_LESSON': {
      const { variant, seed = 'canonical' } = action.lesson;
      return {
        ...state,
        variant,
        params: DEFAULT_STACK_PARAMS,
        seedKind: seed,
        models: { ...state.models, [variant]: buildStackSeed(variant, seed, DEFAULT_STACK_PARAMS) },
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
      let result: StackResult;
      try {
        result = runStackOp(model, action.op, action.value ?? 0);
      } catch (error) {
        return { ...state, notice: error instanceof MsgError ? error.msg : msg('invalidOp') };
      }
      const base = result.model !== model ? commit(state, result.model) : state;
      return {
        ...base,
        trace: { op: action.op, value: action.value, steps: result.steps, stats: result.stats },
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
      return { ...commit(state, emptyStack(state.variant)), notice: null };

    case 'TOGGLE':
      return { ...state, [action.key]: !state[action.key] };
  }
}
