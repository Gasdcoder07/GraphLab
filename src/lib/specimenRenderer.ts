/**
 * Espécimen del hero DS/LAB — fondo a pantalla completa.
 *
 * Renderiza grafo, lista y árbol con proyección en perspectiva sobre Canvas 2D
 * —sin dependencias externas ni WebGL— y morphea los mismos seis nodos entre las
 * tres estructuras. El canvas ocupa todo el hero, por detrás del texto.
 *
 * Estética (rediseño DESIGNHERO.md):
 *  - nodos como manchas de luz: sin silueta ni etiqueta, solo densidad de gris
 *    que se extingue antes de llegar a un borde (tres lóbulos desfasados);
 *  - aristas punteadas color `--hero-edge` con atenuación por profundidad;
 *  - profundidad por tamaño/opacidad y sprites pre-renderizados con blur;
 *  - interacción tilt/parallax sobre el hero completo, no sobre el canvas.
 *
 * El canvas es decorativo: la información equivalente vive en el indicador de
 * fase (`role="status"` + `aria-label`), nunca duplicada aquí.
 */

import { DARK_PALETTE, type CanvasPalette } from './canvasPalette';

export type SpecimenPhase = 'graph' | 'list' | 'tree';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export const PHASE_ORDER: SpecimenPhase[] = ['graph', 'list', 'tree'];

export const NODE_IDS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

/**
 * Coordenadas en unidades de escena, centradas en el origen.
 *
 * La composición del grafo imita el lienzo de referencia (1440×900) y se
 * mantiene por encima de las zonas de texto inferiores. La escena se centra a
 * ~44 % de la altura del hero y se limita con `SAFE_*` en el renderer.
 */
export const LAYOUTS: Record<SpecimenPhase, Vec3[]> = {
  graph: [
    { x: -1.43, y: 0.31, z: 0.5 },
    { x: -0.4, y: 0.6, z: -0.55 },
    { x: 0.37, y: 0.01, z: 0.35 },
    { x: 1.14, y: 0.42, z: -0.45 },
    { x: 1.47, y: -0.53, z: 0.55 },
    { x: -0.59, y: -0.53, z: -0.35 },
  ],
  list: [
    { x: -1.65, y: -0.02, z: 0.3 },
    { x: -0.99, y: -0.02, z: -0.34 },
    { x: -0.33, y: -0.02, z: 0.34 },
    { x: 0.33, y: -0.02, z: -0.34 },
    { x: 0.99, y: -0.02, z: 0.34 },
    { x: 1.65, y: -0.02, z: -0.3 },
  ],
  tree: [
    { x: 0, y: 0.92, z: 0.45 },
    { x: -0.85, y: 0.22, z: -0.3 },
    { x: 0.85, y: 0.22, z: 0.3 },
    { x: -1.45, y: -0.52, z: 0.6 },
    { x: -0.35, y: -0.52, z: -0.55 },
    { x: 1.45, y: -0.52, z: 0.55 },
  ],
};

export const EDGES: Record<SpecimenPhase, Array<[number, number]>> = {
  graph: [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 0],
    [1, 4],
  ],
  list: [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
  ],
  tree: [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
  ],
};

export const TRANSITION_MS = 1500;
const HOLD_MS = 3800;
/** Cámara: diferencias de escala por perspectiva marcadas. */
const CAMERA_DISTANCE = 3.9;
/** En transición o con el puntero en marcha, 60 fps; en reposo la deriva es < 1 px/s y bastan 30. */
const ACTIVE_FRAME_MS = 1000 / 60;
const IDLE_FRAME_MS = 1000 / 30;
const FRAME_TOLERANCE_MS = 2;
const POINTER_REST = 0.002;
const MAX_PIXELS = 1_600_000;
const MAX_PIXELS_COARSE = 700_000;

/* --- Composición: zonas seguras ------------------------------------------ */

