import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { GraphAnalysis } from '../lib/analysis';
import { GraphRenderer, type Scene } from '../lib/canvasRenderer';
import type { GraphMode, GraphState, Size } from '../types';
import { Icon } from './ui/Icon';
import { heroCard } from '../styles/ui';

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
}

const HINTS: Record<GraphMode, string> = {
  move: 'Arrastra los vértices. Pasa el cursor para inspeccionar su vecindad.',
  addNode: 'Haz clic en una zona vacía para crear un vértice.',
  addEdge: 'Clic en el origen y luego en el destino. Repite el vértice para crear un bucle.',
  delete: 'Haz clic sobre un vértice o una arista para eliminarlo.',
};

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
}: GraphStageProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<GraphRenderer | null>(null);
  const sceneRef = useRef<Scene | null>(null);
  const [motionEnabled] = useState(
    () =>
      typeof window === 'undefined' ||
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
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
  };

  useEffect(() => {
    sceneRef.current = scene;
  });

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
    if (!motionEnabled) return;
    const renderer = rendererRef.current;
    if (!renderer) return;
    let frame = 0;
    const loop = () => {
      const currentScene = sceneRef.current;
      if (currentScene) renderer.draw(currentScene);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [motionEnabled]);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer || size.width <= 0 || size.height <= 0) return;
    renderer.resize(
      size.width,
      size.height,
      window.devicePixelRatio || 1,
    );
  }, [size]);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer || size.width <= 0 || size.height <= 0) return;
    if (!motionEnabled) {
      renderer.draw(scene);
    }
  }, [
    size,
    state.nodes,
    state.edges,
    state.directed,
    state.showDegrees,
    state.mode,
    state.complement.active,
    state.activePreset,
    state.edgeSource,
    hoveredNodeId,
    hoveredEdgeId,
    pointer,
    analysis,
    motionEnabled,
  ]);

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

  let hoverStatus = 'Nodo: ninguno';
  if (hoveredNode && hoveredIndex !== undefined) {
    hoverStatus = state.directed
      ? `${hoveredNode.label} · in ${analysis.inDeg[hoveredIndex]} / out ${analysis.outDeg[hoveredIndex]}`
      : `${hoveredNode.label} · deg ${analysis.deg[hoveredIndex]}`;
  }

  const hint = state.complement.active
    ? 'Vista de complemento Ḡ. Vuelve a G para editar la estructura.'
    : HINTS[state.mode];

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
    ? 'vértice'
    : bipartitePreset
      ? 'V₁'
      : 'par / V₁';

  return (
    <section className={`${heroCard} flex flex-1 flex-col min-h-0 overflow-hidden`}>
      <div className="relative flex-1 min-h-[440px] overflow-hidden m-[8px] mb-0 rounded-[12px] bg-hero-ink max-[620px]:min-h-[380px]" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 block touch-none ${cursorClass}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          role="img"
          aria-label="Lienzo interactivo del grafo. Usa las herramientas para mover, añadir o eliminar vértices y aristas."
        />

        <div className="absolute inset-x-[12px] top-[12px] z-2 flex flex-wrap justify-between gap-[6px] pointer-events-none">
          <span className={`${CHIP} ${CHIP_NORMAL}`}>
            <span className="flex-none text-hero-accent">
              <Icon name="info" size={13} />
            </span>
            {hint}
          </span>
          {sourceLabel && (
            <span className={`${CHIP} ${CHIP_ACTIVE}`}>
              ORIGEN: {sourceLabel}
            </span>
          )}
          {state.complement.active && (
            <span className={`${CHIP} ${CHIP_ACTIVE}`}>
              MOSTRANDO Ḡ
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-[20px] py-[12px] font-mono text-[11px] text-hero-faint max-[620px]:px-[16px]">
        <div className="flex flex-wrap items-center gap-x-[16px] gap-y-2">
          <span className={LEGEND_ITEM}>
            <span className={`${SWATCH} bg-paper`} />
            {vertexLegend}
          </span>
          {!state.directed && !bipartitePreset && (
            <span className={LEGEND_ITEM}>
              <span className={`${SWATCH} bg-paper bg-[image:var(--dots-black-40)]`} />
              impar / Euler
            </span>
          )}
          {bipartitePreset && (
            <span className={LEGEND_ITEM}>
              <span className={`${SWATCH} border-dashed bg-hero-ink`} />
              V₂ / bipartido
            </span>
          )}
          <span className={LEGEND_ITEM}>
            <span className="inline-block w-[16px] h-0 border-t border-dashed border-hero-secondary" />
            complemento
          </span>
          {state.directed && (
            <span className={LEGEND_ITEM}>
              <Icon name="arrow" size={12} />
              digrafo
            </span>
          )}
        </div>
        <span className="tabular-nums text-hero-text whitespace-nowrap max-[620px]:w-full">{hoverStatus}</span>
      </div>
    </section>
  );
}
