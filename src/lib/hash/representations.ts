import { h1, probeAt } from './hashing';
import type { HashVariant, Slot } from './types';
import { isOpen } from './types';

/* Datos derivados para el lienzo, el análisis y el modal de representaciones. */

interface TableLike {
  variant: HashVariant;
  m: number;
  slots: Slot[];
  chains: number[][];
}

/**
 * Secuencia de sondeo con la que una búsqueda encuentra `key`: casillas
 * visitadas desde `h(k)` hasta la suya (abierto) o `[h(k)]` (encadenamiento).
 * `null` si la clave no está o no es alcanzable.
 */
export function probePathOf(table: TableLike, key: number): number[] | null {
  if (!isOpen(table.variant)) {
    const j = h1(key, table.m);
    return table.chains[j]?.includes(key) ? [j] : null;
  }
  const path: number[] = [];
  for (let i = 0; i < table.m; i += 1) {
    const j = probeAt(table.variant, key, i, table.m);
    path.push(j);
    const slot = table.slots[j];
    if (slot.kind === 'empty') return null;
    if (slot.kind === 'key' && slot.key === key) return path;
  }
  return null;
}

/** Comparaciones de una búsqueda con éxito de `key` (sondeos o nodos de cadena). */
export function costToFind(table: TableLike, key: number): number | null {
  if (!isOpen(table.variant)) {
    const chain = table.chains[h1(key, table.m)] ?? [];
    const index = chain.indexOf(key);
    return index < 0 ? null : index + 1;
  }
  return probePathOf(table, key)?.length ?? null;
}

/** Tramos contiguos de casillas no vacías (clústeres primarios), con vuelta circular. */
export function clustersOf(slots: Slot[]): { start: number; length: number }[] {
  const m = slots.length;
  const busy = slots.map((slot) => slot.kind !== 'empty');
  if (busy.every(Boolean)) return m > 0 ? [{ start: 0, length: m }] : [];
  /* Se empieza tras una casilla vacía para no partir un clúster que da la vuelta. */
  const origin = busy.indexOf(false);
  const out: { start: number; length: number }[] = [];
  let run: { start: number; length: number } | null = null;
  for (let step = 1; step <= m; step += 1) {
    const i = (origin + step) % m;
    if (busy[i]) {
      if (run) run.length += 1;
      else run = { start: i, length: 1 };
    } else if (run) {
      out.push(run);
      run = null;
    }
  }
  if (run) out.push(run);
  return out.sort((a, b) => a.start - b.start);
}

export interface TableRow {
  index: number;
  state: 'empty' | 'key' | 'tombstone';
  /** Claves de la casilla (una en abierto, la cadena en encadenamiento). */
  keys: number[];
  /** `h(k)` de la clave (abierto) o de la cubeta. */
  home: number | null;
  /** Coste de búsqueda con éxito de la clave (abierto). */
  probes: number | null;
}

export function tableRows(table: TableLike): TableRow[] {
  return table.slots.map((slot, index) => {
    if (!isOpen(table.variant)) {
      const keys = table.chains[index] ?? [];
      return { index, state: keys.length > 0 ? 'key' : 'empty', keys, home: null, probes: null };
    }
    if (slot.kind !== 'key') return { index, state: slot.kind, keys: [], home: null, probes: null };
    return {
      index,
      state: 'key',
      keys: [slot.key],
      home: h1(slot.key, table.m),
      probes: costToFind(table, slot.key),
    };
  });
}