/** Centro vertical de la escena (fracción de la altura del hero). */
const SCENE_CENTER_Y = 0.44;
/** Escala base relativa al hero: ancho y alto. */
const SCENE_SCALE_X = 4.4;
const SCENE_SCALE_Y = 2.9;
/** Radio base como fracción de la escala / de la altura. */
const NODE_RADIUS_SCALE = 0.2;
const NODE_RADIUS_MAX_H = 0.09;
const NODE_RADIUS_MIN = 13;

/* --- Interacción tilt/parallax ------------------------------------------- */

/** Inclinación máxima del puntero en X e Y: ±13°. */
const MAX_TILT_RAD = (13 * Math.PI) / 180;
/** Suavizado con lerp por frame. */
const POINTER_SMOOTHING = 0.08;
/** Pose neutra ligeramente inclinada. */
const NEUTRAL_YAW = 0.16;
const NEUTRAL_PITCH = -0.09;
const IDLE_YAW_AMP = 0.02;
const IDLE_PITCH_AMP = 0.014;
const IDLE_YAW_SPEED = 0.13;
const IDLE_PITCH_SPEED = 0.11;
const PARALLAX_PX = 7;

/* --- Profundidad ---------------------------------------------------------- */

const FOG_NEAR = -0.4;
const FOG_FAR = 1.5;
const EDGE_DASH: [number, number] = [1, 6];

/* --- Transiciones --------------------------------------------------------- */

const NODE_STAGGER = 0.06;
const NODE_STAGGER_MAX = 0.3;
const EDGE_STAGGER = 0.05;
const EDGE_STAGGER_MAX = 0.25;

export interface SpecimenProgress {
  phase: SpecimenPhase;
  /** 0 → inicio de la pausa; 1 → transición a punto de empezar. */
  holdProgress: number;
  /** 0 → inicio de la transición; 1 → estructura destino asentada. */
  transitionProgress: number;
}

export interface SpecimenRendererOptions {
  reducedMotion: boolean;
  /** Paleta del tema (por defecto, la oscura). */
  palette?: CanvasPalette;
  onPhaseChange?: (phase: SpecimenPhase) => void;
  onProgress?: (progress: SpecimenProgress) => void;
  /** Elemento que escucha el puntero (el hero completo). */
  pointerTarget?: HTMLElement | null;
}

interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  persp: number;
  fog: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clone(points: Vec3[]): Vec3[] {
  return points.map((point) => ({ ...point }));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPoint(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
  };
}

