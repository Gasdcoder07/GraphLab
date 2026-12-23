import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from 'react';
import { HeroArrow } from '../ui/HeroList';
import { Icon } from '../ui/Icon';
import { heroFocus, heroPillActive } from '../../styles/ui';

interface JumpToPagerProps {
  /** `<nav>` del paginador (temas o lecciones) al que lleva el botón. */
  targetRef: RefObject<HTMLElement | null>;
  /** Nombre accesible y `title` (el botón es solo icono). */
  title: string;
  /** Con barra de vistas al pie (lecciones con laboratorio, ≤980px): se coloca por encima. */
  aboveDock?: boolean;
}

type Phase = 'idle' | 'pressed' | 'held' | 'dragging' | 'returning' | 'leaving';

/** Desplazamiento hacia abajo (px) a partir del cual soltar la bola la descarta. */
const DISMISS_AT = 48;
/** Movimiento mínimo (px) para tratar el gesto como arrastre y no como clic. */
const DRAG_SLOP = 6;
/** Tiempo (ms) pulsada sin moverse para pasar a «mantenida». */
const HOLD_MS = 320;
/** Curva con sobrepaso para crecer al quedar mantenida. */
const SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
const LEAVE_MS = 180;

/**
 * Muelle del retorno: subamortiguado (ζ ≈ 0,34), oscila dos o tres veces antes de
 * asentarse. Se muestrea a 60 fps en fotogramas de Web Animations (easing lineal).
 */
const SPRING_STIFFNESS = 240;
const SPRING_DAMPING = 10.5;
const FRAME_MS = 1000 / 60;
const SPRING_MAX_MS = 1400;

interface Pose {
  x: number;
  y: number;
  scale: number;
}

/** Fotogramas de un muelle que parte en reposo de `from` y se asienta en la pose neutra. */
function springFrames(from: Pose): { frames: Keyframe[]; duration: number } {
  const w0 = Math.sqrt(SPRING_STIFFNESS);
  const zeta = SPRING_DAMPING / (2 * w0);
  const wd = w0 * Math.sqrt(1 - zeta * zeta);
  /* La escala pesa como desplazamiento sobre el diámetro de la bola. */
  const amp = Math.max(Math.abs(from.x), Math.abs(from.y), Math.abs(from.scale - 1) * 56, 1);
  const frames: Keyframe[] = [];
  let t = 0;
  for (;;) {
    const sec = t / 1000;
    const env = Math.exp(-zeta * w0 * sec);
    const k = env * (Math.cos(wd * sec) + ((zeta * w0) / wd) * Math.sin(wd * sec));
    frames.push({
      transform: `translate(${from.x * k}px, ${from.y * k}px) scale(${1 + (from.scale - 1) * k})`,
    });
    if (amp * env < 0.25 || t >= SPRING_MAX_MS) break;
    t += FRAME_MS;
  }
  frames.push({ transform: 'translate(0px, 0px) scale(1)' });
  return { frames, duration: t + FRAME_MS };
}

/**
 * Bola de 56px. No usa `heroIconPill`: su `max-[620px]:size-[44px]` la encogería en móvil.
 */
const BALL =
  `inline-flex shrink-0 items-center justify-center size-[56px] p-0 rounded-full border-0 leading-none cursor-pointer ${heroFocus} ` +
  'transition-colors duration-150 ease-in-out';

/** Resistencia tipo goma: cede cada vez menos y tiende a ±40px. */
const rubber = (d: number) => Math.sign(d) * 40 * (1 - 1 / (Math.abs(d) / 120 + 1));

/** Ancestro más cercano con scroll vertical propio (`null` si desplaza el documento). */
function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let node = el.parentElement; node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (/(auto|scroll|overlay)/.test(overflowY) && node.scrollHeight > node.clientHeight) return node;
  }
  return null;
}

/**
 * Lleva hasta el final real: el del contenedor con scroll que aloja el paginador, o el del
 * documento. `scrollIntoView` solo dejaría el borde inferior del paginador en la vista y
 * no recorrería el relleno ni lo que haya debajo.
 */
