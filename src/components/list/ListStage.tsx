import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { ListRenderer, type ListScene, type Pos } from '../../lib/listRenderer';
import { addressOf } from '../../lib/lists/representations';
import type { ListView, NodeId } from '../../lib/lists/types';
import { isCircular, isDoubly } from '../../lib/lists/types';
import type { Size } from '../../types';
import { Icon } from '../ui/Icon';
import { RepresentationsButton } from '../ops/OpRun';
import { heroCard } from '../../styles/ui';
import { useCanvasPalette, useT } from '../../prefs/PrefsProvider';
import type { Messages } from '../../i18n';

type BaseScene = Omit<ListScene, 'animate' | 'hoveredId' | 'draggingId' | 'pointer' | 'motion'>;

interface ListStageProps {
  scene: BaseScene;
  animate: boolean;
  label: string;
  /** Clic sin arrastre sobre un nodo: carga su valor y su posición en los campos. */
  onPickNode: (id: NodeId) => void;
  onOpenRepresentations: () => void;
}

const CHIP =
  'inline-flex items-center gap-[6px] max-w-full min-h-[28px] px-[12px] py-[5px] rounded-full font-mono text-[11px] leading-[1.35] bg-[var(--hero-chip-bg)] text-hero-secondary';
const LEGEND_ITEM = 'inline-flex items-center gap-[6px] whitespace-nowrap';
const BOX = 'inline-block w-[16px] h-[10px] rounded-[2px] bg-[image:var(--box-light)]';

/** Umbral en px para distinguir un clic de un arrastre. */
const DRAG_THRESHOLD = 4;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function nodeStatus(view: ListView, id: NodeId | null, ts: Messages['list']['stage']): string | null {
  const node = id !== null ? view.nodes[id] : undefined;
  if (!node) return null;
  const ref = (target: NodeId | null) => (target === null ? 'NULL' : String(view.nodes[target]?.value ?? '?'));
  const index = view.order.indexOf(node.id);
  const parts = [index >= 0 ? ts.pos(index) : ts.loose, ts.value(node.value), `next → ${ref(node.next)}`];
  if (isDoubly(view.variant)) parts.push(`prev → ${ref(node.prev)}`);
  parts.push(addressOf(node.id));
  return parts.join(' · ');
}