function parseHex(hex: string): [number, number, number] {
  const value = hex.replace('#', '');
  const full =
    value.length === 3
      ? value
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : value;
  const int = parseInt(full, 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

/** Mezcla dos colores hex en espacio sRGB. `t=0` → a, `t=1` → b. */
function mixColor(a: string, b: string, t: number): string {
  const amount = clamp(t, 0, 1);
  const [ar, ag, ab] = parseHex(a);
  const [br, bg, bb] = parseHex(b);
  const r = Math.round(lerp(ar, br, amount));
  const g = Math.round(lerp(ag, bg, amount));
  const bl = Math.round(lerp(ab, bb, amount));
  return `rgb(${r}, ${g}, ${bl})`;
}

function edgeKey(u: number, v: number): string {
  return u < v ? `${u}-${v}` : `${v}-${u}`;
}

/* --------------------------------------------------------------------------
   Sprites de mancha pre-renderizados.
   El nodo ya no es un objeto: es densidad de gris. Se compone con tres
   lóbulos radiales desfasados para que el perfil sea irregular, no una bola.
   El blur se aplica una sola vez al crear el sprite (nunca por frame): por
   remuestreo (baja resolución + interpolación) y con `ctx.filter` cuando el
   motor lo soporta. Un `drawImage` por nodo. Sin borde, brillo ni tramado.
   -------------------------------------------------------------------------- */

const SPRITE_SIZE = 320;
const SPRITE_PAD = 8;
const SPRITE_RADIUS = (SPRITE_SIZE - SPRITE_PAD * 2) / 2;


interface BloomLobe {
  dx: number;
  dy: number;
  radius: number;
  alpha: number;
}

/** Lóbulos en fracciones del radio del sprite: perfil de mancha, no esfera. */
const BLOOM_LOBES: BloomLobe[] = [
  { dx: -0.14, dy: -0.12, radius: 0.5, alpha: 0.42 },
  { dx: 0.2, dy: 0.06, radius: 0.42, alpha: 0.26 },
  { dx: 0.0, dy: 0.24, radius: 0.36, alpha: 0.18 },
];

/** Resolución interna del sprite: cuanto menor, más suave el blur. */
const BLOOM_NEAR_RES = 128;
const BLOOM_HAZE_RES = 56;

const bloomSpriteCache = new Map<string, HTMLCanvasElement>();

/** `bloom` = canales `r, g, b` de la mancha (paleta del tema). */
function buildBloomSprite(resolution: number, bloom: string): HTMLCanvasElement {
  // 1) Mancha a baja resolución: el reescalado posterior hace de blur suave.
  const low = document.createElement('canvas');
  low.width = resolution;
  low.height = resolution;
  const lctx = low.getContext('2d');
  if (!lctx) return low;

  const lc = resolution / 2;
  const lr = lc * (SPRITE_RADIUS / (SPRITE_SIZE / 2));

  for (const lobe of BLOOM_LOBES) {
    const cx = lc + lobe.dx * lr;
    const cy = lc + lobe.dy * lr;
    const r = Math.max(1, lobe.radius * lr);
    const gradient = lctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    gradient.addColorStop(0, `rgba(${bloom}, ${lobe.alpha})`);
    gradient.addColorStop(0.35, `rgba(${bloom}, ${lobe.alpha * 0.55})`);
    gradient.addColorStop(0.65, `rgba(${bloom}, ${lobe.alpha * 0.18})`);
    gradient.addColorStop(0.85, `rgba(${bloom}, ${lobe.alpha * 0.05})`);
    gradient.addColorStop(1, `rgba(${bloom}, 0)`);
    lctx.fillStyle = gradient;
    lctx.beginPath();
    lctx.arc(cx, cy, r, 0, Math.PI * 2);
    lctx.fill();
  }

  // 2) Escalar con interpolación al tamaño del sprite.
  const upscaled = document.createElement('canvas');
  upscaled.width = SPRITE_SIZE;
  upscaled.height = SPRITE_SIZE;
  const uctx = upscaled.getContext('2d');
  if (!uctx) return low;
  uctx.imageSmoothingEnabled = true;
  uctx.imageSmoothingQuality = 'high';
  uctx.drawImage(low, 0, 0, SPRITE_SIZE, SPRITE_SIZE);

  // 3) Refuerzo opcional con blur real; los motores sin `ctx.filter` lo ignoran
  // y el resultado sigue siendo suave por los gradientes + remuestreo.
  const blurred = document.createElement('canvas');
  blurred.width = SPRITE_SIZE;
  blurred.height = SPRITE_SIZE;
  const bctx = blurred.getContext('2d');
  if (!bctx) return upscaled;
  const blurPx = Math.max(2, Math.round((SPRITE_SIZE / resolution) * 1.5));
  bctx.filter = `blur(${blurPx}px)`;
  bctx.drawImage(upscaled, 0, 0);
  return blurred;
}

function getBloomSprite(resolution: number, bloom: string): HTMLCanvasElement {
  const key = `${bloom}|${resolution}`;
  const cached = bloomSpriteCache.get(key);
  if (cached) return cached;
  const sprite = buildBloomSprite(resolution, bloom);
  if (bloomSpriteCache.size >= 8) bloomSpriteCache.clear();
  bloomSpriteCache.set(key, sprite);
  return sprite;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export class SpecimenRenderer {
  private readonly canvas: HTMLCanvasElement;

  private readonly options: SpecimenRendererOptions;

  /** Los punteros gruesos (móvil/tablet) reciben un presupuesto menor. */
  private readonly coarse: boolean;

  private readonly maxPixels: number;

  private coreSprite: HTMLCanvasElement | null = null;

  private hazeSprite: HTMLCanvasElement | null = null;

  private palette: CanvasPalette = DARK_PALETTE;

  private ctx: CanvasRenderingContext2D | null = null;

  private width = 1;

  private height = 1;

  private scale = 1;

  private baseScale = 1;

  private phase: SpecimenPhase = 'graph';

  private prevPhase: SpecimenPhase | null = null;

  private fromPositions: Vec3[] = clone(LAYOUTS.graph);

  private toPositions: Vec3[] = clone(LAYOUTS.graph);

  private progress = 1;

  private transitionStart = 0;

  private nextAt = 0;

  private raf: number | null = null;

  /** Instante (teórico) del último cuadro dibujado. */
  private lastFrame = 0;

  private running = false;

  private visible = true;

  private pointerTarget = { x: 0, y: 0 };

  private pointer = { x: 0, y: 0 };

  private pointerActive = false;

  private resizeObserver: ResizeObserver | null = null;

  private intersectionObserver: IntersectionObserver | null = null;

  private pointerElement: HTMLElement | null;

  constructor(canvas: HTMLCanvasElement, options: SpecimenRendererOptions) {
    this.canvas = canvas;
    this.options = options;
    this.coarse =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;
    this.maxPixels = this.coarse ? MAX_PIXELS_COARSE : MAX_PIXELS;
    this.pointerElement = options.pointerTarget ?? null;

    // Creamos los sprites de forma perezosa pero los reutilizamos entre
    // instancias (navegación entre rutas) mediante la caché de módulo.
    this.palette = options.palette ?? DARK_PALETTE;
    this.buildSprites();
  }

  private buildSprites(): void {
    const ready = typeof document !== 'undefined';
    this.coreSprite = ready ? getBloomSprite(BLOOM_NEAR_RES, this.palette.specimenBloom) : null;
    this.hazeSprite = ready ? getBloomSprite(BLOOM_HAZE_RES, this.palette.specimenBloom) : null;
  }

  /** Cambia la paleta del tema sin reiniciar el ciclo de fases. */
  setPalette(palette: CanvasPalette): void {
    this.palette = palette;
    this.buildSprites();
    if (!this.running) return;
    if (this.options.reducedMotion) this.draw(performance.now(), true);
    else this.wake();
  }

  start(): boolean {
    if (this.running) return true;
    const ctx = this.canvas.getContext('2d', { alpha: true });
    if (!ctx) return false;

    this.ctx = ctx;
    this.running = true;
    this.resize();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.canvas.parentElement ?? this.canvas);
    }
    if (typeof IntersectionObserver !== 'undefined') {
      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          this.visible = entries.some((entry) => entry.isIntersecting);
          this.wake();
        },
        { threshold: 0.05 },
      );
      this.intersectionObserver.observe(this.canvas);
    }

    document.addEventListener('visibilitychange', this.onVisibilityChange);
    const pointerEl = this.pointerElement ?? this.canvas;
    pointerEl.addEventListener('pointermove', this.onPointerMove);
    pointerEl.addEventListener('pointerleave', this.onPointerLeave);

    this.nextAt = performance.now() + HOLD_MS;
    this.options.onPhaseChange?.(this.phase);
    this.emitProgress(performance.now(), 0);
    if (this.options.reducedMotion) {
      this.draw(0, true);
    } else {
      this.wake();
    }
    return true;
  }

  destroy(): void {
    this.running = false;
    if (this.raf !== null) {
      window.cancelAnimationFrame(this.raf);
      this.raf = null;
    }
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    this.resizeObserver = null;
    this.intersectionObserver = null;
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    const pointerEl = this.pointerElement ?? this.canvas;
    pointerEl.removeEventListener('pointermove', this.onPointerMove);
    pointerEl.removeEventListener('pointerleave', this.onPointerLeave);
    this.ctx = null;
  }

  /** Permite que el contenedor reenvíe el puntero si no se pasó al construir. */
  setPointerTarget(target: HTMLElement | null): void {
    if (this.pointerElement === target) return;
    const previous = this.pointerElement ?? this.canvas;
    previous.removeEventListener('pointermove', this.onPointerMove);
    previous.removeEventListener('pointerleave', this.onPointerLeave);
    this.pointerElement = target;
    if (target) {
      target.addEventListener('pointermove', this.onPointerMove);
      target.addEventListener('pointerleave', this.onPointerLeave);
    }
  }

  private onVisibilityChange = () => {
    this.wake();
  };

  private onPointerMove = (event: PointerEvent) => {
    if (this.options.reducedMotion) return;
    const element = this.pointerElement ?? this.canvas;
    const rect = element.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.pointerTarget.x = clamp(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -1,
      1,
    );
    this.pointerTarget.y = clamp(
      ((event.clientY - rect.top) / rect.height) * 2 - 1,
      -1,
      1,
    );
    this.pointerActive = true;
    this.wake();
  };

  private onPointerLeave = () => {
    this.pointerTarget.x = 0;
    this.pointerTarget.y = 0;
    this.pointerActive = false;
    this.wake();
  };

  private wake(): void {
    if (
      !this.running ||
      this.options.reducedMotion ||
      this.raf !== null ||
      !this.visible ||
      document.hidden
    ) {
      return;
    }
    const now = performance.now();
    if (this.nextAt < now) {
      this.nextAt = now + HOLD_MS;
    }
    this.raf = window.requestAnimationFrame(this.loop);
  }

  private resize(): void {
    if (!this.ctx) return;
    const parent = this.canvas.parentElement;
    const rect = parent?.getBoundingClientRect() ?? this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelBudget = Math.sqrt(this.maxPixels / (width * height));
    const scale = clamp(Math.min(dpr, pixelBudget), 0.6, 2);
    const pixelWidth = Math.round(width * scale);
    const pixelHeight = Math.round(height * scale);

    this.width = width;
    this.height = height;

    if (this.canvas.width === pixelWidth && this.canvas.height === pixelHeight) {
      return;
    }

    this.scale = scale;
    this.canvas.width = pixelWidth;
    this.canvas.height = pixelHeight;

    if (this.options.reducedMotion || this.raf === null) {
      this.draw(performance.now(), this.options.reducedMotion);
    }
  }

  private loop = (now: number): void => {
    this.raf = null;
    if (!this.running || this.options.reducedMotion) return;
    if (!this.visible || document.hidden) return;

    const interval = this.atRest() ? IDLE_FRAME_MS : ACTIVE_FRAME_MS;
    /* `lastFrame` guarda el último cuadro: si algo despierta, el siguiente ya va a 60 fps. */
    if (now >= this.lastFrame + interval - FRAME_TOLERANCE_MS) {
      this.lastFrame = now - this.lastFrame > 2 * interval ? now : this.lastFrame + interval;
      this.step(now);
      this.draw(now, false);
      this.emitProgress(now, this.progress);
    }
    this.raf = window.requestAnimationFrame(this.loop);
  };

  private atRest(): boolean {
    return (
      this.prevPhase === null &&
      Math.abs(this.pointerTarget.x - this.pointer.x) < POINTER_REST &&
      Math.abs(this.pointerTarget.y - this.pointer.y) < POINTER_REST
    );
  }

  private step(now: number): void {
    if (this.prevPhase !== null) {
      const raw = clamp((now - this.transitionStart) / TRANSITION_MS, 0, 1);
      this.progress = raw;
      if (raw >= 1) {
        this.prevPhase = null;
        this.fromPositions = clone(this.toPositions);
      }
    }

    if (this.prevPhase === null && now >= this.nextAt) {
      this.beginTransition(now);
    }

    this.pointer.x += (this.pointerTarget.x - this.pointer.x) * POINTER_SMOOTHING;
    this.pointer.y += (this.pointerTarget.y - this.pointer.y) * POINTER_SMOOTHING;
  }

  private beginTransition(now: number): void {
    const next =
      PHASE_ORDER[(PHASE_ORDER.indexOf(this.phase) + 1) % PHASE_ORDER.length];

    this.prevPhase = this.phase;
    this.fromPositions = this.currentPositions();
    this.toPositions = clone(LAYOUTS[next]);
    this.phase = next;
    this.progress = 0;
    this.transitionStart = now;
    this.nextAt = now + TRANSITION_MS + HOLD_MS;
    this.options.onPhaseChange?.(next);
  }

  private emitProgress(now: number, transition: number): void {
    if (!this.options.onProgress) return;
    const transitioning = this.prevPhase !== null;
    const holdStart = this.nextAt - HOLD_MS;
    const holdProgress = transitioning
      ? 1
      : clamp((now - holdStart) / HOLD_MS, 0, 1);
    this.options.onProgress({
      phase: this.phase,
      holdProgress,
      transitionProgress: transitioning ? transition : 0,
    });
  }

  private currentPositions(): Vec3[] {
    if (this.prevPhase === null || this.progress >= 1) {
      return this.toPositions.map((point) => ({ ...point }));
    }

    return this.toPositions.map((point, index) => {
      const start = Math.min(NODE_STAGGER_MAX, index * NODE_STAGGER);
      const local = clamp((this.progress - start) / (1 - start), 0, 1);
      return lerpPoint(this.fromPositions[index], point, easeInOutCubic(local));
    });
  }

  private draw(now: number, staticMode: boolean): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const { width, height } = this;
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (width <= 1 || height <= 1) return;

    const time = now / 1000;

    let yaw: number;
    let pitch: number;
    if (staticMode) {
      yaw = 0.36;
      pitch = -0.16;
    } else {
      const idleScale = this.pointerActive ? 0.45 : 1;
      const idleYaw = Math.sin(time * IDLE_YAW_SPEED) * IDLE_YAW_AMP * idleScale;
      const idlePitch =
        Math.sin(time * IDLE_PITCH_SPEED + 1.3) * IDLE_PITCH_AMP * idleScale;
      const yawDev = clamp(
        this.pointer.x * MAX_TILT_RAD + idleYaw,
        -MAX_TILT_RAD,
        MAX_TILT_RAD,
      );
      const pitchDev = clamp(
        this.pointer.y * MAX_TILT_RAD + idlePitch,
        -MAX_TILT_RAD,
        MAX_TILT_RAD,
      );
      yaw = NEUTRAL_YAW + yawDev;
      pitch = NEUTRAL_PITCH + pitchDev;
    }

    this.baseScale = Math.min(width / SCENE_SCALE_X, height / SCENE_SCALE_Y);
    const centerX = width / 2;
    // En móviles bajos subimos la escena para no rozar el bloque de texto.
    const centerFraction =
      height < 720 && width < 640 ? 0.37 : SCENE_CENTER_Y;
    const centerY = height * centerFraction;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const parallaxX = staticMode ? 0 : this.pointer.x * PARALLAX_PX;
    const parallaxY = staticMode ? 0 : this.pointer.y * PARALLAX_PX;

    const project = (point: Vec3): ProjectedPoint => {
      const x1 = point.x * cosY + point.z * sinY;
      const z1 = -point.x * sinY + point.z * cosY;
      const y2 = point.y * cosP - z1 * sinP;
      const z2 = point.y * sinP + z1 * cosP;
      const persp = CAMERA_DISTANCE / (CAMERA_DISTANCE + z2);
      const fog = clamp((z2 - FOG_NEAR) / (FOG_FAR - FOG_NEAR), 0, 1);
      return {
        x: x1 * this.baseScale * persp,
        y: -y2 * this.baseScale * persp,
        z: z2,
        persp,
        fog,
      };
    };

    const positions = this.currentPositions();
    const projected = positions.map(project);

    // Centrado óptico: la rotación y la perspectiva desplazan la figura, así
    // que se centra la caja envolvente proyectada (sin parallax) en pantalla.
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of projected) {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    }
    const shiftX = centerX - (minX + maxX) / 2;
    const shiftY = centerY - (minY + maxY) / 2;
    for (const p of projected) {
      p.x += shiftX + parallaxX * p.persp;
      p.y += shiftY + parallaxY * p.persp;
    }

    // Unión de aristas de origen y destino: las que cambian se reconectan.
    const edges = new Map<
      string,
      { u: number; v: number; from: number; to: number }
    >();
    const addEdges = (phase: SpecimenPhase, slot: 'from' | 'to'): void => {
      for (const [u, v] of EDGES[phase]) {
        const key = edgeKey(u, v);
        const entry = edges.get(key) ?? { u, v, from: 0, to: 0 };
        entry[slot] = 1;
        edges.set(key, entry);
      }
    };

    if (this.prevPhase) addEdges(this.prevPhase, 'from');
    addEdges(this.phase, 'to');

    const transitioning = this.prevPhase !== null;
    const progress = clamp(this.progress, 0, 1);

    const orderedEdges = Array.from(edges.values())
      .map((edge) => {
        const a = projected[edge.u];
        const b = projected[edge.v];
        return {
          ...edge,
          a,
          b,
          depth: (a.z + b.z) / 2,
          persp: (a.persp + b.persp) / 2,
          fog: (a.fog + b.fog) / 2,
        };
      })
      .sort((a, b) => b.depth - a.depth);

    ctx.lineCap = 'round';
    ctx.setLineDash(EDGE_DASH);
    const edgeCount = orderedEdges.length;
    for (let index = 0; index < edgeCount; index++) {
      const edge = orderedEdges[index];
      const persistent = edge.from === 1 && edge.to === 1;
      let drawn = 1;
      if (transitioning && !persistent) {
        const start = Math.min(EDGE_STAGGER_MAX, index * EDGE_STAGGER);
        const local = clamp((progress - start) / (1 - start), 0, 1);
        const easedEdge = easeInOutCubic(local);
        drawn = edge.to === 1 ? easedEdge : 1 - easedEdge;
      }
      if (drawn <= 0.005) continue;

      const endX = edge.a.x + (edge.b.x - edge.a.x) * drawn;
      const endY = edge.a.y + (edge.b.y - edge.a.y) * drawn;

      ctx.globalAlpha = (0.9 - edge.fog * 0.4) * 0.52;
      ctx.strokeStyle = mixColor(this.palette.specimenEdge, this.palette.specimenFog, edge.fog * 0.4);
      ctx.lineWidth = Math.max(0.9, 1.25 * edge.persp);
      ctx.beginPath();
      ctx.moveTo(edge.a.x, edge.a.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const nodeRadius = Math.max(
      NODE_RADIUS_MIN,
      Math.min(this.baseScale * NODE_RADIUS_SCALE, height * NODE_RADIUS_MAX_H),
    );
    const orderedNodes = projected
      .map((point, index) => ({ point, index }))
      .sort((a, b) => b.point.z - a.point.z);

    const core = this.coreSprite;
    const haze = this.hazeSprite;

    for (const { point } of orderedNodes) {
      const radius = Math.max(8, nodeRadius * point.persp);
      // Mancha discreta: ni protagonista ni contraste sobre el título.
      const opacity = clamp(0.27 - point.fog * 0.12, 0.14, 0.27);
      // Nodos lejanos: más pequeños, más tenues y con blur mayor; crossfade
      // entre sprites para que el cambio de profundidad no haga "pop".
      const hazeMix = smoothstep(0.35, 0.75, point.fog);
      const size = radius * 2;

      if (core && haze) {
        if (hazeMix < 1) {
          ctx.globalAlpha = opacity * (1 - hazeMix);
          ctx.drawImage(
            core,
            point.x - size / 2,
            point.y - size / 2,
            size,
            size,
          );
        }
        if (hazeMix > 0) {
          const hazeSize = size * 1.18;
          ctx.globalAlpha = opacity * hazeMix * 0.85;
          ctx.drawImage(
            haze,
            point.x - hazeSize / 2,
            point.y - hazeSize / 2,
            hazeSize,
            hazeSize,
          );
        }
      } else if (core || haze) {
        const sprite = (core ?? haze) as HTMLCanvasElement;
        ctx.globalAlpha = opacity;
        ctx.drawImage(
          sprite,
          point.x - size / 2,
          point.y - size / 2,
          size,
          size,
        );
      } else {
        // Fallback sin sprites (entornos sin canvas offscreen): mancha plana.
        ctx.globalAlpha = opacity * 0.5;
        ctx.beginPath();
        ctx.arc(point.x, point.y, radius * 0.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.palette.specimenBloom}, 0.5)`;
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
  }
}
