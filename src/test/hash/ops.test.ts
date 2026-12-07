import { describe, expect, it } from 'vitest';
import { analyzeHash, expectedProbes } from '../../lib/hash/analysis';
import { checkHash } from '../../lib/hash/checks';
import { h1, h2, nextPrime, probeAt, secondaryPrime } from '../../lib/hash/hashing';
import { parseHashKey } from '../../lib/hash/keys';
import { emptyTable, fromKeys, insert, remove, resize, search } from '../../lib/hash/ops';
import { clustersOf, probePathOf } from '../../lib/hash/representations';
import { buildHashSeed, HASH_VARIANT_IDS } from '../../lib/hash/seeds';
import { keysOf, toView } from '../../lib/hash/trace';
import type { HashModel, HashResult } from '../../lib/hash/types';
import { mulberry32 } from '../../lib/trees/seeds';

function expectConsistent(result: HashResult): void {
  const last = result.steps[result.steps.length - 1];
  expect(last.view).toEqual(toView(result.model));
  expect(checkHash(result.model).checks.filter((c) => c.id !== 'load').every((c) => c.ok)).toBe(true);
}

describe('hashing', () => {
  it('k mod m es siempre no negativo', () => {
    expect(h1(-3, 11)).toBe(8);
    expect(h1(22, 11)).toBe(0);
  });

  it('h₂ nunca es 0 y usa el primo menor que m', () => {
    expect(secondaryPrime(11)).toBe(7);
    for (let k = -30; k < 30; k += 1) expect(h2(k, 11)).toBeGreaterThan(0);
  });

  it('secuencias de sondeo', () => {
    expect(probeAt('linear', 22, 2, 11)).toBe(2);
    expect(probeAt('quadratic', 22, 3, 11)).toBe(9);
    expect(probeAt('double', 22, 1, 11)).toBe(6);
    expect(nextPrime(22)).toBe(23);
  });
});

