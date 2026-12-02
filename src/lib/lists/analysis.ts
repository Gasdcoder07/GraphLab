import type { ListVariant, ListView } from './types';
import { isCircular, isDoubly } from './types';
import { msg, type Msg } from '../msg';

export interface ComplexityRow {
  label: Msg;
  cost: string;
}

export interface ListAnalysis {
  /** Nodos encadenados. */
  n: number;
  /** Punteros no nulos entre nodos (next y prev). */
  links: number;
  head: string;
  tail: string;
  complexity: ComplexityRow[];
}

/** Costes asintóticos de la variante (con puntero tail). */
export function complexityOf(variant: ListVariant): ComplexityRow[] {
  const doubly = isDoubly(variant);
  return [
    { label: msg('cxAccess'), cost: 'O(n)' },
    { label: msg('cxInsertHead'), cost: 'O(1)' },
    { label: msg('cxInsertTail'), cost: 'O(1)' },
    { label: msg('cxRemoveLast'), cost: doubly ? 'O(1)' : 'O(n)' },
    { label: msg('cxBack'), cost: doubly ? 'O(1)' : 'O(n)' },
  ];
}

export function analyzeList(view: ListView): ListAnalysis {
  let links = 0;
  for (const id of view.order) {
    const node = view.nodes[id];
    if (node.next !== null) links += 1;
    if (node.prev !== null) links += 1;
  }
  const text = (id: number | null) => (id === null || !view.nodes[id] ? 'NULL' : String(view.nodes[id].value));
  return {
    n: view.order.length,
    links,
    head: text(view.head),
    tail: text(view.tail),
    complexity: complexityOf(view.variant),
  };
}

/** Número de punteros por nodo de la variante. */
export const pointersPerNode = (variant: ListVariant): number => (isDoubly(variant) ? 2 : 1);

/** Notación lineal de la lista: `head → 3 → 7 → NULL`, `NULL ← 3 ⇄ 7 → NULL`, `… → (head)`. */
export function notationOf(view: ListView): string {
  if (view.order.length === 0) return 'head → NULL';
  const values = view.order.map((id) => String(view.nodes[id].value));
  const doubly = isDoubly(view.variant);
  const circular = isCircular(view.variant);
  const body = values.join(doubly ? ' ⇄ ' : ' → ');
  if (circular) return doubly ? `(tail) ⇄ ${body} ⇄ (head)` : `head → ${body} → (head)`;
  return doubly ? `NULL ← ${body} → NULL` : `head → ${body} → NULL`;
}
