import { readStored, writeStored } from '../prefs/prefs';

/*
 * Guía de uso del laboratorio (DESIGN.md Parte XV): paradas, colocación de la
 * tarjeta y recuerdo de que ya se mostró, solo en este navegador:
 * `localStorage['dslab.guide'] = { v: 1, seen: true }`.
 */

export const GUIDE_STORAGE_KEY = 'dslab.guide';
const VERSION = 1;

/** Zonas del laboratorio, en orden de recorrido; cada una se marca con `data-guide`. */
export const GUIDE_STOPS = ['context', 'operate', 'trace', 'analysis'] as const;
export type GuideStop = (typeof GUIDE_STOPS)[number];

/** Laboratorio que explica la guía: cambia la parada 1 en lecciones y la 2 en grafos. */
export interface GuideContext {
  lesson: boolean;
  graph?: boolean;
}

export type GuideCopyId = GuideStop | 'contextLesson' | 'operateGraph';

export function guideCopyId(stop: GuideStop, { lesson, graph }: GuideContext): GuideCopyId {
  if (stop === 'context' && lesson) return 'contextLesson';
  if (stop === 'operate' && graph) return 'operateGraph';
  return stop;
}

/** Vistas del laboratorio en una sola columna (≤980px, DESIGN.md VI.12). */
export type LabView = 'context' | 'lab' | 'analysis';

/** Vista que contiene la zona de cada parada. */
export function guideView(stop: GuideStop): LabView {
  return stop === 'operate' || stop === 'trace' ? 'lab' : stop;
}

/** Lectura tolerante: JSON roto o de otra versión cuenta como no vista. */
export function parseGuideSeen(raw: string | null): boolean {
  if (!raw) return false;
  try {
    const data = JSON.parse(raw) as { v?: unknown; seen?: unknown } | null;
    return data?.v === VERSION && data.seen === true;
  } catch {
    return false;
  }
}

/* Sin `localStorage`, evita repetir la guía durante la sesión. */
let seenThisSession = false;

export const loadGuideSeen = (): boolean => seenThisSession || parseGuideSeen(readStored(GUIDE_STORAGE_KEY));

export function recordGuideSeen(): void {
  seenThisSession = true;
  writeStored(GUIDE_STORAGE_KEY, JSON.stringify({ v: VERSION, seen: true }));
}

export interface GuideRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface Box {
  width: number;
  height: number;
}

export type GuidePlacement = { side: 'dock' } | { side: 'right' | 'left' | 'below' | 'above'; x: number; y: number };

/** Con una sola columna (≤980px) la tarjeta va siempre acoplada abajo. */
export const GUIDE_DOCK_WIDTH = 980;
const GAP = 12;
const MARGIN = 12;

const clamp = (value: number, max: number) => Math.max(MARGIN, Math.min(value, max));

/** Coloca la tarjeta junto a la zona: derecha, izquierda, debajo, encima o, si nada cabe, acoplada abajo. */
export function placeGuide(target: GuideRect, card: Box, viewport: Box): GuidePlacement {
  if (viewport.width <= GUIDE_DOCK_WIDTH) return { side: 'dock' };
  const maxX = viewport.width - card.width - MARGIN;
  const maxY = viewport.height - card.height - MARGIN;
  if (maxY < MARGIN) return { side: 'dock' };

  const right = target.left + target.width + GAP;
  if (right <= maxX) return { side: 'right', x: clamp(right, maxX), y: clamp(target.top, maxY) };
  const left = target.left - GAP - card.width;
  if (left >= MARGIN) return { side: 'left', x: left, y: clamp(target.top, maxY) };
  const below = target.top + target.height + GAP;
  if (below <= maxY) return { side: 'below', x: clamp(target.left, maxX), y: clamp(below, maxY) };
  const above = target.top - GAP - card.height;
  if (above >= MARGIN) return { side: 'above', x: clamp(target.left, maxX), y: clamp(above, maxY) };
  return { side: 'dock' };
}
