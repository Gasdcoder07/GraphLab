/*
 * Piezas de dibujo compartidas por los lienzos de GRAFO/LAB y ÁRBOL/LAB:
 * esfera sombreada, fondo con retícula, muelle gelatinoso y pulso de recorrido.
 */

import type { CanvasPalette } from './canvasPalette';

export const PULSE_RADIUS = 2;
export const PULSE_SPEED_PX_PER_MS = 0.09;

/*
 * Feedback gelatinoso al manipular un nodo: muelles amortiguados sobre la
 * escala y el estiramiento. Subamortiguados para un rebote leve, no elástico.
 */
export const JELLY_STIFFNESS = 320;
export const JELLY_DAMPING = 15;
const JELLY_GRAB_SCALE = 1.07;
const JELLY_MAX_STRETCH = 0.12;
const JELLY_SPEED_FOR_MAX = 1400; // px/s que producen el estiramiento máximo
export const JELLY_REST_EPSILON = 0.0005;

export interface JellyState {
  lastX: number;
  lastY: number;
  speed: number;
  angle: number;
  scale: number;
  scaleVelocity: number;
  stretch: number;
  stretchVelocity: number;
}

export function createJelly(x: number, y: number): JellyState {
  return {
    lastX: x,
    lastY: y,
    speed: 0,
    angle: 0,
    scale: 1,
    scaleVelocity: 0,
    stretch: 0,
    stretchVelocity: 0,
  };
}

/**
 * Integra un paso del muelle (Euler semi-implícito) para un nodo en (x, y).
 * Devuelve true cuando el nodo ya está en reposo y puede descartarse.
 */
export function stepJelly(
  state: JellyState,
  dragging: boolean,
  x: number,
  y: number,
  dt: number,
): boolean {
  const dx = x - state.lastX;
  const dy = y - state.lastY;
  state.lastX = x;
  state.lastY = y;
  const instantSpeed = dragging ? Math.hypot(dx, dy) / dt : 0;
  // Suavizado exponencial de la velocidad para evitar tirones.
  state.speed += (instantSpeed - state.speed) * Math.min(1, dt * 14);
  if (dragging && Math.hypot(dx, dy) > 0.5) {
    state.angle = Math.atan2(dy, dx);
  }

  const scaleTarget = dragging ? JELLY_GRAB_SCALE : 1;
  const stretchTarget = dragging
    ? Math.min(1, state.speed / JELLY_SPEED_FOR_MAX) * JELLY_MAX_STRETCH
    : 0;

  state.scaleVelocity +=
    (JELLY_STIFFNESS * (scaleTarget - state.scale) -
      JELLY_DAMPING * state.scaleVelocity) *
    dt;
  state.scale += state.scaleVelocity * dt;

  state.stretchVelocity +=
    (JELLY_STIFFNESS * (stretchTarget - state.stretch) -
      JELLY_DAMPING * state.stretchVelocity) *
    dt;
  state.stretch += state.stretchVelocity * dt;

  return (
    !dragging &&
    Math.abs(state.scale - 1) < JELLY_REST_EPSILON &&
    Math.abs(state.scaleVelocity) < JELLY_REST_EPSILON * 10 &&
    Math.abs(state.stretch) < JELLY_REST_EPSILON &&
    Math.abs(state.stretchVelocity) < JELLY_REST_EPSILON * 10
  );
}

/** Aplica la deformación gelatinosa centrada en (x, y) al contexto. */
export function applyJelly(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  state: JellyState | undefined,
): void {
  if (!state) return;
  // Conserva aproximadamente el área: se estira en la dirección del
  // movimiento y se estrecha en la perpendicular.
  const along = state.scale * (1 + state.stretch);
  const across = state.scale * (1 - state.stretch * 0.6);
  ctx.translate(x, y);
  ctx.rotate(state.angle);
  ctx.scale(along, across);
  ctx.rotate(-state.angle);
  ctx.translate(-x, -y);
}

export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

/**
 * Esfera con sombreado continuo (degradado radial) en la paleta del tema.
 *
 * La luz viene de la esquina superior izquierda; el relieve se lee como un
 * objeto 3D minimalista sin tramado. `dark` produce la variante oscura
 * (nodo negro de rojo-negro).
 */
export function drawShadedSphere(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  palette: CanvasPalette,
  dark = false,
): void {
  const gradient = ctx.createRadialGradient(
    x - radius * 0.35,
    y - radius * 0.4,
    radius * 0.1,
    x,
    y,
    radius,
  );
  if (dark) {
    gradient.addColorStop(0, palette.sphereDark0);
    gradient.addColorStop(0.55, palette.sphereDark1);
    gradient.addColorStop(1, palette.sphereDark2);
  } else {
    gradient.addColorStop(0, palette.sphere0);
    gradient.addColorStop(0.55, palette.sphere1);
    gradient.addColorStop(1, palette.sphere2);
  }

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = dark ? palette.rimOnDark : palette.rim;
  ctx.stroke();
  ctx.restore();
}

/** Fondo liso: viñeta radial suave y retícula de puntos, sin tramado. */
export function buildDotGridBackground(w: number, h: number, palette: CanvasPalette): HTMLCanvasElement {
  const width = Math.max(1, Math.round(w));
  const height = Math.max(1, Math.round(h));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = palette.surface;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(
    width * 0.5,
    height * 0.32,
    0,
    width * 0.5,
    height * 0.32,
    Math.max(width, height) * 0.62,
  );
  glow.addColorStop(0, palette.glow);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = palette.grid;
  for (let x = 14; x < width; x += 24) {
    for (let y = 14; y < height; y += 24) {
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return canvas;
}

/** Recorre una polilínea de segmentos y devuelve el punto a `traveled` px (cíclico). */
export function pointAlongSegments(
  segments: { ax: number; ay: number; bx: number; by: number }[],
  traveled: number,
): { index: number; x: number; y: number } | null {
  const lengths = segments.map((s) => Math.hypot(s.bx - s.ax, s.by - s.ay));
  const total = lengths.reduce((sum, l) => sum + l, 0);
  if (total <= 0) return null;
  let rest = traveled % total;
  for (let i = 0; i < segments.length; i++) {
    const length = lengths[i];
    if (length <= 0) continue;
    if (rest < length) {
      const t = rest / length;
      const s = segments[i];
      return { index: i, x: s.ax + (s.bx - s.ax) * t, y: s.ay + (s.by - s.ay) * t };
    }
    rest -= length;
  }
  return null;
}
