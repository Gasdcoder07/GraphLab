import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { TreeRenderer, type Pos, type TreeRenderVariant, type TreeScene } from '../../lib/treeRenderer';
import { prefixOf } from '../../lib/trees/pick';
import type { NodeId, TreeView } from '../../lib/trees/types';
import type { Size } from '../../types';
import { Icon } from '../ui/Icon';
import { RepresentationsButton } from '../ops/OpRun';
import { heroCard, labCanvasBox } from '../../styles/ui';
import { canvasDpr } from '../../lib/frameLoop';
import { useFrameLoop } from '../useFrameLoop';
import { useCanvasPalette, useT } from '../../prefs/PrefsProvider';
import type { Messages } from '../../i18n';

type BaseScene = Omit<TreeScene, 'animate' | 'hoveredId' | 'draggingId' | 'pointer' | 'motion'>;

interface TreeStageProps {
  scene: BaseScene;
  animate: boolean;
  label: string;
  /** Clic sin arrastre sobre un nodo (`keyIndex` = celda en el B-tree). */
  onPickNode: (id: NodeId, keyIndex: number) => void;
  /** Sin él no se muestra el botón `Representaciones` (HEAP/LAB enseña el arreglo en el propio lienzo). */
  onOpenRepresentations?: () => void;
  /** Pista del chip superior; por defecto la de ÁRBOL/LAB. */
  hint?: string;
  /** Nodo resaltado desde fuera del lienzo (p. ej. la celda del arreglo bajo el cursor). */
  externalHoverId?: NodeId | null;
  /** Avisa del nodo bajo el cursor del lienzo. */
  onHoverChange?: (id: NodeId | null) => void;
  /** Contenido bajo el lienzo, antes de la leyenda (la tira del arreglo en HEAP/LAB). */
  children?: ReactNode;
  /** Entradas extra de la leyenda. */
  legendExtra?: ReactNode;
}

const CHIP =
  'inline-flex items-center gap-[6px] max-w-full min-h-[28px] px-[12px] py-[5px] rounded-full font-mono text-[11px] leading-[1.35]';
const CHIP_NORMAL = 'bg-[var(--hero-chip-bg)] text-hero-secondary';
const LEGEND_ITEM = 'inline-flex items-center gap-[6px] whitespace-nowrap';

/* Las muestras reproducen la codificación del canvas (VII.2). */
const SWATCH = 'inline-block w-[10px] h-[10px] rounded-full';
const SPHERE = 'bg-[image:var(--sphere-light)]';
const SPHERE_DARK = 'bg-[image:var(--sphere-dark)] border border-hero-text';

/** Umbral en px para distinguir un clic de un arrastre. */
const DRAG_THRESHOLD = 4;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function nodeStatus(view: TreeView, variant: TreeRenderVariant, id: NodeId | null, ts: Messages['tree']['stage']): string {
  const node = id !== null ? view.nodes[id] : undefined;
  if (!node) return ts.noNode;
  if (variant === 'trie') {
    const prefix = prefixOf(view, node.id);
    return `${prefix === '' ? 'ε' : prefix} · ${node.mark === 'terminal' ? ts.word : ts.prefix}`;
  }
  if (variant === 'btree') return `[${node.keys.join(' ')}] · ${ts.keysCount(node.keys.length)}`;
  const parts: string[] = [];
  if (variant === 'heap' && node.badge) parts.push(node.badge);
  parts.push(node.keys[0] ?? '');
  if (node.height !== undefined) parts.push(`h${node.height}`);
  if (variant === 'avl' && node.badge) parts.push(node.badge);
  if (variant === 'rb' && node.mark) parts.push(node.mark === 'red' ? ts.red : ts.black);
  return parts.join(' · ');
}