function scrollToEnd(target: HTMLElement, behavior: ScrollBehavior) {
  const container = scrollParent(target);
  if (container) {
    /* Primero los ancestros exteriores (p. ej. la página del laboratorio), luego el contenedor. */
    target.scrollIntoView({ block: 'nearest', behavior });
    container.scrollTo({ top: container.scrollHeight, behavior });
  } else {
    const root = document.scrollingElement ?? document.documentElement;
    window.scrollTo({ top: root.scrollHeight, behavior });
  }
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Vibración corta solo en táctil (donde el navegador la soporta). */
const buzz = (pointerType: string, ms: number) => {
  if (pointerType !== 'mouse' && typeof navigator.vibrate === 'function') navigator.vibrate(ms);
};

/**
 * Botón flotante «Ir al final» del temario (DESIGN.md XI.4): bola solo icono que se
 * muestra mientras el paginador está fuera de la vista. Pulsarla da feedback (se hunde;
 * mantenida, crece un poco con una vibración leve, y vibra en táctil); arrastrarla hacia abajo la
 * esconde hasta cambiar de página, y en cualquier otra dirección cede con resistencia y
 * vuelve con un muelle que oscila hasta asentarse. El observer tiene en cuenta el recorte de los ancestros con
 * scroll, así que también vale para la columna de teoría de los laboratorios.
 */
export function JumpToPager({ targetRef, title, aboveDock = false }: JumpToPagerProps) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [wasHeld, setWasHeld] = useState(false);
  const drag = useRef<{ id: number; type: string; x: number; y: number; over: boolean } | null>(null);
  const suppressClick = useRef(false);
  const holdTimer = useRef<number | undefined>(undefined);
  const phaseTimer = useRef<number | undefined>(undefined);
  const ballRef = useRef<HTMLButtonElement>(null);
  const springAnim = useRef<Animation | null>(null);

  useEffect(() => {
    const target = targetRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), { threshold: 0 });
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetRef]);

  useEffect(
    () => () => {
      window.clearTimeout(holdTimer.current);
      window.clearTimeout(phaseTimer.current);
      springAnim.current?.cancel();
    },
    [],
  );

  if (!visible || dismissed) return null;

  const reduced = reducedMotion();
  const over = phase === 'dragging' && offset.y >= DISMISS_AT;
  const grown = phase === 'held' || (phase === 'dragging' && wasHeld);
  const scale = reduced ? 1 : phase === 'pressed' ? 0.95 : grown ? 1.04 : 1;

  const settle = (next: 'returning' | 'leaving') => {
    window.clearTimeout(holdTimer.current);
    window.clearTimeout(phaseTimer.current);
    let wait = LEAVE_MS;
    if (next === 'returning') {
      wait = 0;
      const el = ballRef.current;
      if (el && !reduced && typeof el.animate === 'function') {
        /* El muelle toma el control desde la pose actual en este mismo evento, antes de que
           React deje el estilo en línea en la pose neutra: no hay salto. */
        const { frames, duration } = springFrames({ x: offset.x, y: offset.y, scale });
        springAnim.current?.cancel();
        springAnim.current = el.animate(frames, { duration, easing: 'linear' });
        wait = duration;
      }
      setOffset({ x: 0, y: 0 });
    }
    setPhase(next);
    phaseTimer.current = window.setTimeout(
      () => {
        if (next === 'leaving') setDismissed(true);
        setPhase('idle');
        setOffset({ x: 0, y: 0 });
        setWasHeld(false);
      },
      wait,
    );
  };

  const jump = () => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    const target = targetRef.current;
    if (!target) return;
    scrollToEnd(target, reducedMotion() ? 'auto' : 'smooth');
    target.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true });
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, type: e.pointerType, x: e.clientX, y: e.clientY, over: false };
    suppressClick.current = false;
    window.clearTimeout(phaseTimer.current);
    window.clearTimeout(holdTimer.current);
    springAnim.current?.cancel();
    springAnim.current = null;
    setOffset({ x: 0, y: 0 });
    setWasHeld(false);
    setPhase('pressed');
    buzz(e.pointerType, 8);
    const type = e.pointerType;
    holdTimer.current = window.setTimeout(() => {
      setPhase('held');
      setWasHeld(true);
      buzz(type, 14);
    }, HOLD_MS);
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (phase !== 'dragging') {
      if (Math.hypot(dx, dy) <= DRAG_SLOP) return;
      window.clearTimeout(holdTimer.current);
      setPhase('dragging');
    }
    /* Solo hacia abajo sigue al dedo; el resto cede con resistencia. */
    setOffset({ x: rubber(dx), y: dy > 0 ? dy : rubber(dy) });
    const over = dy >= DISMISS_AT;
    if (over !== d.over) {
      d.over = over;
      if (over) buzz(d.type, 12);
    }
  };

  const onPointerEnd = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    window.clearTimeout(holdTimer.current);
    suppressClick.current = phase === 'dragging' || phase === 'held';
    if (e.type === 'pointerup' && phase === 'dragging' && e.clientY - d.y >= DISMISS_AT) {
      setOffset((o) => ({ x: o.x, y: o.y + 80 }));
      settle('leaving');
    } else {
      settle('returning');
    }
  };

  const transition =
    reduced || phase === 'dragging' || phase === 'returning'
      ? 'none'
      : phase === 'pressed'
        ? 'transform 160ms ease-out'
        : phase === 'leaving'
          ? `transform ${LEAVE_MS}ms ease-in, opacity ${LEAVE_MS}ms ease-in`
          : `transform 420ms ${SPRING}, opacity 200ms ease-out`;
  const style: CSSProperties = {
    transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
    opacity: phase === 'leaving' ? 0 : over ? 0.6 : 1,
    transition,
  };
  const active = phase === 'pressed' || phase === 'held' || phase === 'dragging';

  return (
    <button
      ref={ballRef}
      type="button"
      onClick={jump}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onContextMenu={(e) => e.preventDefault()}
      title={title}
      aria-label={title}
      data-pressed={active ? '' : undefined}
      data-held={phase === 'held' ? '' : undefined}
      style={style}
      className={`jump-ball ${BALL} ${heroPillActive} fixed z-40 right-[clamp(16px,3vw,32px)] bottom-[clamp(16px,3vh,32px)] ${
        aboveDock ? 'max-[980px]:bottom-[calc(76px+env(safe-area-inset-bottom))]' : ''
      } touch-none select-none [-webkit-touch-callout:none] [-webkit-tap-highlight-color:transparent] ${
        phase === 'dragging' ? 'cursor-grabbing' : phase === 'held' ? 'cursor-grab' : ''
      }`}
    >
      {over ? (
        <Icon name="x" size={22} aria-hidden="true" />
      ) : (
        <span className="rotate-90" aria-hidden="true">
          <HeroArrow size={22} />
        </span>
      )}
    </button>
  );
}