/** Lienzo de la lista: filas con tween, hover de punteros, arrastre elástico y pulso de recorrido. */
export function ListStage({ scene, animate, label, onPickNode, onOpenRepresentations }: ListStageProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<ListRenderer | null>(null);
  const sceneRef = useRef<ListScene | null>(null);
  const pressRef = useRef<{ id: NodeId; x: number; y: number; moved: boolean } | null>(null);
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  const palette = useCanvasPalette();
  const tl = useT().list;
  const ts = tl.stage;
  const [motion] = useState(
    () => typeof window === 'undefined' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [hoveredId, setHoveredId] = useState<NodeId | null>(null);
  const [draggingId, setDraggingId] = useState<NodeId | null>(null);
  const [pointer, setPointer] = useState<Pos | null>(null);

  const fullScene: ListScene = { ...scene, animate: animate && motion, hoveredId, draggingId, pointer, motion };

  useEffect(() => {
    sceneRef.current = fullScene;
  });

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const update = () => {
      const rect = wrap.getBoundingClientRect();
      const next = { width: Math.round(rect.width), height: Math.round(rect.height) };
      setSize((previous) => (previous.width === next.width && previous.height === next.height ? previous : next));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!canvasRef.current || rendererRef.current) return;
    rendererRef.current = new ListRenderer(canvasRef.current);
  }, []);

  useEffect(() => {
    rendererRef.current?.setPalette(palette);
  }, [palette]);

  useEffect(() => {
    rendererRef.current?.setTexts({ empty: ts.empty, emptyHint: ts.emptyHint, newPointer: ts.newPointer });
  }, [ts]);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer || size.width <= 0 || size.height <= 0) return;
    renderer.resize(size.width, size.height, window.devicePixelRatio || 1);
  }, [size]);

  /* Con movimiento: bucle continuo (pulso, gelatina y muelle de retorno). */
  useEffect(() => {
    if (!motion) return;
    const renderer = rendererRef.current;
    if (!renderer) return;
    let frame = 0;
    const loop = (now: number) => {
      const current = sceneRef.current;
      if (current) {
        renderer.setScene(current, now);
        renderer.tick(now);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [motion]);

  /* Sin movimiento: se dibuja solo cuando cambia la escena. */
  useEffect(() => {
    if (motion) return;
    const renderer = rendererRef.current;
    if (!renderer || size.width <= 0 || size.height <= 0) return;
    const now = performance.now();
    renderer.setScene(fullScene, now);
    renderer.tick(now);
    // fullScene se reconstruye en cada render; sus partes son las dependencias reales.
  }, [motion, size, scene, animate, hoveredId, draggingId, pointer, palette, ts]);

  /* El nodo bajo el cursor puede desaparecer tras una operación o un paso. */
  useEffect(() => {
    setHoveredId((current) => (current !== null && scene.view.nodes[current] ? current : null));
    setDraggingId((current) => (current !== null && scene.view.nodes[current] ? current : null));
  }, [scene.view]);

  const getPoint = (event: ReactPointerEvent<HTMLCanvasElement>): Pos => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const point = getPoint(event);
    const hit = renderer.hitTest(point.x, point.y);
    if (hit === null) return;
    event.preventDefault();
    pressRef.current = { id: hit, x: point.x, y: point.y, moved: false };
    setHoveredId(hit);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const point = getPoint(event);
    const press = pressRef.current;
    if (press) {
      if (!press.moved && Math.hypot(point.x - press.x, point.y - press.y) > DRAG_THRESHOLD) {
        press.moved = true;
        setDraggingId(press.id);
      }
      if (press.moved) {
        setPointer({
          x: clamp(point.x, 24, Math.max(24, size.width - 24)),
          y: clamp(point.y, 24, Math.max(24, size.height - 24)),
        });
      }
      return;
    }
    setHoveredId(renderer.hitTest(point.x, point.y));
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const press = pressRef.current;
    pressRef.current = null;
    if (press && !press.moved && event.type === 'pointerup') onPickNode(press.id);
    setDraggingId(null);
    setPointer(null);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handlePointerLeave = () => {
    if (pressRef.current === null) setHoveredId(null);
  };

  /* Estado del nodo bajo el cursor: se conserva el último texto durante el fundido de salida. */
  const status = nodeStatus(scene.view, hoveredId, ts);
  const [lastStatus, setLastStatus] = useState('');
  if (status !== null && status !== lastStatus) setLastStatus(status);

  const cursorClass = draggingId !== null ? 'cursor-grabbing' : hoveredId !== null ? 'cursor-grab' : 'cursor-default';
  const doubly = isDoubly(scene.view.variant);
  const circular = isCircular(scene.view.variant);

  return (
    <section
      className={`${heroCard} flex flex-col min-h-[420px] h-[min(60vh,560px)] min-[1281px]:min-h-[260px] min-[1281px]:h-auto min-[1281px]:flex-1 overflow-hidden`}
    >
      <div className="relative flex-1 min-h-0 overflow-hidden m-[8px] mb-0 rounded-[12px] bg-hero-ink" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={label}
          className={`absolute inset-0 block touch-none ${cursorClass}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerLeave}
        />
        <div className="absolute inset-x-[12px] top-[12px] z-2 flex flex-wrap justify-between gap-[6px] pointer-events-none">
          <span className={CHIP}>
            <span className="flex-none text-hero-accent">
              <Icon name="info" size={13} />
            </span>
            {ts.hint}
          </span>
        </div>
        {/* Chip de estado superpuesto: no ocupa espacio fuera del lienzo, así el hover no redimensiona nada. */}
        <p
          className={`${CHIP} absolute left-[12px] bottom-[12px] z-2 m-0 max-w-[calc(100%-24px)] pointer-events-none text-hero-text tabular-nums transition-[opacity,translate] duration-200 ease-out ${
            status !== null ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[6px]'
          }`}
          aria-live="polite"
          aria-hidden={status === null}
        >
          <span className="truncate">{status ?? lastStatus}</span>
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-[20px] py-[12px] font-mono text-[11px] text-hero-faint max-[620px]:px-[16px]">
        <div className="flex flex-wrap items-center gap-x-[16px] gap-y-2">
          <span className={LEGEND_ITEM}>
            <span className={BOX} />
            {doubly ? ts.legend.doubly : ts.legend.singly}
          </span>
          <span className={LEGEND_ITEM}>
            <span className="inline-block w-[16px] h-[10px] rounded-[2px] bg-hero-text outline outline-1 outline-offset-2 outline-hero-text" />
            {ts.legend.focus}
          </span>
          <span className={LEGEND_ITEM}>
            <span className="inline-block w-[16px] h-[2.4px] bg-hero-text" />
            {ts.legend.relinked}
          </span>
          <span className={LEGEND_ITEM}>
            <span className="inline-block w-[16px] h-[10px] rounded-[2px] border border-dashed border-hero-text" />
            {ts.legend.loose}
          </span>
          {!circular && (
            <span className={LEGEND_ITEM}>
              <span className="inline-block w-[6px] h-[6px] border border-hero-text" />
              NULL
            </span>
          )}
        </div>
        <RepresentationsButton label={tl.opBar.representations} onOpen={onOpenRepresentations} />
      </div>
    </section>
  );
}
