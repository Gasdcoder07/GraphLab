import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { TREE_ALGORITHMS } from '../lib/trees/registry';
import { analyzeTree, type TreeAnalysis } from '../lib/trees/analysis';
import { parseKey } from '../lib/trees/keys';
import { VARIANT_BADGES, type VariantDefinition } from '../lib/trees/seeds';
import { useT } from '../prefs/PrefsProvider';
import type { SeedKind } from '../lib/trees/seeds';
import type { InvariantReport, TraceStep, TreeParams, TreeVariant, TreeView } from '../lib/trees/types';
import type { TreeLessonLab } from '../data/curriculum';
import { createInitialTreeState, createLessonTreeState, treeReducer, type TreeAction, type TreeOp, type TreeState } from './treeReducer';

/** Intervalo de reproducción automática entre pasos (ms). */
const PLAY_INTERVAL_MS = 650;

export interface TreeSession {
  state: TreeState;
  definition: VariantDefinition;
  /** Vista del paso actual (o del modelo sin traza). */
  view: TreeView;
  currentStep: TraceStep | null;
  analysis: TreeAnalysis;
  invariants: InvariantReport;
  canUndo: boolean;
  handlers: {
    setVariant: (variant: TreeVariant) => void;
    loadSeed: (kind: SeedKind) => void;
    setParam: (key: keyof TreeParams, value: number) => void;
    /** Valida el texto y ejecuta la operación; los errores van a `notice`. */
    run: (op: TreeOp, text: string) => void;
    stepTo: (index: number) => void;
    stepNext: () => void;
    stepPrev: () => void;
    setPlaying: (playing: boolean) => void;
    undo: () => void;
    clear: () => void;
    toggle: (key: 'showKeys' | 'showHeight' | 'showNulls' | 'animate') => void;
    setReprTab: (tab: TreeState['representationTab']) => void;
  };
}

const initTreeState = (lesson?: TreeLessonLab) => (lesson ? createLessonTreeState(lesson) : createInitialTreeState());

/** Sesión del laboratorio de árboles: vive en App (lab libre) o en una lección, con su estado inicial. */
export function useTreeSession(lesson?: TreeLessonLab): TreeSession {
  const [state, dispatch] = useReducer(treeReducer, lesson, initTreeState);
  const dispatchAction = useCallback((action: TreeAction) => dispatch(action), []);

  useEffect(() => {
    if (!state.playing) return;
    const timer = window.setInterval(() => dispatchAction({ type: 'STEP_NEXT' }), PLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [state.playing, dispatchAction]);

  const algorithm = TREE_ALGORITHMS[state.variant];
  const model = state.models[state.variant];
  const currentStep = state.trace ? state.trace.steps[state.stepIndex] ?? null : null;

  const view = useMemo(
    () => (currentStep ? currentStep.view : algorithm.toView(model)),
    [currentStep, algorithm, model],
  );
  const analysis = useMemo(() => analyzeTree(view, state.variant), [view, state.variant]);
  const invariants = useMemo(() => algorithm.check(model), [algorithm, model]);
  const t = useT();
  const definition = useMemo<VariantDefinition>(
    () => ({ id: state.variant, badge: VARIANT_BADGES[state.variant], ...t.tree.variants.items[state.variant] }),
    [state.variant, t],
  );

  const run = useCallback(
    (op: TreeOp, text: string) => {
      const parsed = parseKey(state.variant, text);
      if (!parsed.ok) {
        dispatchAction({ type: 'REPORT', message: parsed.error });
        return;
      }
      dispatchAction({ type: 'RUN_OP', op, key: parsed.key });
    },
    [state.variant, dispatchAction],
  );

  const handlers = useMemo(
    () => ({
      setVariant: (variant: TreeVariant) => dispatchAction({ type: 'SET_VARIANT', variant }),
      loadSeed: (kind: SeedKind) => dispatchAction({ type: 'LOAD_SEED', kind }),
      setParam: (key: keyof TreeParams, value: number) =>
        dispatchAction({ type: 'SET_PARAM', key, value }),
      run,
      stepTo: (index: number) => dispatchAction({ type: 'STEP_TO', index }),
      stepNext: () => dispatchAction({ type: 'STEP_NEXT' }),
      stepPrev: () => dispatchAction({ type: 'STEP_PREV' }),
      setPlaying: (playing: boolean) => dispatchAction({ type: 'SET_PLAYING', playing }),
      undo: () => dispatchAction({ type: 'UNDO' }),
      clear: () => dispatchAction({ type: 'CLEAR' }),
      toggle: (key: 'showKeys' | 'showHeight' | 'showNulls' | 'animate') => dispatchAction({ type: 'TOGGLE', key }),
      setReprTab: (tab: TreeState['representationTab']) => dispatchAction({ type: 'SET_REPR_TAB', tab }),
    }),
    [run, dispatchAction],
  );

  return {
    state,
    definition,
    view,
    currentStep,
    analysis,
    invariants,
    canUndo: state.history[state.variant].length > 0,
    handlers,
  };
}
