import type { ListView, NodeId } from './types';
import { isCircular, isDoubly } from './types';
import { msg, type Msg } from '../msg';

/** Dirección de memoria simulada y estable por nodo (no depende de la posición). */
export function addressOf(id: NodeId): string {
  return `0x${(0x100 + id * 0x10).toString(16).toUpperCase()}`;
}

export interface Visit {
  id: NodeId;
  text: string;
}

/** Recorrido hacia adelante (head → tail siguiendo next). */
export function forwardTraversal(view: ListView): Visit[] {
  return view.order.map((id) => ({ id, text: String(view.nodes[id].value) }));
}

/** Recorrido hacia atrás desde tail siguiendo prev; `null` si la variante no guarda prev. */
export function backwardTraversal(view: ListView): Visit[] | null {
  if (!isDoubly(view.variant)) return null;
  const out: Visit[] = [];
  const seen = new Set<NodeId>();
  let current = view.tail;
  while (current !== null && !seen.has(current) && view.nodes[current]) {
    seen.add(current);
    out.push({ id: current, text: String(view.nodes[current].value) });
    current = view.nodes[current].prev;
  }
  return out;
}

export interface MemoryRow {
  id: NodeId;
  address: string;
  value: number;
  next: string;
  prev: string | null;
  tags: string[];
}

/** Tabla de memoria: una fila por nodo, en orden de la cadena. */
export function memoryTable(view: ListView): MemoryRow[] {
  const doubly = isDoubly(view.variant);
  const ref = (id: NodeId | null) => (id === null ? 'NULL' : addressOf(id));
  return view.order.map((id) => {
    const node = view.nodes[id];
    const tags: string[] = [];
    if (view.head === id) tags.push('head');
    if (view.tail === id) tags.push('tail');
    return {
      id,
      address: addressOf(id),
      value: node.value,
      next: ref(node.next),
      prev: doubly ? ref(node.prev) : null,
      tags,
    };
  });
}

export const circularNote = (view: ListView): Msg | null =>
  isCircular(view.variant) ? msg('listCircularNote') : null;
