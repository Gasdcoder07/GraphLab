import type { HashView } from './types';
import { isOpen } from './types';

/*
 * Disposición en píxeles del lienzo de HASH/LAB (DESIGN.md Parte X): una fila
 * de casillas (cubetas) con el índice debajo, espacio encima para los arcos
 * de sondeo y, en encadenamiento, las cadenas colgando hacia abajo. Si no
 * cabe, la escala baja y luego la fila se parte (solo direccionamiento abierto).
 */

export interface Pos {
  x: number;
  y: number;
}

export interface HashGeometry {
  scale: number;
  /** Lado de la casilla. */
  cell: number;
  /** Centro de cada casilla. */
  slots: Pos[];
  rows: number;
  /** Espacio sobre cada fila para los arcos de sondeo. */
  arcRoom: number;
  /** Caja de una entrada de cadena y distancia vertical entre entradas. */
  entryW: number;
  entryH: number;
  chainStep: number;
  /** Centro de la entrada `index` de la cadena de la cubeta `slot`. */
  entry: (slot: number, index: number) => Pos;
  /** Píldoras de claves pendientes durante el rehash. */
  pending: Pos[];
}

const CELL = 46;
const GAP = 8;
const PAD_X = 28;
/** Banda superior: chip de pista y píldoras pendientes. */
const TOP = 64;
/** Banda inferior: chip de estado. */
const BOTTOM = 52;
const ARC_ROOM = 58;
const LABEL = 22;
const ROW_GAP = 14;
const ENTRY_H = 28;
const CHAIN_STEP = 44;
const PENDING_STEP = 40;
const MIN_SCALE = 0.3;

const rowWidth = (perRow: number) => perRow * CELL + (perRow - 1) * GAP;

export function layoutHash(view: HashView, width: number, height: number): HashGeometry {
  const m = view.m;
  const open = isOpen(view.variant);
  const availW = Math.max(1, width - 2 * PAD_X);
  const availH = Math.max(1, height - TOP - BOTTOM);
  const depth = open ? 0 : Math.max(0, ...view.chains.map((chain) => chain.length));

  let rows = 1;
  let scale: number;
  if (open) {
    const fit = (r: number) => {
      const perRow = Math.ceil(m / r);
      const block = r * (ARC_ROOM + CELL + LABEL) + (r - 1) * ROW_GAP;
      return Math.min(1, availW / rowWidth(perRow), availH / block);
    };
    scale = fit(1);
    for (let r = 2; r <= 4 && scale < 0.6; r += 1) {
      const candidate = fit(r);
      if (candidate > scale + 0.05) {
        scale = candidate;
        rows = r;
      }
    }
  } else {
    const block = ARC_ROOM + CELL + depth * CHAIN_STEP;
    scale = Math.min(1, availW / rowWidth(m), availH / block);
  }
  scale = Math.max(MIN_SCALE, scale);

  const s = scale;
  const cell = CELL * s;
  const gap = GAP * s;
  const arcRoom = ARC_ROOM * s;
  const perRow = Math.ceil(m / rows);
  const rowH = arcRoom + cell + LABEL * s + ROW_GAP * s;
  const blockH = open ? rows * rowH - ROW_GAP * s : arcRoom + cell + depth * CHAIN_STEP * s;
  const top = TOP + Math.max(0, (availH - blockH) / (open ? 2 : 3));

  const slots: Pos[] = [];
  for (let i = 0; i < m; i += 1) {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const inRow = Math.min(perRow, m - row * perRow);
    const left = (width - (inRow * cell + (inRow - 1) * gap)) / 2;
    slots.push({ x: left + col * (cell + gap) + cell / 2, y: top + row * rowH + arcRoom + cell / 2 });
  }

  const chainStep = CHAIN_STEP * s;
  const entryH = ENTRY_H * s;
  const entry = (slot: number, index: number): Pos => {
    const base = slots[slot] ?? { x: width / 2, y: top };
    return { x: base.x, y: base.y + cell / 2 + (index + 1) * chainStep - entryH / 2 };
  };

  const pendingCount = view.pending.length;
  const pendingStep = Math.min(PENDING_STEP, (width - 2 * PAD_X) / Math.max(1, pendingCount));
  const pendingLeft = width / 2 - ((pendingCount - 1) * pendingStep) / 2;
  const pending = view.pending.map((_, i) => ({ x: pendingLeft + i * pendingStep, y: Math.max(TOP - 8, top - 6) }));

  return { scale: s, cell, slots, rows, arcRoom, entryW: cell, entryH, chainStep, entry, pending };
}
