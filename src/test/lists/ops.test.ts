import { describe, expect, it } from 'vitest';
import { checkList } from '../../lib/lists/checks';
import {
  emptyList,
  fromValues,
  insertAt,
  insertHead,
  insertTail,
  removeAt,
  removeValue,
  reverse,
  search,
  valuesOf,
} from '../../lib/lists/ops';
import { mulberry32 } from '../../lib/trees/seeds';
import { toView } from '../../lib/lists/trace';
import type { ListResult, ListVariant } from '../../lib/lists/types';
import { MAX_NODES } from '../../lib/lists/types';
import { formatMsg, MsgError } from '../../lib/msg';
import { DICTIONARIES } from '../../i18n';

/** Texto en español del MsgError que lanza `fn`. */
function errorText(fn: () => unknown): string {
  try {
    fn();
  } catch (error) {
    if (error instanceof MsgError) return formatMsg(DICTIONARIES.es.lib, error.msg);
    throw error;
  }
  return '';
}

const VARIANTS: ListVariant[] = ['singly', 'doubly', 'circular', 'circularDoubly'];

function expectConsistent(result: ListResult) {
  const last = result.steps[result.steps.length - 1];
  expect(last.view).toEqual(toView(result.model));
  expect(checkList(result.model).checks.filter((c) => !c.ok)).toEqual([]);
}

describe.each(VARIANTS)('operaciones sobre %s', (variant) => {
  const base = () => fromValues(variant, [1, 2, 3]);

  it('inserta al inicio, al final y en posición', () => {
    const a = insertHead(base(), 0);
    expect(valuesOf(a.model)).toEqual([0, 1, 2, 3]);
    expectConsistent(a);
    const b = insertTail(base(), 4);
    expect(valuesOf(b.model)).toEqual([1, 2, 3, 4]);
    expectConsistent(b);
    const c = insertAt(base(), 2, 9);
    expect(valuesOf(c.model)).toEqual([1, 2, 9, 3]);
    expect(c.stats.hops).toBe(1);
    expectConsistent(c);
  });

  it('inserta en una lista vacía', () => {
    for (const op of [insertHead, insertTail] as const) {
      const result = op(emptyList(variant), 5);
      expect(valuesOf(result.model)).toEqual([5]);
      expectConsistent(result);
    }
  });

  it('busca sin modificar el modelo', () => {
    const model = base();
    const hit = search(model, 3);
    expect(hit.model).toBe(model);
    expect(hit.steps.at(-1)?.kind).toBe('found');
    expect(hit.stats.comparisons).toBe(3);
    const miss = search(model, 7);
    expect(miss.model).toBe(model);
    expect(miss.steps.at(-1)?.kind).toBe('notFound');
    expect(miss.stats.comparisons).toBe(3);
  });

  it('elimina por valor y por posición (inicio, medio y final)', () => {
    for (const [value, rest] of [
      [1, [2, 3]],
      [2, [1, 3]],
      [3, [1, 2]],
    ] as const) {
      const result = removeValue(base(), value);
      expect(valuesOf(result.model)).toEqual(rest);
      expectConsistent(result);
    }
    for (const [index, rest] of [
      [0, [2, 3]],
      [1, [1, 3]],
      [2, [1, 2]],
    ] as const) {
      const result = removeAt(base(), index);
      expect(valuesOf(result.model)).toEqual(rest);
      expectConsistent(result);
    }
    const single = removeAt(fromValues(variant, [8]), 0);
    expect(single.model.head).toBeNull();
    expectConsistent(single);
  });

  it('eliminar un valor ausente no cambia la lista', () => {
    const model = base();
    expect(removeValue(model, 42).model).toBe(model);
  });

  it('invierte y vuelve al original al invertir dos veces', () => {
    const once = reverse(fromValues(variant, [1, 2, 3, 4]));
    expect(valuesOf(once.model)).toEqual([4, 3, 2, 1]);
    expectConsistent(once);
    const twice = reverse(once.model);
    expect(valuesOf(twice.model)).toEqual([1, 2, 3, 4]);
    expectConsistent(twice);
  });

  it('no muta el modelo de entrada', () => {
    const model = base();
    const snapshot = JSON.stringify(model);
    insertAt(model, 1, 5);
    removeAt(model, 1);
    reverse(model);
    expect(JSON.stringify(model)).toBe(snapshot);
  });

  it('valida rangos y capacidad', () => {
    expect(errorText(() => insertAt(base(), 4, 1))).toMatch(/entre 0 y 3/);
    expect(errorText(() => removeAt(base(), 3))).toMatch(/entre 0 y 2/);
    expect(errorText(() => removeValue(emptyList(variant), 1))).toMatch(/vacía/);
    const full = fromValues(variant, Array.from({ length: MAX_NODES }, (_, i) => i));
    expect(errorText(() => insertTail(full, 99))).toMatch(/como máximo/);
  });

  it('mantiene los invariantes tras secuencias aleatorias', () => {
    const rand = mulberry32(7);
    let model = emptyList(variant);
    for (let i = 0; i < 200; i++) {
      const r = rand();
      const value = Math.floor(rand() * 20);
      let result: ListResult | null = null;
      if (r < 0.2 && model.size < MAX_NODES) result = insertHead(model, value);
      else if (r < 0.4 && model.size < MAX_NODES) result = insertTail(model, value);
      else if (r < 0.55 && model.size < MAX_NODES) result = insertAt(model, Math.floor(rand() * (model.size + 1)), value);
      else if (r < 0.7 && model.size > 0) result = removeAt(model, Math.floor(rand() * model.size));
      else if (r < 0.85 && model.size > 0) result = removeValue(model, value);
      else result = reverse(model);
      if (!result) continue;
      expectConsistent(result);
      model = result.model;
    }
  });
});

describe('traza', () => {
  it('el nodo nuevo queda suelto hasta enlazarse', () => {
    const result = insertAt(fromValues('singly', [1, 2, 3]), 1, 9);
    const create = result.steps.find((s) => s.kind === 'create');
    expect(create?.view.detached?.at).toBe(0.5);
    expect(create?.view.order).toHaveLength(3);
  });

  it('invertir conserva las casillas hasta el último paso', () => {
    const model = fromValues('doubly', [1, 2, 3]);
    const result = reverse(model);
    const order = toView(model).order;
    for (const step of result.steps.slice(0, -1)) expect(step.view.order).toEqual(order);
    expect(result.steps.at(-1)?.view.order).toEqual([...order].reverse());
  });

  it('el puntero tail evita el recorrido al insertar al final', () => {
    const result = insertTail(fromValues('singly', [1, 2, 3, 4, 5]), 6);
    expect(result.stats.hops).toBe(0);
  });
});
