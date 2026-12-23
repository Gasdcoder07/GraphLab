import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { GraphAnalysis } from '../lib/analysis';
import { GraphRenderer, type Scene } from '../lib/canvasRenderer';
import type { SearchStep } from '../lib/graphSearch';
import type { GraphState, Size } from '../types';
import { Icon } from './ui/Icon';
import { heroCard, labCanvasBox } from '../styles/ui';
import { canvasDpr } from '../lib/frameLoop';
import { useFrameLoop } from './useFrameLoop';
import { useCanvasPalette, useT } from '../prefs/PrefsProvider';

const CHIP =
  'inline-flex items-center gap-[6px] max-w-full min-h-[28px] px-[12px] py-[5px] rounded-full font-mono text-[11px] leading-[1.35]';

const CHIP_NORMAL = 'bg-[var(--hero-chip-bg)] text-hero-secondary';

/* Estado activo sobre el lienzo = inversión. */
const CHIP_ACTIVE = 'bg-hero-text text-hero-ink font-semibold tracking-[0.06em]';

const LEGEND_ITEM = 'inline-flex items-center gap-[6px] whitespace-nowrap';

/* Las muestras reproducen la codificación monocroma del canvas (§8). */
const SWATCH = 'inline-block w-[10px] h-[10px] rounded-full border border-hero-text';

