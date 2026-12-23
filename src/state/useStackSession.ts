import { useCallback, useEffect, useMemo, useReducer } from 'react';
import type { StackLessonLab } from '../data/curriculum';
import { parseValue } from '../lib/lists/keys';
import { analyzeStack, type StackAnalysis } from '../lib/stacks/analysis';
import { checkStack } from '../lib/stacks/checks';
import { STACK_VARIANT_BADGES, type StackSeedKind, type StackVariantDefinition } from '../lib/stacks/seeds';
import { OP_TAKES_VALUE, type InvariantReport, type StackOp, type StackParams, type StackStep, type StackVariant } from '../lib/stacks/types';
import { useT } from '../prefs/PrefsProvider';
import {
  createInitialStackState,
  createLessonStackState,
  stackReducer,
  type StackAction,
  type StackState,
  type StackToggle,
} from './stackReducer';

const PLAY_INTERVAL_MS = 650;

export interface StackSession {
  state: StackState;
  definition: StackVariantDefinition;
  currentStep: StackStep | null;
  analysis: StackAnalysis;
  invariants: InvariantReport;
  canUndo: boolean;
  handlers: {
    setVariant: (variant: StackVariant) => void;
    loadSeed: (kind: StackSeedKind) => void;
    setParam: (key: keyof StackParams, value: number) => void;
    /** Valida el valor si la operación lo necesita y la ejecuta; los errores van a `notice`. */
    run: (op: StackOp, valueText: string) => void;
    stepTo: (index: number) => void;
    stepNext: () => void;
    stepPrev: () => void;
    setPlaying: (playing: boolean) => void;
    undo: () => void;
    clear: () => void;
    toggle: (key: StackToggle) => void;
  };
}

const initStackState = (lesson?: StackLessonLab) => (lesson ? createLessonStackState(lesson) : createInitialStackState());

/** Sesión de PILA/LAB: vive en App (lab libre) o en una lección, con su estado inicial. */
export function useStackSession(lesson?: StackLessonLab): StackSession {
  const [state, dispatch] = useReducer(stackReducer, lesson, initStackState);
  const dispatchAction = useCallback((action: StackAction) => dispatch(action), []);

  useEffect(() => {
    if (!state.playing) return;
    const timer = window.setInterval(() => dispatchAction({ type: 'STEP_NEXT' }), PLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [state.playing, dispatchAction]);

  const model = state.models[state.variant];
  const currentStep = state.trace ? state.trace.steps[state.stepIndex] ?? null : null;
  const analysis = useMemo(() => analyzeStack(model), [model]);
  const invariants = useMemo(() => checkStack(model), [model]);
  const t = useT();
  const definition = useMemo<StackVariantDefinition>(
    () => ({ id: state.variant, badge: STACK_VARIANT_BADGES[state.variant], ...t.stack.variants.items[state.variant] }),
    [state.variant, t],
  );

  const run = useCallback(
    (op: StackOp, valueText: string) => {
      if (!OP_TAKES_VALUE[op]) return dispatchAction({ type: 'RUN_OP', op });
      const parsed = parseValue(valueText);
      if (!parsed.ok) return dispatchAction({ type: 'REPORT', message: parsed.error });
      dispatchAction({ type: 'RUN_OP', op, value: parsed.value });
    },
    [dispatchAction],
  );

  const handlers = useMemo(
    () => ({
      setVariant: (variant: StackVariant) => dispatchAction({ type: 'SET_VARIANT', variant }),
      loadSeed: (kind: StackSeedKind) => dispatchAction({ type: 'LOAD_SEED', kind }),
      setParam: (key: keyof StackParams, value: number) => dispatchAction({ type: 'SET_PARAM', key, value }),
      run,
      stepTo: (index: number) => dispatchAction({ type: 'STEP_TO', index }),
      stepNext: () => dispatchAction({ type: 'STEP_NEXT' }),
      stepPrev: () => dispatchAction({ type: 'STEP_PREV' }),
      setPlaying: (playing: boolean) => dispatchAction({ type: 'SET_PLAYING', playing }),
      undo: () => dispatchAction({ type: 'UNDO' }),
      clear: () => dispatchAction({ type: 'CLEAR' }),
      toggle: (key: StackToggle) => dispatchAction({ type: 'TOGGLE', key }),
    }),
    [run, dispatchAction],
  );

  return {
    state,
    definition,
    currentStep,
    analysis,
    invariants,
    canUndo: state.history[state.variant].length > 0,
    handlers,
  };
}