/** Lienzo del árbol: layout automático con tween, hover del subárbol, arrastre elástico y pulso de recorrido. */
export function TreeStage({
  scene,
  animate,
  label,
  onPickNode,
  onOpenRepresentations,
  hint: hintOverride,
  externalHoverId = null,
  onHoverChange,
  children,
  legendExtra,
}: TreeStageProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<TreeRenderer | null>(null);
  const pressRef = useRef<{ id: NodeId; keyIndex: number; x: number; y: number; moved: boolean } | null>(null);
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  const palette = useCanvasPalette();
  const tt = useT().tree;
  const ts = tt.stage;
  const [motion] = useState(
    () => typeof window === 'undefined' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [hoveredId, setHoveredId] = useState<NodeId | null>(null);
  const [draggingId, setDraggingId] = useState<NodeId | null>(null);
  const [pointer, setPointer] = useState<Pos | null>(null);

  const fullScene: TreeScene = {
    ...scene,
    animate: animate && motion,
    hoveredId: hoveredId ?? (externalHoverId !== null && scene.view.nodes[externalHoverId] ? externalHoverId : null),
    draggingId,
    pointer,
    motion,
  };

  useEffect(() => {
    onHoverChange?.(hoveredId);
  }, [hoveredId, onHoverChange]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const update = () => {
      const rect = wrap.getBoundingClientRect();
      const next = { width: Math.round(rect.width), height: Math.round(rect.height) };
      setSize((previous) =>
        previous.width === next.width && previous.height === next.height ? previous : next,
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!canvasRef.current || rendererRef.current) return;
    rendererRef.current = new TreeRenderer(canvasRef.current);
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
    renderer.resize(size.width, size.height, canvasDpr());
  }, [size]);

  /* Un cuadro por render y los que pida el movimiento en curso (DESIGN.md VI.13). */
  useFrameLoop(wrapRef, (now) => {
    const renderer = rendererRef.current;
    if (!renderer) return false;
    renderer.setScene(fullScene, now);
    return renderer.tick(now);
  });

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
    if (!hit) return;
    event.preventDefault();
    pressRef.current = { ...hit, x: point.x, y: point.y, moved: false };
    setHoveredId(hit.id);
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

    const hit = renderer.hitTest(point.x, point.y);
    setHoveredId(hit ? hit.id : null);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const press = pressRef.current;
    pressRef.current = null;
    if (press && !press.moved && event.type === 'pointerup') onPickNode(press.id, press.keyIndex);
    setDraggingId(null);
    setPointer(null);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handlePointerLeave = () => {
    if (pressRef.current === null) setHoveredId(null);
  };

  const cursorClass = draggingId !== null ? 'cursor-grabbing' : hoveredId !== null ? 'cursor-grab' : 'cursor-default';

  const { variant } = scene;
  const isTrie = variant === 'trie';
  const isBinary = variant === 'bst' || variant === 'avl' || variant === 'rb' || variant === 'heap';
  const hint = hintOverride ?? (isTrie ? ts.hintTrie : ts.hintKey);

  return (
    <section
      className={`${heroCard} flex flex-col min-h-[420px] h-[min(60vh,560px)] max-[980px]:min-h-0 max-[980px]:h-auto min-[1281px]:min-h-[260px] min-[1281px]:h-auto min-[1281px]:flex-1 overflow-hidden`}
    >
      <div className={`relative flex-1 min-h-0 overflow-hidden m-[8px] mb-0 rounded-[12px] bg-hero-ink ${labCanvasBox}`} ref={wrapRef}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={label}
          className={`absolute inset-0 block touch-pan-y ${cursorClass}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerLeave}
        />

        <div className="absolute inset-x-[12px] top-[12px] z-2 flex flex-wrap justify-between gap-[6px] pointer-events-none">
          <span className={`${CHIP} ${CHIP_NORMAL}`}>
            <span className="flex-none text-hero-muted">
              <Icon name="info" size={13} />
            </span>
            {hint}
          </span>
        </div>
      </div>

      {children}

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-[20px] py-[12px] font-mono text-[11px] text-hero-faint max-[620px]:px-[16px]">
        <div className="flex flex-wrap items-center gap-x-[16px] gap-y-2">
          <span className={LEGEND_ITEM}>
            {variant === 'btree' ? (
              <span className={`inline-block w-[16px] h-[10px] rounded-[2px] bg-[image:var(--box-light)]`} />
            ) : (
              <span className={`${SWATCH} ${SPHERE}`} />
            )}
            {variant === 'btree' ? ts.legend.multiKey : ts.legend.node}
          </span>
          <span className={LEGEND_ITEM}>
            <span className={`${SWATCH} bg-hero-text outline outline-1 outline-offset-2 outline-hero-text`} />
            {ts.legend.focus}
          </span>
          {variant === 'rb' && (
            <>
              <span className={LEGEND_ITEM}>
                <span className={`${SWATCH} bg-paper bg-[image:var(--dots-black-40)]`} />
                {ts.legend.red}
              </span>
              <span className={LEGEND_ITEM}>
                <span className={`${SWATCH} ${SPHERE_DARK}`} />
                {ts.legend.black}
              </span>
            </>
          )}
          {isTrie && (
            <span className={LEGEND_ITEM}>
              <span className={`${SWATCH} ${SPHERE} outline outline-1 outline-offset-1 outline-hero-text`} />
              {ts.legend.terminal}
            </span>
          )}
          {isBinary && scene.showNulls && (
            <span className={LEGEND_ITEM}>
              <span className="inline-block w-[6px] h-[6px] border border-hero-text" />
              {variant === 'rb' ? ts.legend.nil : ts.legend.null}
            </span>
          )}
          {legendExtra}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 max-[620px]:w-full max-[620px]:justify-between">
          <span className="tabular-nums text-hero-text whitespace-nowrap">
            {nodeStatus(scene.view, variant, fullScene.hoveredId, ts)}
          </span>
          {onOpenRepresentations && (
            <RepresentationsButton label={tt.opBar.representations} onOpen={onOpenRepresentations} />
          )}
        </div>
      </div>
    </section>
  );
}