describe('operaciones por variante', () => {
  for (const variant of HASH_VARIANT_IDS) {
    it(`${variant}: insertar, buscar y eliminar con traza coherente`, () => {
      let model: HashModel = emptyTable(variant, 11);
      for (const key of [22, 33, 44, 5, -6]) {
        const result = insert(model, key);
        expectConsistent(result);
        expect(result.steps[0].kind).toBe('hash');
        model = result.model;
      }
      expect(model.size).toBe(5);

      const dup = insert(model, 33);
      expect(dup.model).toBe(model);
      expect(dup.steps.at(-1)?.kind).toBe('found');

      expect(search(model, 44).steps.at(-1)?.kind).toBe('found');
      expect(search(model, 55).steps.at(-1)?.kind).toBe('notFound');

      const removed = remove(model, 33);
      expectConsistent(removed);
      expect(removed.model.size).toBe(4);
      expect(search(removed.model, 44).steps.at(-1)?.kind).toBe('found');
      expect(remove(removed.model, 33).model).toBe(removed.model);
    });

    it(`${variant}: el modelo de entrada no se muta`, () => {
      const model = buildHashSeed(variant, 'canonical', { n: 6, m: 11 });
      const snapshot = JSON.stringify(model);
      insert(model, 1);
      remove(model, 22);
      resize(model);
      expect(JSON.stringify(model)).toBe(snapshot);
    });

    it(`${variant}: redimensionar conserva las claves`, () => {
      const model = buildHashSeed(variant, 'canonical', { n: 6, m: 11 });
      const result = resize(model);
      expectConsistent(result);
      expect(result.model.m).toBe(23);
      expect(keysOf(result.model).sort()).toEqual(keysOf(model).sort());
      expect(result.steps.filter((s) => s.kind === 'move')).toHaveLength(model.size);
    });
  }

  it('las lápidas mantienen alcanzables las claves desplazadas', () => {
    let model = fromKeys('linear', 11, [22, 33, 44]);
    expect(model.slots[2]).toEqual({ kind: 'key', key: 44 });
    model = remove(model, 33).model;
    expect(model.slots[1]).toEqual({ kind: 'tombstone' });
    expect(model.tombstones).toBe(1);
    const found = search(model, 44);
    expect(found.steps.some((s) => s.kind === 'tombstone')).toBe(true);
    expect(found.steps.at(-1)?.kind).toBe('found');
  });

  it('insertar reutiliza la primera lápida tras descartar duplicados', () => {
    let model = fromKeys('linear', 11, [22, 33, 44]);
    model = remove(model, 33).model;
    const result = insert(model, 55);
    expectConsistent(result);
    expect(result.model.slots[1]).toEqual({ kind: 'key', key: 55 });
    expect(result.model.tombstones).toBe(0);
    /* Sigue sondeando hasta la casilla vacía 3. */
    expect(result.steps.at(-1)?.probes).toEqual([0, 1, 2, 3]);
  });

  it('el sondeo cuadrático puede no encontrar hueco con α > 0,5', () => {
    const model = fromKeys('quadratic', 7, [0, 1, 2, 4]);
    /* 7: h = 0, sondea 0, 1, 4, 2, 2, 4, 1 → todas ocupadas aunque 3, 5 y 6 están libres. */
    const result = insert(model, 7);
    expect(result.model).toBe(model);
    expect(result.steps.at(-1)?.kind).toBe('full');
  });

  it('redimensionar descarta lápidas', () => {
    let model = fromKeys('double', 11, [22, 33, 44]);
    model = remove(model, 22).model;
    const result = resize(model);
    expect(result.model.tombstones).toBe(0);
    expect(result.model.slots.every((s) => s.kind !== 'tombstone')).toBe(true);
  });

  it('una tabla abierta llena rechaza la inserción', () => {
    const model = fromKeys('linear', 5, [1, 2, 3, 4, 5]);
    expect(() => insert(model, 6)).toThrow();
  });

  it('operaciones aleatorias mantienen los invariantes', () => {
    for (const variant of HASH_VARIANT_IDS) {
      const rand = mulberry32(11);
      let model = emptyTable(variant, 13);
      for (let i = 0; i < 120; i += 1) {
        const key = Math.floor(rand() * 60) - 20;
        const r = rand();
        const result =
          r < 0.55 && model.size < 12 ? insert(model, key) : r < 0.85 && model.size > 0 ? remove(model, key) : search(model, key);
        expectConsistent(result);
        model = result.model;
      }
    }
  });
});

describe('análisis', () => {
  it('factor de carga y clústeres', () => {
    const model = fromKeys('linear', 11, [22, 33, 44, 5, 16]);
    const analysis = analyzeHash(toView(model));
    expect(analysis.n).toBe(5);
    expect(analysis.alpha).toBeCloseTo(5 / 11);
    expect(analysis.longest).toBe(3);
    expect(clustersOf(model.slots)).toEqual([
      { start: 0, length: 3 },
      { start: 5, length: 2 },
    ]);
    expect(probePathOf(model, 44)).toEqual([0, 1, 2]);
    expect(analysis.measuredHit).toBeCloseTo((1 + 2 + 3 + 1 + 2) / 5);
  });

  it('marca la tabla sobrecargada', () => {
    const model = fromKeys('quadratic', 7, [1, 2, 3, 4]);
    expect(analyzeHash(toView(model)).overloaded).toBe(true);
    expect(checkHash(model).checks.find((c) => c.id === 'load')?.ok).toBe(false);
  });

  it('costes esperados de Knuth', () => {
    expect(expectedProbes('chaining', 1).hit).toBe(1.5);
    expect(expectedProbes('linear', 0.5).miss).toBe(2.5);
    expect(expectedProbes('double', 1).hit).toBeNull();
  });
});

describe('claves', () => {
  it('valida enteros en rango', () => {
    expect(parseHashKey(' 42 ')).toEqual({ ok: true, value: 42 });
    expect(parseHashKey('-999').ok).toBe(true);
    expect(parseHashKey('1000').ok).toBe(false);
    expect(parseHashKey('a').ok).toBe(false);
  });
});
