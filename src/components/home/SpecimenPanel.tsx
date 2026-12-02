import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  PHASE_METRIC,
  PHASE_ORDER,
  SpecimenRenderer,
  type SpecimenPhase,
  type SpecimenProgress,
} from '../../lib/specimenRenderer';
import { useCanvasPalette, useT } from '../../prefs/PrefsProvider';

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/** Lóbulos de la mancha: perfil irregular, igual que el renderer. */
const BLOOM_LOBES = [
  { dx: -0.14, dy: -0.12, k: 0.5, grad: 'hero-bloom-1' },
  { dx: 0.2, dy: 0.06, k: 0.42, grad: 'hero-bloom-2' },
  { dx: 0.0, dy: 0.24, k: 0.36, grad: 'hero-bloom-3' },
] as const;

/** Fallback estático de manchas si el canvas 2D no está disponible. */
function StaticSpecimen() {
  const nodes = [
    { x: 330, y: 330, r: 54, o: 0.5 },
    { x: 610, y: 250, r: 40, o: 0.38 },
    { x: 820, y: 410, r: 70, o: 0.6 },
    { x: 1030, y: 300, r: 46, o: 0.5 },
    { x: 1120, y: 560, r: 58, o: 0.55 },
    { x: 560, y: 560, r: 36, o: 0.34 },
  ];
  const edges: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 3],
    [2, 4],
    [0, 5],
    [5, 2],
    [3, 4],
  ];

  return (
    <svg
      className="absolute inset-0 z-0 block w-full h-full"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="hero-bloom-1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--hero-specimen-bloom)" stopOpacity="0.42" />
          <stop offset="35%" stopColor="var(--hero-specimen-bloom)" stopOpacity="0.23" />
          <stop offset="65%" stopColor="var(--hero-specimen-bloom)" stopOpacity="0.076" />
          <stop offset="85%" stopColor="var(--hero-specimen-bloom)" stopOpacity="0.02" />
          <stop offset="100%" stopColor="var(--hero-specimen-bloom)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hero-bloom-2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--hero-specimen-bloom)" stopOpacity="0.26" />
          <stop offset="35%" stopColor="var(--hero-specimen-bloom)" stopOpacity="0.143" />
          <stop offset="65%" stopColor="var(--hero-specimen-bloom)" stopOpacity="0.047" />
          <stop offset="85%" stopColor="var(--hero-specimen-bloom)" stopOpacity="0.013" />
          <stop offset="100%" stopColor="var(--hero-specimen-bloom)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hero-bloom-3" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--hero-specimen-bloom)" stopOpacity="0.18" />
          <stop offset="35%" stopColor="var(--hero-specimen-bloom)" stopOpacity="0.099" />
          <stop offset="65%" stopColor="var(--hero-specimen-bloom)" stopOpacity="0.032" />
          <stop offset="85%" stopColor="var(--hero-specimen-bloom)" stopOpacity="0.009" />
          <stop offset="100%" stopColor="var(--hero-specimen-bloom)" stopOpacity="0" />
        </radialGradient>
        <filter
          id="hero-bloom-blur"
          x="-60%"
          y="-60%"
          width="220%"
          height="220%"
        >
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>

      <g
        stroke="var(--hero-edge)"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeDasharray="1 6"
      >
        {edges.map(([u, v]) => (
          <line
            key={`${u}-${v}`}
            x1={nodes[u].x}
            y1={nodes[u].y}
            x2={nodes[v].x}
            y2={nodes[v].y}
          />
        ))}
      </g>

      <g filter="url(#hero-bloom-blur)">
        {nodes.map((node, index) => (
          <g key={index} opacity={node.o}>
            {BLOOM_LOBES.map((lobe) => (
              <circle
                key={lobe.grad}
                cx={node.x + lobe.dx * node.r}
                cy={node.y + lobe.dy * node.r}
                r={node.r * lobe.k}
                fill={`url(#${lobe.grad})`}
              />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}

interface SpecimenPanelProps {
  /** El hero completo escucha el puntero; el canvas queda detrás del texto. */
  pointerTarget: RefObject<HTMLElement | null>;
  onPhaseChange?: (phase: SpecimenPhase) => void;
}

/**
 * Espécimen de fondo del hero + indicador de fase.
 *
 * El canvas es decorativo (`aria-hidden`). La información equivalente vive en
 * el indicador (`role="status"` + `aria-live="polite"`).
 */
export function SpecimenPanel({
  pointerTarget,
  onPhaseChange,
}: SpecimenPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<SpecimenPhase>('graph');
  const [failed, setFailed] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const palette = useCanvasPalette();
  const t = useT();
  const paletteRef = useRef(palette);
  const rendererRef = useRef<SpecimenRenderer | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: SpecimenRenderer | null = null;
    try {
      renderer = new SpecimenRenderer(canvas, {
        reducedMotion,
        palette: paletteRef.current,
        pointerTarget: pointerTarget.current,
        onPhaseChange: (next) => {
          setPhase(next);
          onPhaseChange?.(next);
        },
        onProgress: (state: SpecimenProgress) => {
          if (barRef.current) {
            barRef.current.style.transform = `scaleX(${state.holdProgress})`;
          }
        },
      });
      const started = renderer.start();
      setFailed(!started);
    } catch {
      setFailed(true);
    }

    rendererRef.current = renderer;
    return () => {
      renderer?.destroy();
      rendererRef.current = null;
    };
  }, [reducedMotion, pointerTarget, onPhaseChange]);

  /* Cambio de tema: nueva paleta sin reiniciar el ciclo de fases. */
  useEffect(() => {
    paletteRef.current = palette;
    rendererRef.current?.setPalette(palette);
  }, [palette]);

  return (
    <>
      <div
        data-hero-anim="specimen"
        className="absolute inset-0 z-0 opacity-[0.82]"
        aria-hidden="true"
      >
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 block w-full h-full pointer-events-none ${
            failed ? 'invisible' : ''
          }`}
        />
        {failed ? <StaticSpecimen /> : null}
      </div>

      {/* Transición suave hacia la sección inferior. */}
      <div
        className="absolute inset-x-0 bottom-0 z-2 h-[22vh] pointer-events-none bg-[linear-gradient(to_bottom,transparent,rgb(var(--fade-ink))_92%)]"
        aria-hidden="true"
      />

      <div
        data-hero-anim="status"
        className="absolute inset-x-0 bottom-[clamp(18px,4.2vh,42px)] z-5 flex flex-col items-center gap-3 max-[767px]:bottom-[18px]"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-[10px] font-mono text-[12px] font-bold tracking-[0.16em] uppercase">
          {PHASE_ORDER.map((item, index) => (
            <span key={item} className="inline-flex items-center gap-[10px]">
              {index > 0 ? (
                <span className="text-[var(--hero-text-void)]" aria-hidden="true">
                  ·
                </span>
              ) : null}
              <span
                className={
                  item === phase ? 'text-hero-text' : 'text-[var(--hero-text-ghost)]'
                }
              >
                {t.home.specimen.short[item]}
              </span>
            </span>
          ))}
        </div>

        <div
          className="w-[200px] h-[2px] overflow-hidden rounded-full bg-[var(--hero-cta-bg-hover)]"
          aria-hidden="true"
        >
          <div
            ref={barRef}
            className="h-full w-full origin-left scale-x-0 bg-hero-accent"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        <span className="font-mono text-[11px] tracking-[0.08em] text-hero-faint [font-variant-numeric:tabular-nums]">
          {PHASE_METRIC[phase]}
        </span>

        <span className="sr-only">
          {t.home.specimen.label[phase]}. {t.home.specimen.description[phase]} {PHASE_METRIC[phase]}
        </span>
      </div>
    </>
  );
}
