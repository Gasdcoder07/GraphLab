import type { ListView, NodeId } from './types';
import { isDoubly } from './types';

/*
 * Layout de LISTA/LAB en píxeles del lienzo: filas de izquierda a derecha que
 * saltan a la fila siguiente cuando no caben. Antes de saltar se reduce la
 * escala (hasta 0.5) para que toda la lista quepa sin scroll.
 */

export const LIST_LAYOUT = {
  PAD_X: 28,
  /** Hueco superior para el chip de pista. */
  PAD_TOP: 48,
  PAD_BOTTOM: 12,
  BOX_H: 34,
  DATA_CELL: 42,
  PTR_CELL: 16,
  GAP: 46,
  /** Alto de cada fila: etiquetas arriba, caja, índice/dirección y nodo suelto debajo. */
  BAND: 150,
  /** Centro de la caja respecto al inicio de la banda. */
  CENTER: 46,
  /** Desplazamiento vertical del nodo suelto (recién creado o desenlazado). */
  FLOAT_DY: 70,
} as const;

const SCALES = [1, 0.9, 0.8, 0.7, 0.6, 0.5];

export interface Pos {
  x: number;
  y: number;
}

export interface ListGeometry {
  scale: number;
  boxW: number;
  boxH: number;
  dataCell: number;
  ptrCell: number;
  gap: number;
  perRow: number;
  rows: number;
  positions: Record<NodeId, Pos>;
  /** Fila de cada nodo (el suelto toma la de su casilla). */
  rowOf: Record<NodeId, number>;
}

export function layoutList(view: ListView, width: number, height: number): ListGeometry {
  const L = LIST_LAYOUT;
  const doubly = isDoubly(view.variant);
  const detached = view.detached && view.nodes[view.detached.id] ? view.detached : null;
  const slots = Math.max(1, view.order.length, detached ? Math.ceil(detached.at) + 1 : 0);
  const availW = Math.max(1, width - 2 * L.PAD_X);
  const availH = Math.max(1, height - L.PAD_TOP - L.PAD_BOTTOM);

  let scale = SCALES[SCALES.length - 1];
  let perRow = 1;
  let rows = slots;
  for (const s of SCALES) {
    const boxW = (doubly ? 2 * L.PTR_CELL + L.DATA_CELL : L.DATA_CELL + L.PTR_CELL) * s;
    const gap = L.GAP * s;
    const fit = Math.max(1, Math.floor((availW + gap) / (boxW + gap)));
    const needRows = Math.ceil(slots / fit);
    scale = s;
    perRow = fit;
    rows = needRows;
    if (needRows * L.BAND * s <= availH) break;
  }

  const dataCell = L.DATA_CELL * scale;
  const ptrCell = L.PTR_CELL * scale;
  const boxW = doubly ? 2 * ptrCell + dataCell : dataCell + ptrCell;
  const boxH = L.BOX_H * scale;
  const gap = L.GAP * scale;
  const band = L.BAND * scale;
  const cols = Math.min(slots, perRow);
  const rowW = cols * (boxW + gap) - gap;
  const x0 = (width - rowW) / 2 + boxW / 2;
  const y0 = L.PAD_TOP + Math.max(0, (availH - rows * band) / 2) + L.CENTER * scale;
  const minX = L.PAD_X + boxW / 2;
  const maxX = Math.max(minX, width - L.PAD_X - boxW / 2);

  const place = (slot: number): { pos: Pos; row: number } => {
    const row = Math.min(rows - 1, Math.floor(Math.max(0, Math.ceil(slot)) / perRow));
    const col = slot - row * perRow;
    const x = Math.min(maxX, Math.max(minX, x0 + col * (boxW + gap)));
    return { pos: { x, y: y0 + row * band }, row };
  };

  const positions: Record<NodeId, Pos> = {};
  const rowOf: Record<NodeId, number> = {};
  view.order.forEach((id, i) => {
    const { pos, row } = place(i);
    positions[id] = pos;
    rowOf[id] = row;
  });
  if (detached) {
    const { pos, row } = place(detached.at);
    positions[detached.id] = { x: pos.x, y: pos.y + L.FLOAT_DY * scale };
    rowOf[detached.id] = row;
  }

  return { scale, boxW, boxH, dataCell, ptrCell, gap, perRow, rows, positions, rowOf };
}
