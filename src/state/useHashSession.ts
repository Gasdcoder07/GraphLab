import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { analyzeHash, type HashAnalysis } from '../lib/hash/analysis';
import { checkHash } from '../lib/hash/checks';
import { parseHashKey } from '../lib/hash/keys';
import { HASH_VARIANT_BADGES, type HashSeedKind, type HashVariantDefinition } from '../lib/hash/seeds';
import { toView } from '../lib/hash/trace';
import type { HashParams, HashStep, HashVariant, HashView, InvariantReport } from '../lib/hash/types';
import { useT } from '../prefs/PrefsProvider';
import type { HashLessonLab } from '../data/curriculum';
import {
  createInitialHashState,
  createLessonHashState,
  hashReducer,
  OP_NEEDS_KEY,
  type HashAction,
  type HashOp,
  type HashReprTab,
  type HashState,
  type HashToggle,
} from './hashReducer';

/** Intervalo de reproducción automática entre pasos (ms), igual que los otros laboratorios. */
const PLAY_INTERVAL_MS = 650;

export interface HashSession {
  state: HashState;
  definition: HashVariantDefinition;
  /** Vista del paso actual (o del modelo sin traza). */
  view: HashView;
  currentStep: HashStep | null;
  analysis: HashAnalysis;
  invariants: InvariantReport;
  canUndo: boolean;
  handlers: {
    setVariant: (variant: HashVariant) => void;
    loadSeed: (kind: HashSeedKind) => void;
    setParam: (key: keyof HashParams, value: number) => void;
    /** Valida la clave si la operación la usa y la ejecuta; los errores van a `notice`. */
    run: (op: HashOp, keyText: string) => void;
    stepTo: (index: number) => void;
    stepNext: () => void;
    stepPrev: () => void;
    setPlaying: (playing: boolean) => void;
    undo: () => void;
    clear: () => void;
    toggle: (key: HashToggle) => void;
    setReprTab: (tab: HashReprTab) => void;
  };
}

const initHashState = (lesson?: HashLessonLab) => (lesson ? createLessonHashState(lesson) : createInitialHashState());

/** Sesión del laboratorio de tablas hash: vive en App (lab libre) o en una lección, con su estado inicial. */
export function useHashSession(lesson?: HashLessonLab): HashSession {
  const [state, dispatch] = useReducer(hashReducer, lesson, initHashState);
  const dispatchAction = useCallback((action: HashAction) => dispatch(action), []);

  useEffect(() => {
    if (!state.playing) return;
    const timer = window.setInterval(() => dispatchAction({ type: 'STEP_NEXT' }), PLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [state.playing, dispatchAction]);

  const model = state.models[state.variant];
  const currentStep = state.trace ? state.trace.steps[state.stepIndex] ?? null : null;
  const view = useMemo(() => (currentStep ? currentStep.view : toView(model)), [currentStep, model]);
  const analysis = useMemo(() => analyzeHash(view), [view]);
  const invariants = useMemo(() => checkHash(model), [model]);
  const t = useT();
  const definition = useMemo<HashVariantDefinition>(
    () => ({ id: state.variant, badge: HASH_VARIANT_BADGES[state.variant], ...t.hash.variants.items[state.variant] }),
    [state.variant, t],
  );

  const run = useCallback(
    (op: HashOp, keyText: string) => {
      let key: number | undefined;
      if (OP_NEEDS_KEY[op]) {
        const parsed = parseHashKey(keyText);
        if (!parsed.ok) {
          dispatchAction({ type: 'REPORT', message: parsed.error });
          return;
        }
        key = parsed.value;
      }
      dispatchAction({ type: 'RUN_OP', op, key });
    },
    [dispatchAction],
  );

  const handlers = useMemo(
    () => ({
      setVariant: (variant: HashVariant) => dispatchAction({ type: 'SET_VARIANT', variant }),
      loadSeed: (kind: HashSeedKind) => dispatchAction({ type: 'LOAD_SEED', kind }),
      setParam: (key: keyof HashParams, value: number) => dispatchAction({ type: 'SET_PARAM', key, value }),
      run,
      stepTo: (index: number) => dispatchAction({ type: 'STEP_TO', index }),
      stepNext: () => dispatchAction({ type: 'STEP_NEXT' }),
      stepPrev: () => dispatchAction({ type: 'STEP_PREV' }),
      setPlaying: (playing: boolean) => dispatchAction({ type: 'SET_PLAYING', playing }),
      undo: () => dispatchAction({ type: 'UNDO' }),
      clear: () => dispatchAction({ type: 'CLEAR' }),
      toggle: (key: HashToggle) => dispatchAction({ type: 'TOGGLE', key }),
      setReprTab: (tab: HashReprTab) => dispatchAction({ type: 'SET_REPR_TAB', tab }),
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
