import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import type { GraphLessonLab } from '../data/curriculum';
import type { PresetDefinition } from '../data/presets';
import { useT } from '../prefs/PrefsProvider';
import { analyzeGraph, vertexKey } from '../lib/analysis';
import type { SearchKind } from '../lib/graphSearch';
import { graphReducer, initialGraphState } from './graphReducer';
import type {
  GraphMode,
  MatrixTab,
  PresetId,
  PresetParams,
  Size,
} from '../types';

const PLAY_INTERVAL_MS = 700;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Sesión de GRAFO/LAB. La del lab libre vive en App; una lección pasa su
 * estado, que se aplica (`LOAD_LESSON`) en cuanto el lienzo informa su tamaño,
 * en lugar del preset inicial.
 */
export function useGraphSession(lesson?: GraphLessonLab) {
  const [state, dispatch] = useReducer(graphReducer, initialGraphState);
  const [canvasSize, setCanvasSize] = useState<Size | null>(null);
  const initializedRef = useRef(false);
  const previousSizeRef = useRef<Size | null>(null);

  const handleSize = useCallback((size: Size) => {
    setCanvasSize(size);
  }, []);

  useEffect(() => {
    if (!canvasSize) return;
    const previous = previousSizeRef.current;

    if (!initializedRef.current) {
      initializedRef.current = true;
      previousSizeRef.current = canvasSize;
      dispatch(
        lesson
          ? { type: 'LOAD_LESSON', lesson, size: canvasSize }
          : { type: 'LOAD_PRESET', presetId: 'simple', size: canvasSize },
      );
      return;
    }

    if (
      previous &&
      (previous.width !== canvasSize.width ||
        previous.height !== canvasSize.height)
    ) {
      dispatch({
        type: 'RESIZE_GRAPH',
        from: previous,
        to: canvasSize,
      });
    }
    previousSizeRef.current = canvasSize;
  }, [canvasSize]);

  const playing = state.search?.playing ?? false;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => dispatch({ type: 'SEARCH_STEP_NEXT' }), PLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [playing]);

  const searchStep = state.search ? (state.search.trace.steps[state.search.index] ?? null) : null;

  /* `state.nodes` cambia en cada cuadro del arrastre; el análisis solo depende de qué vértices hay. */
  const vertices = vertexKey(state.nodes);
  const analysis = useMemo(
    () => analyzeGraph(state.nodes, state.edges, state.directed),
    [vertices, state.edges, state.directed],
  );

  const t = useT();
  const preset = useMemo<PresetDefinition>(
    () => ({ id: state.activePreset, ...t.graph.presets.items[state.activePreset] }),
    [state.activePreset, t],
  );

  const handlePreset = useCallback(
    (presetId: PresetId) => {
      if (!canvasSize) return;
      dispatch({ type: 'LOAD_PRESET', presetId, size: canvasSize });
    },
    [canvasSize],
  );

  const handleParam = useCallback(
    (key: keyof PresetParams, value: number) => {
      if (!canvasSize) return;
      dispatch({ type: 'SET_PARAM', key, value, size: canvasSize });
    },
    [canvasSize],
  );

  const handleAddNode = useCallback((x: number, y: number) => {
    dispatch({ type: 'ADD_NODE', x, y });
  }, []);

  const handleMoveNode = useCallback(
    (id: number, x: number, y: number) => {
      dispatch({ type: 'MOVE_NODE', id, x, y });
    },
    [],
  );

  const handleAddEdge = useCallback((u: number, v: number) => {
    dispatch({ type: 'ADD_EDGE', u, v });
  }, []);

  const handleDeleteNode = useCallback((id: number) => {
    dispatch({ type: 'DELETE_NODE', id });
  }, []);

  const handleDeleteEdge = useCallback((id: number) => {
    dispatch({ type: 'DELETE_EDGE', id });
  }, []);

  const handleSetEdgeSource = useCallback((id: number | null) => {
    dispatch({ type: 'SET_EDGE_SOURCE', id });
  }, []);

  const handleMode = useCallback((mode: GraphMode) => {
    dispatch({ type: 'SET_MODE', mode });
  }, []);

  const handleClear = useCallback(() => {
    dispatch({ type: 'CLEAR' });
  }, []);

  const handleToggleDirected = useCallback(() => {
    dispatch({ type: 'TOGGLE_DIRECTED' });
  }, []);

  const handleToggleDegrees = useCallback(() => {
    dispatch({ type: 'TOGGLE_DEGREES' });
  }, []);

  const handleToggleComplement = useCallback(() => {
    dispatch({ type: 'TOGGLE_COMPLEMENT' });
  }, []);

  const handleMatrixTab = useCallback((tab: MatrixTab) => {
    dispatch({ type: 'SET_MATRIX_TAB', tab });
  }, []);

  const handleSetAdjacency = useCallback(
    (u: number, v: number, count: number) => {
      dispatch({ type: 'SET_ADJACENCY', u, v, count });
    },
    [],
  );

  const handleSetEdgeEndpoints = useCallback(
    (id: number, u: number, v: number) => {
      dispatch({ type: 'SET_EDGE_ENDPOINTS', id, u, v });
    },
    [],
  );

  /* Vértice creado desde la matriz: espiral de ángulo áureo alrededor del
     centro del lienzo, para que los nuevos no se apilen en el mismo punto. */
  const handleAddNodeAuto = useCallback(() => {
    const size = canvasSize ?? { width: 640, height: 480 };
    const k = state.nodes.length;
    const angle = k * 2.399963;
    const radius = Math.min(size.width, size.height) * 0.12 * Math.sqrt(k % 12 + 1) * 0.6;
    const x = Math.min(Math.max(size.width / 2 + Math.cos(angle) * radius, 30), Math.max(30, size.width - 30));
    const y = Math.min(Math.max(size.height / 2 + Math.sin(angle) * radius, 34), Math.max(34, size.height - 48));
    dispatch({ type: 'ADD_NODE', x, y });
  }, [canvasSize, state.nodes.length]);

  /* Recorridos BFS/DFS (DESIGN.md VI.11). Con reduced-motion la traza no se reproduce sola. */
  const searchHandlers = useMemo(
    () => ({
      setKind: (kind: SearchKind) => dispatch({ type: 'SET_SEARCH_KIND', kind }),
      run: (kind: SearchKind, start: number) =>
        dispatch({ type: 'RUN_SEARCH', kind, start, animate: !prefersReducedMotion() }),
      stepTo: (index: number) => dispatch({ type: 'SEARCH_STEP_TO', index }),
      stepNext: () => dispatch({ type: 'SEARCH_STEP_NEXT' }),
      stepPrev: () => dispatch({ type: 'SEARCH_STEP_PREV' }),
      setPlaying: (value: boolean) => dispatch({ type: 'SEARCH_PLAYING', playing: value }),
      clear: () => dispatch({ type: 'CLEAR_SEARCH' }),
    }),
    [],
  );

  return {
    state,
    analysis,
    preset,
    canvasSize,
    searchStep,
    searchHandlers,
    handleSize,
    handlePreset,
    handleParam,
    handleAddNode,
    handleMoveNode,
    handleAddEdge,
    handleDeleteNode,
    handleDeleteEdge,
    handleSetEdgeSource,
    handleMode,
    handleClear,
    handleToggleDirected,
    handleToggleDegrees,
    handleToggleComplement,
    handleMatrixTab,
    handleSetAdjacency,
    handleSetEdgeEndpoints,
    handleAddNodeAuto,
  };
}

export type GraphSession = ReturnType<typeof useGraphSession>;