interface GraphStageProps {
  state: GraphState;
  analysis: GraphAnalysis;
  onSize: (size: Size) => void;
  onAddNode: (x: number, y: number) => void;
  onMoveNode: (id: number, x: number, y: number) => void;
  onAddEdge: (u: number, v: number) => void;
  onDeleteNode: (id: number) => void;
  onDeleteEdge: (id: number) => void;
  onSetEdgeSource: (id: number | null) => void;
  /** Paso del recorrido mostrado, si hay una traza (DESIGN.md VI.11). */
  searchStep: SearchStep | null;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function GraphStage({
  state,
  analysis,
  onSize,
  onAddNode,
  onMoveNode,
  onAddEdge,
  onDeleteNode,
  onDeleteEdge,
  onSetEdgeSource,
  searchStep,
}: GraphStageProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<GraphRenderer | null>(null);
  const [motionEnabled] = useState(
    () =>
      typeof window === 'undefined' ||
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  const palette = useCanvasPalette();
  const t = useT();
  const ts = t.graph.stage;
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<number | null>(null);
  const [hoveredEdgeId, setHoveredEdgeId] = useState<number | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(
    null,
  );

  const scene: Scene = {
    nodes: state.nodes,
    edges: state.edges,
    directed: state.directed,
    showDegrees: state.showDegrees,
    mode: state.mode,
    complementActive: state.complement.active,
    showBipartition: state.activePreset === 'bipartite',
    hoveredNodeId,
    hoveredEdgeId,
    edgeSource: state.edgeSource,
    pointer,
    analysis,
    draggingId,
    motion: motionEnabled,
    search: state.search && searchStep ? { kind: state.search.trace.kind, step: searchStep } : null,
  };

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const update = () => {
      const rect = wrap.getBoundingClientRect();
      const next = {
        width: Math.max(1, Math.round(rect.width)),
        height: Math.max(1, Math.round(rect.height)),
      };
      setSize((previous) =>
        previous.width === next.width && previous.height === next.height
          ? previous
          : next,
      );
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (size.width > 0 && size.height > 0) onSize(size);
  }, [size, onSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    rendererRef.current = new GraphRenderer(canvas);
    return () => {
      rendererRef.current = null;
    };
  }, []);

  useEffect(() => {
    rendererRef.current?.setPalette(palette);
  }, [palette]);

  useEffect(() => {
    rendererRef.current?.setEmptyText(ts.empty, ts.emptyHint);
  }, [ts]);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer || size.width <= 0 || size.height <= 0) return;
    renderer.resize(
      size.width,
      size.height,
      canvasDpr(),
    );
  }, [size]);

  /* Un cuadro por render y los que pida el movimiento en curso (DESIGN.md VI.13). */
  useFrameLoop(wrapRef, () => rendererRef.current?.draw(scene) ?? false);

  useEffect(() => {
    setHoveredNodeId(null);
    setHoveredEdgeId(null);
    setPointer(null);
  }, [state.activePreset, state.mode, state.complement.active]);

  useEffect(() => {
    setHoveredNodeId((current) =>
      current !== null &&
      state.nodes.some((node) => node.id === current)
        ? current
        : null,
    );
    setHoveredEdgeId((current) =>
      current !== null &&
      state.edges.some((edge) => edge.id === current)
        ? current
        : null,
    );
  }, [state.nodes, state.edges]);

  const getPoint = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  };

  const handlePointerDown = (
    event: ReactPointerEvent<HTMLCanvasElement>,
  ) => {
    event.preventDefault();
    const point = getPoint(event);
    setPointer(point);
    const renderer = rendererRef.current;
    if (!renderer) return;

    const node = renderer.hitTestNode(point.x, point.y);

    if (state.mode === 'move') {
      if (node) {
        setDraggingId(node.id);
        setHoveredNodeId(node.id);
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      return;
    }

    if (state.complement.active) return;

    if (state.mode === 'addNode') {
      if (!node) onAddNode(point.x, point.y);
      return;
    }

    if (state.mode === 'addEdge') {
      if (!node) {
        onSetEdgeSource(null);
        return;
      }
      if (state.edgeSource === null) {
        onSetEdgeSource(node.id);
      } else {
        onAddEdge(state.edgeSource, node.id);
        setPointer(null);
      }
      return;
    }

    if (state.mode === 'delete') {
      if (node) {
        onDeleteNode(node.id);
        setHoveredNodeId(null);
        return;
      }
      const edge = renderer.hitTestEdge(point.x, point.y);
      if (edge) {
        onDeleteEdge(edge.id);
        setHoveredEdgeId(null);
      }
    }
  };

  const handlePointerMove = (
    event: ReactPointerEvent<HTMLCanvasElement>,
  ) => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const point = getPoint(event);

    if (draggingId !== null) {
      const clamped = {
        x: clamp(point.x, 30, Math.max(30, size.width - 30)),
        y: clamp(point.y, 34, Math.max(34, size.height - 48)),
      };
      setPointer(clamped);
      setHoveredNodeId(draggingId);
      onMoveNode(draggingId, clamped.x, clamped.y);
      return;
    }

    if (state.edgeSource !== null) setPointer(point);

    const node = renderer.hitTestNode(point.x, point.y);
    setHoveredNodeId(node ? node.id : null);

    if (state.mode === 'delete' && !node) {
      const edge = renderer.hitTestEdge(point.x, point.y);
      setHoveredEdgeId(edge ? edge.id : null);
    } else {
      setHoveredEdgeId(null);
    }
  };

  const handlePointerUp = (
    event: ReactPointerEvent<HTMLCanvasElement>,
  ) => {
    setDraggingId(null);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handlePointerLeave = () => {
    if (draggingId === null) {
      setHoveredNodeId(null);
      setHoveredEdgeId(null);
      setPointer(null);
    }
  };

  const hoveredNode =
    hoveredNodeId !== null
      ? (state.nodes.find((node) => node.id === hoveredNodeId) ?? null)
      : null;
  const hoveredIndex =
    hoveredNode !== null
      ? analysis.idToIndex.get(hoveredNode.id)
      : undefined;

  let hoverStatus = ts.noNode;
  if (hoveredNode && hoveredIndex !== undefined) {
    hoverStatus = state.directed
      ? `${hoveredNode.label} · in ${analysis.inDeg[hoveredIndex]} / out ${analysis.outDeg[hoveredIndex]}`
      : `${hoveredNode.label} · deg ${analysis.deg[hoveredIndex]}`;
  }

  const searching = state.search !== null && searchStep !== null;
  const hint = state.complement.active
    ? ts.complementHint
    : searching
      ? ts.searchHint
      : ts.hints[state.mode];

  const sourceLabel =
    state.edgeSource !== null
      ? state.nodes.find((node) => node.id === state.edgeSource)?.label
      : null;

  const cursorClass =
    draggingId !== null
      ? 'cursor-grabbing'
      : state.mode === 'move'
        ? 'cursor-grab'
        : state.mode === 'delete'
          ? 'cursor-not-allowed'
          : 'cursor-crosshair';

  const bipartitePreset = state.activePreset === 'bipartite';
  const vertexLegend = state.directed
    ? ts.legend.vertex
    : bipartitePreset
      ? 'V₁'
      : ts.legend.evenV1;

  return (
    <section className={`${heroCard} flex flex-1 flex-col min-h-0 overflow-hidden`}>
      <div className={`relative flex-1 min-h-[440px] overflow-hidden m-[8px] mb-0 rounded-[12px] bg-hero-ink ${labCanvasBox}`} ref={wrapRef}>
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 block touch-none ${cursorClass}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          role="img"
          aria-label={ts.canvas}
        />

        <div className="absolute inset-x-[12px] top-[12px] z-2 flex flex-wrap justify-between gap-[6px] pointer-events-none">
          <span className={`${CHIP} ${CHIP_NORMAL}`}>
            <span className="flex-none text-hero-muted">
              <Icon name="info" size={13} />
            </span>
            {hint}
          </span>
          {sourceLabel && (
            <span className={`${CHIP} ${CHIP_ACTIVE}`}>
              {ts.source(sourceLabel)}
            </span>
          )}
          {state.complement.active && (
            <span className={`${CHIP} ${CHIP_ACTIVE}`}>
              {ts.showingComplement}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-[20px] py-[12px] font-mono text-[11px] text-hero-faint max-[620px]:px-[16px]">
        {searching ? (
          <div className="flex flex-wrap items-center gap-x-[16px] gap-y-2">
            <span className={LEGEND_ITEM}>
              <span className={`${SWATCH} bg-paper opacity-35`} />
              {ts.legend.unseen}
            </span>
            <span className={LEGEND_ITEM}>
              <span className={`${SWATCH} border-dashed bg-hero-ink`} />
              {state.search?.trace.kind === 'dfs' ? ts.legend.stack : ts.legend.queue}
            </span>
            <span className={LEGEND_ITEM}>
              <span className={`${SWATCH} bg-hero-ink`} />
              {state.search?.trace.kind === 'dfs' ? ts.legend.finished : ts.legend.expanded}
            </span>
            <span className={LEGEND_ITEM}>
              <span className="inline-block w-[16px] h-0 border-t-2 border-hero-text" />
              {ts.legend.treeEdge}
            </span>
            <span className={LEGEND_ITEM}>
              <span className="font-mono text-hero-text">{state.search?.trace.kind === 'dfs' ? 'd/f' : 'd='}</span>
              {state.search?.trace.kind === 'dfs' ? ts.legend.times : ts.legend.distance}
            </span>
          </div>
        ) : (
        <div className="flex flex-wrap items-center gap-x-[16px] gap-y-2">
          <span className={LEGEND_ITEM}>
            <span className={`${SWATCH} bg-paper`} />
            {vertexLegend}
          </span>
          {!state.directed && !bipartitePreset && (
            <span className={LEGEND_ITEM}>
              <span className={`${SWATCH} bg-paper bg-[image:var(--dots-black-40)]`} />
              {ts.legend.oddEuler}
            </span>
          )}
          {bipartitePreset && (
            <span className={LEGEND_ITEM}>
              <span className={`${SWATCH} border-dashed bg-hero-ink`} />
              {ts.legend.v2}
            </span>
          )}
          <span className={LEGEND_ITEM}>
            <span className="inline-block w-[16px] h-0 border-t border-dashed border-hero-secondary" />
            {ts.legend.complement}
          </span>
          {state.directed && (
            <span className={LEGEND_ITEM}>
              <Icon name="arrow" size={12} />
              {ts.legend.digraph}
            </span>
          )}
        </div>
        )}
        <span className="tabular-nums text-hero-text whitespace-nowrap max-[620px]:w-full">{hoverStatus}</span>
      </div>
    </section>
  );
}
