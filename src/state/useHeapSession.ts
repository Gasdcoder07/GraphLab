import { useCallback, useEffect, useMemo, useReducer } from 'react';
import type { HeapLessonLab } from '../data/curriculum';
import { analyzeHeap, type HeapAnalysis } from '../lib/heaps/analysis';
import { checkHeap } from '../lib/heaps/checks';
import { parseHeapKey, parseValueList } from '../lib/heaps/keys';
import { HEAP_VARIANT_BADGES, type HeapSeedKind, type HeapVariantDefinition } from '../lib/heaps/seeds';
import { snapshotOf } from '../lib/heaps/trace';
import type { HeapParams, HeapSnapshot, HeapStep, HeapVariant, InvariantReport } from '../lib/heaps/types';
import { useT } from '../prefs/PrefsProvider';
import {
  createInitialHeapState,
  createLessonHeapState,
  heapReducer,
  type HeapAction,
  type HeapOp,
  type HeapState,
  type HeapToggle,
} from './heapReducer';

const PLAY_INTERVAL_MS = 650;

export interface HeapSession {
  state: HeapState;
  definition: HeapVariantDefinition;
  /** Arreglo del paso actual (o del modelo sin traza). */
  snapshot: HeapSnapshot;
  currentStep: HeapStep | null;
  analysis: HeapAnalysis;
  invariants: InvariantReport;
  canUndo: boolean;
  handlers: {
    setVariant: (variant: HeapVariant) => void;
    loadSeed: (kind: HeapSeedKind) => void;
    setParam: (key: keyof HeapParams, value: number) => void;
    /** Valida el campo de la operación y la ejecuta; los errores van a `notice`. */
    run: (op: HeapOp, text: string) => void;
    stepTo: (index: number) => void;
    stepNext: () => void;
    stepPrev: () => void;
    setPlaying: (playing: boolean) => void;
    undo: () => void;
    clear: () => void;
    toggle: (key: HeapToggle) => void;
  };
}

const initHeapState = (lesson?: HeapLessonLab) => (lesson ? createLessonHeapState(lesson) : createInitialHeapState());

/** Sesión de HEAP/LAB: vive en App (lab libre) o en una lección, con su estado inicial. */
export function useHeapSession(lesson?: HeapLessonLab): HeapSession {
  const [state, dispatch] = useReducer(heapReducer, lesson, initHeapState);
  const dispatchAction = useCallback((action: HeapAction) => dispatch(action), []);

  useEffect(() => {
    if (!state.playing) return;
    const timer = window.setInterval(() => dispatchAction({ type: 'STEP_NEXT' }), PLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [state.playing, dispatchAction]);

  const model = state.models[state.variant];
  const currentStep = state.trace ? state.trace.steps[state.stepIndex] ?? null : null;
  const snapshot = useMemo(() => (currentStep ? currentStep.snapshot : snapshotOf(model)), [currentStep, model]);
  const analysis = useMemo(() => analyzeHeap(snapshot), [snapshot]);
  const invariants = useMemo(() => checkHeap(model), [model]);
  const t = useT();
  const definition = useMemo<HeapVariantDefinition>(
    () => ({ id: state.variant, badge: HEAP_VARIANT_BADGES[state.variant], ...t.heap.variants.items[state.variant] }),
    [state.variant, t],
  );

  const run = useCallback(
    (op: HeapOp, text: string) => {
      if (op === 'insert') {
        const parsed = parseHeapKey(text);
        if (!parsed.ok) return dispatchAction({ type: 'REPORT', message: parsed.error });
        return dispatchAction({ type: 'RUN_OP', op, value: parsed.value });
      }
      if (op === 'build') {
        const parsed = parseValueList(text);
        if (!parsed.ok) return dispatchAction({ type: 'REPORT', message: parsed.error });
        return dispatchAction({ type: 'RUN_OP', op, values: parsed.values });
      }
      dispatchAction({ type: 'RUN_OP', op });
    },
    [dispatchAction],
  );

  const handlers = useMemo(
    () => ({
      setVariant: (variant: HeapVariant) => dispatchAction({ type: 'SET_VARIANT', variant }),
      loadSeed: (kind: HeapSeedKind) => dispatchAction({ type: 'LOAD_SEED', kind }),
      setParam: (key: keyof HeapParams, value: number) => dispatchAction({ type: 'SET_PARAM', key, value }),
      run,
      stepTo: (index: number) => dispatchAction({ type: 'STEP_TO', index }),
      stepNext: () => dispatchAction({ type: 'STEP_NEXT' }),
      stepPrev: () => dispatchAction({ type: 'STEP_PREV' }),
      setPlaying: (playing: boolean) => dispatchAction({ type: 'SET_PLAYING', playing }),
      undo: () => dispatchAction({ type: 'UNDO' }),
      clear: () => dispatchAction({ type: 'CLEAR' }),
      toggle: (key: HeapToggle) => dispatchAction({ type: 'TOGGLE', key }),
    }),
    [run, dispatchAction],
  );

  return {
    state,
    definition,
    snapshot,
    currentStep,
    analysis,
    invariants,
    canUndo: state.history[state.variant].length > 0,
    handlers,
  };
}
