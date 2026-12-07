import { describe, expect, it } from 'vitest';
import { DICTIONARIES } from '../../i18n';
import { layoutHash } from '../../lib/hash/layout';
import { fromKeys } from '../../lib/hash/ops';
import { keysOf, toView } from '../../lib/hash/trace';
import { formatMsg } from '../../lib/msg';
import { createInitialHashState, hashReducer } from '../../state/hashReducer';

describe('hashReducer', () => {
  it('inserta, guarda historial y deshace', () => {
    let state = createInitialHashState();
    const before = keysOf(state.models.chaining);
    state = hashReducer(state, { type: 'RUN_OP', op: 'insert', key: 99 });
    expect(keysOf(state.models.chaining)).toContain(99);
    expect(state.history.chaining).toHaveLength(1);
    expect(state.trace?.steps.length).toBeGreaterThan(1);
    state = hashReducer(state, { type: 'UNDO' });
    expect(keysOf(state.models.chaining)).toEqual(before);
    expect(state.trace).toBeNull();
  });

  it('buscar, duplicados y errores no añaden historial', () => {
    let state = createInitialHashState();
    state = hashReducer(state, { type: 'RUN_OP', op: 'search', key: 33 });
    expect(state.history.chaining).toHaveLength(0);
    expect(state.trace?.steps.at(-1)?.kind).toBe('found');
    state = hashReducer(state, { type: 'RUN_OP', op: 'insert', key: 33 });
    expect(state.history.chaining).toHaveLength(0);
    state = hashReducer(state, { type: 'CLEAR' });
    state = hashReducer(state, { type: 'RUN_OP', op: 'remove', key: 1 });
    expect(state.history.chaining).toHaveLength(1);
    expect(state.notice && formatMsg(DICTIONARIES.es.lib, state.notice)).toMatch(/vacía/);
  });

  it('cada variante conserva su tabla', () => {
    let state = createInitialHashState();
    state = hashReducer(state, { type: 'CLEAR' });
    state = hashReducer(state, { type: 'SET_VARIANT', variant: 'linear' });
    expect(state.models.linear.size).toBeGreaterThan(0);
    state = hashReducer(state, { type: 'SET_VARIANT', variant: 'chaining' });
    expect(state.models.chaining.size).toBe(0);
  });

  it('la semilla usa la capacidad del panel', () => {
    let state = createInitialHashState();
    state = hashReducer(state, { type: 'SET_VARIANT', variant: 'double' });
    state = hashReducer(state, { type: 'SET_PARAM', key: 'm', value: 7 });
    state = hashReducer(state, { type: 'LOAD_SEED', kind: 'collisions' });
    expect(state.models.double.m).toBe(7);
    expect(state.models.double.size).toBe(6);
  });

  it('redimensionar es una operación con traza y se puede deshacer', () => {
    let state = createInitialHashState();
    state = hashReducer(state, { type: 'RUN_OP', op: 'resize' });
    expect(state.models.chaining.m).toBe(23);
    expect(state.trace?.steps.some((s) => s.kind === 'move')).toBe(true);
    state = hashReducer(state, { type: 'UNDO' });
    expect(state.models.chaining.m).toBe(11);
  });
});

describe('layoutHash', () => {
  it('coloca las casillas dentro del lienzo', () => {
    const view = toView(fromKeys('linear', 23, [1, 2, 3]));
    const geo = layoutHash(view, 600, 400);
    expect(geo.slots).toHaveLength(23);
    for (const p of geo.slots) {
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(600);
      expect(p.y).toBeLessThan(400);
    }
  });

  it('parte la fila cuando no cabe', () => {
    const view = toView(fromKeys('linear', 47, [1]));
    expect(layoutHash(view, 640, 600).rows).toBeGreaterThan(1);
  });

  it('las cadenas cuelgan bajo su cubeta', () => {
    const view = toView(fromKeys('chaining', 11, [0, 11, 22]));
    const geo = layoutHash(view, 900, 500);
    expect(geo.entry(0, 0).x).toBe(geo.slots[0].x);
    expect(geo.entry(0, 2).y).toBeGreaterThan(geo.entry(0, 1).y);
    expect(geo.entry(0, 2).y).toBeLessThan(500);
  });
});
