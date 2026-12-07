import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { HashRenderer, type HashHit, type HashScene } from '../../lib/hashRenderer';
import { h1 } from '../../lib/hash/hashing';
import { costToFind } from '../../lib/hash/representations';
import type { HashView } from '../../lib/hash/types';
import { isOpen } from '../../lib/hash/types';
import type { Size } from '../../types';
import { Icon } from '../ui/Icon';
import { RepresentationsButton } from '../ops/OpRun';
import { heroCard } from '../../styles/ui';
import { useCanvasPalette, useT } from '../../prefs/PrefsProvider';
import type { Messages } from '../../i18n';

type BaseScene = Omit<HashScene, 'animate' | 'hovered' | 'motion'>;

interface HashStageProps {
  scene: BaseScene;
  animate: boolean;
  label: string;
  /** Cálculo del paso actual (chip de fórmula). */
  formula: string | null;
  /** Clic sobre una clave: la carga en el campo, sin ejecutar. */
  onPickKey: (key: number) => void;
  onOpenRepresentations: () => void;
}

const CHIP =
  'inline-flex items-center gap-[6px] max-w-full min-h-[28px] px-[12px] py-[5px] rounded-full font-mono text-[11px] leading-[1.35] bg-[var(--hero-chip-bg)] text-hero-secondary';
const LEGEND_ITEM = 'inline-flex items-center gap-[6px] whitespace-nowrap';
const BOX = 'inline-block w-[14px] h-[14px] rounded-[2px] bg-[image:var(--box-light)]';

const sameHit = (a: HashHit | null, b: HashHit | null) =>
  a === b || (!!a && !!b && a.slot === b.slot && a.key === b.key && a.index === b.index);

/** Texto del chip de estado para la casilla o entrada bajo el cursor. */
function hitStatus(view: HashView, hit: HashHit | null, ts: Messages['hash']['stage']): string | null {
  if (!hit || hit.slot >= view.m) return null;
  const open = isOpen(view.variant);
  if (!open && hit.key === null) {
    return [ts.bucket(hit.slot), view.chains[hit.slot].length === 0 ? 'NULL' : ts.chain(view.chains[hit.slot].length)].join(' · ');
  }
  const parts = [open ? `[${hit.slot}]` : ts.bucket(hit.slot)];
  if (hit.key === null) {
    parts.push(view.slots[hit.slot]?.kind === 'tombstone' ? ts.tombstone : ts.empty);
    return parts.join(' · ');
  }
  parts.push(ts.key(hit.key), ts.home(hit.key, h1(hit.key, view.m)));
  const cost = costToFind(view, hit.key);
  if (cost !== null) parts.push(ts.probes(cost));
  return parts.join(' · ');
}

/** Lienzo de la tabla hash: casillas fijas, arcos de sondeo, cadenas y píldora de la clave en curso. */
export function HashStage({ scene, animate, label, formula, onPickKey, onOpenRepresentations }: HashStageProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<HashRenderer | null>(null);
  const sceneRef = useRef<HashScene | null>(null);
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  const palette = useCanvasPalette();
  const th = useT().hash;
  const ts = th.stage;
  const [motion] = useState(
    () => typeof window === 'undefined' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [hovered, setHovered] = useState<HashHit | null>(null);

  const fullScene: HashScene = { ...scene, animate: animate && motion, hovered, motion };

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
    rendererRef.current = new HashRenderer(canvasRef.current);
  }, []);

  useEffect(() => {
    rendererRef.current?.setPalette(palette);
  }, [palette]);

  useEffect(() => {
    rendererRef.current?.setTexts({ pending: ts.pending });
  }, [ts]);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer || size.width <= 0 || size.height <= 0) return;
    renderer.resize(size.width, size.height, window.devicePixelRatio || 1);
  }, [size]);

  /* Con movimiento: bucle continuo (interpolación entre pasos). */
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
  }, [motion, size, scene, animate, hovered, palette, ts]);

  /* La casilla bajo el cursor puede cambiar de contenido tras una operación o un paso. */
  useEffect(() => {
    setHovered(null);
  }, [scene.view]);

  const hitAt = (event: ReactPointerEvent<HTMLCanvasElement>): HashHit | null => {
    const renderer = rendererRef.current;
    if (!renderer) return null;
    const rect = event.currentTarget.getBoundingClientRect();
    return renderer.hitTest(event.clientX - rect.left, event.clientY - rect.top);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const hit = hitAt(event);
    setHovered((current) => (sameHit(current, hit) ? current : hit));
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const hit = hitAt(event);
    if (hit?.key !== null && hit?.key !== undefined) onPickKey(hit.key);
  };

  /* Estado bajo el cursor: se conserva el último texto durante el fundido de salida. */
  const status = hitStatus(scene.view, hovered, ts);
  const [lastStatus, setLastStatus] = useState('');
  if (status !== null && status !== lastStatus) setLastStatus(status);

  const open = isOpen(scene.view.variant);
  const cursorClass = hovered?.key !== null && hovered?.key !== undefined ? 'cursor-pointer' : 'cursor-default';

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
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => setHovered(null)}
        />
        <div className="absolute inset-x-[12px] top-[12px] z-2 flex flex-wrap justify-between gap-[6px] pointer-events-none">
          <span className={CHIP}>
            <span className="flex-none text-hero-accent">
              <Icon name="info" size={13} />
            </span>
            {ts.hint}
          </span>
          {formula && (
            <span className={`${CHIP} text-hero-text tabular-nums`} aria-live="polite">
              {formula}
            </span>
          )}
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
            <span className={open ? BOX : `${BOX} w-[20px] h-[10px]`} />
            {open ? ts.legend.key : ts.legend.entry}
          </span>
          {open && (
            <>
              <span className={LEGEND_ITEM}>
                <span className="inline-block w-[14px] h-[14px] rounded-[2px] border border-hero-line" />
                {ts.legend.empty}
              </span>
              <span className={LEGEND_ITEM}>
                <span className="inline-block w-[14px] h-[14px] rounded-[2px] border border-hero-muted bg-[repeating-linear-gradient(135deg,var(--hero-text-muted)_0_1px,transparent_1px_4px)]" />
                {ts.legend.tombstone}
              </span>
            </>
          )}
          <span className={LEGEND_ITEM}>
            <span className="inline-block w-[14px] h-[14px] rounded-[2px] bg-hero-text outline outline-1 outline-offset-2 outline-hero-text" />
            {ts.legend.focus}
          </span>
          {open && (
            <span className={LEGEND_ITEM}>
              <span className="inline-block w-[16px] h-[2.4px] bg-hero-text" />
              {ts.legend.probe}
            </span>
          )}
          {!open && (
            <span className={LEGEND_ITEM}>
              <span className="inline-block w-[6px] h-[6px] border border-hero-text" />
              NULL
            </span>
          )}
        </div>
        <RepresentationsButton label={th.opBar.representations} onOpen={onOpenRepresentations} />
      </div>
    </section>
  );
}
