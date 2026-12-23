import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { analyzeList, type ListAnalysis } from '../lib/lists/analysis';
import { checkList } from '../lib/lists/checks';
import { parseIndex, parseValue } from '../lib/lists/keys';
import { LIST_VARIANT_BADGES, type ListVariantDefinition, type SeedKind } from '../lib/lists/seeds';
import { useT } from '../prefs/PrefsProvider';
import { toView } from '../lib/lists/trace';
import type { InvariantReport, ListParams, ListStep, ListVariant, ListView } from '../lib/lists/types';
import type { ListLessonLab } from '../data/curriculum';
import {
  createInitialListState,
  createLessonListState,
  listReducer,
  OP_NEEDS,
  type ListAction,
  type ListOp,
  type ListReprTab,
  type ListState,
  type ListToggle,
} from './listReducer';

/** Intervalo de reproducción automática entre pasos (ms), igual que ÁRBOL/LAB. */
const PLAY_INTERVAL_MS = 650;

export interface ListSession {
  state: ListState;
  definition: ListVariantDefinition;
  /** Vista del paso actual (o del modelo sin traza). */
  view: ListView;
  currentStep: ListStep | null;
  analysis: ListAnalysis;
  invariants: InvariantReport;
  canUndo: boolean;
  handlers: {
    setVariant: (variant: ListVariant) => void;
    loadSeed: (kind: SeedKind) => void;
    setParam: (key: keyof ListParams, value: number) => void;
    /** Valida los campos que necesita la operación y la ejecuta; los errores van a `notice`. */
    run: (op: ListOp, valueText: string, indexText: string) => void;
    stepTo: (index: number) => void;
    stepNext: () => void;
    stepPrev: () => void;
    setPlaying: (playing: boolean) => void;
    undo: () => void;
    clear: () => void;
    toggle: (key: ListToggle) => void;
    setReprTab: (tab: ListReprTab) => void;
  };
}

const initListState = (lesson?: ListLessonLab) => (lesson ? createLessonListState(lesson) : createInitialListState());

/**
 * Sesión del laboratorio de listas. La del lab libre vive en App, igual que
 * `useTreeSession`; una lección crea la suya con el estado de `lesson`
 * (DESIGN.md XI.6), así que el lab libre no se toca al estudiar.
 */
export function useListSession(lesson?: ListLessonLab): ListSession {
  const [state, dispatch] = useReducer(listReducer, lesson, initListState);
  const dispatchAction = useCallback((action: ListAction) => dispatch(action), []);

  useEffect(() => {
    if (!state.playing) return;
    const timer = window.setInterval(() => dispatchAction({ type: 'STEP_NEXT' }), PLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [state.playing, dispatchAction]);

  const model = state.models[state.variant];
  const currentStep = state.trace ? state.trace.steps[state.stepIndex] ?? null : null;
  const view = useMemo(() => (currentStep ? currentStep.view : toView(model)), [currentStep, model]);
  const analysis = useMemo(() => analyzeList(view), [view]);
  const invariants = useMemo(() => checkList(model), [model]);
  const t = useT();
  const definition = useMemo<ListVariantDefinition>(
    () => ({ id: state.variant, badge: LIST_VARIANT_BADGES[state.variant], ...t.list.variants.items[state.variant] }),
    [state.variant, t],
  );

  const run = useCallback(
    (op: ListOp, valueText: string, indexText: string) => {
      const needs = OP_NEEDS[op];
      let value: number | undefined;
      let index: number | undefined;
      if (needs.index) {
        const parsed = parseIndex(indexText);
        if (!parsed.ok) {
          dispatchAction({ type: 'REPORT', message: parsed.error });
          return;
        }
        index = parsed.value;
      }
      if (needs.value) {
        const parsed = parseValue(valueText);
        if (!parsed.ok) {
          dispatchAction({ type: 'REPORT', message: parsed.error });
          return;
        }
        value = parsed.value;
      }
      dispatchAction({ type: 'RUN_OP', op, value, index });
    },
    [dispatchAction],
  );

  const handlers = useMemo(
    () => ({
      setVariant: (variant: ListVariant) => dispatchAction({ type: 'SET_VARIANT', variant }),
      loadSeed: (kind: SeedKind) => dispatchAction({ type: 'LOAD_SEED', kind }),
      setParam: (key: keyof ListParams, value: number) => dispatchAction({ type: 'SET_PARAM', key, value }),
      run,
      stepTo: (index: number) => dispatchAction({ type: 'STEP_TO', index }),
      stepNext: () => dispatchAction({ type: 'STEP_NEXT' }),
      stepPrev: () => dispatchAction({ type: 'STEP_PREV' }),
      setPlaying: (playing: boolean) => dispatchAction({ type: 'SET_PLAYING', playing }),
      undo: () => dispatchAction({ type: 'UNDO' }),
      clear: () => dispatchAction({ type: 'CLEAR' }),
      toggle: (key: ListToggle) => dispatchAction({ type: 'TOGGLE', key }),
      setReprTab: (tab: ListReprTab) => dispatchAction({ type: 'SET_REPR_TAB', tab }),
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
