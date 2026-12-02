import { describe, expect, it } from 'vitest';
import { parseIndex, parseValue } from '../../lib/lists/keys';
import { layoutList } from '../../lib/lists/layout';
import { fromValues, valuesOf } from '../../lib/lists/ops';
import { toView } from '../../lib/lists/trace';
import { MAX_NODES } from '../../lib/lists/types';
import { createInitialListState, listReducer } from '../../state/listReducer';
import { formatMsg } from '../../lib/msg';
import { DICTIONARIES } from '../../i18n';

describe('listReducer', () => {
  it('inserta, guarda historial y deshace', () => {
    let state = createInitialListState();
    const before = valuesOf(state.models.singly);
    state = listReducer(state, { type: 'RUN_OP', op: 'insertHead', value: 99 });
    expect(valuesOf(state.models.singly)).toEqual([99, ...before]);
    expect(state.history.singly).toHaveLength(1);
    expect(state.trace?.steps.length).toBeGreaterThan(1);
    state = listReducer(state, { type: 'UNDO' });
    expect(valuesOf(state.models.singly)).toEqual(before);
    expect(state.trace).toBeNull();
  });

  it('buscar y los errores no añaden historial', () => {
    let state = createInitialListState();
    state = listReducer(state, { type: 'RUN_OP', op: 'search', value: 25 });
    expect(state.history.singly).toHaveLength(0);
    expect(state.trace?.steps.at(-1)?.kind).toBe('found');
    state = listReducer(state, { type: 'RUN_OP', op: 'removeAt', index: 40 });
    expect(state.history.singly).toHaveLength(0);
    expect(state.notice && formatMsg(DICTIONARIES.es.lib, state.notice)).toMatch(/posición/);
  });

  it('cada variante conserva su lista', () => {
    let state = createInitialListState();
    state = listReducer(state, { type: 'CLEAR' });
    state = listReducer(state, { type: 'SET_VARIANT', variant: 'doubly' });
    expect(state.models.doubly.size).toBeGreaterThan(0);
    state = listReducer(state, { type: 'SET_VARIANT', variant: 'singly' });
    expect(state.models.singly.size).toBe(0);
  });

  it('la semilla ordenada respeta n', () => {
    let state = createInitialListState();
    state = listReducer(state, { type: 'SET_PARAM', key: 'n', value: 4 });
    state = listReducer(state, { type: 'LOAD_SEED', kind: 'sorted' });
    expect(valuesOf(state.models.singly)).toEqual([5, 10, 15, 20]);
  });
});

describe('validación de campos', () => {
  it('valores', () => {
    expect(parseValue(' 12 ')).toEqual({ ok: true, value: 12 });
    expect(parseValue('-999').ok).toBe(true);
    expect(parseValue('1000').ok).toBe(false);
    expect(parseValue('a').ok).toBe(false);
  });

  it('posiciones', () => {
    expect(parseIndex('3')).toEqual({ ok: true, value: 3 });
    expect(parseIndex('-1').ok).toBe(false);
    expect(parseIndex('').ok).toBe(false);
  });
});

describe('layoutList', () => {
  it('cabe en el lienzo con el máximo de nodos', () => {
    const values = Array.from({ length: MAX_NODES }, (_, i) => i);
    for (const variant of ['singly', 'circularDoubly'] as const) {
      const view = toView(fromValues(variant, values));
      const geometry = layoutList(view, 760, 420);
      for (const p of Object.values(geometry.positions)) {
        expect(p.x - geometry.boxW / 2).toBeGreaterThanOrEqual(0);
        expect(p.x + geometry.boxW / 2).toBeLessThanOrEqual(760);
        expect(p.y + geometry.boxH / 2).toBeLessThanOrEqual(420);
      }
      expect(geometry.rows).toBeGreaterThan(1);
    }
  });

  it('una lista corta ocupa una sola fila centrada', () => {
    const view = toView(fromValues('singly', [1, 2, 3]));
    const geometry = layoutList(view, 900, 420);
    expect(geometry.rows).toBe(1);
    const xs = view.order.map((id) => geometry.positions[id].x);
    expect(xs[0]).toBeLessThan(xs[1]);
    expect(Math.abs((xs[0] + xs[2]) / 2 - 450)).toBeLessThan(1);
  });
});
