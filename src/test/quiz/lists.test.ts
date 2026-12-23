import { describe, expect, it } from 'vitest';
import {
  chain,
  type ListCircularParams,
  type ListInsertParams,
  type ListPrevParams,
  type ListSearchParams,
  type ListValuesParams,
} from '../../lib/quiz/banks/lists';
import { QUIZ_BANKS } from '../../lib/quiz/registry';
import type { ParamDef } from '../../lib/quiz/types';
import { mulberry32 } from '../../lib/trees/seeds';

/* Las paramétricas de linked-lists, contrastadas con una resolución independiente sobre arreglos. */

describe('quiz: las paramétricas de linked-lists coinciden con lib/lists', () => {
  const def = (id: string) => QUIZ_BANKS['linked-lists']!.questions.find((q) => q.id === id) as ParamDef;
  const SEEDS = 200;

  it('lp-hops: los saltos hasta un valor son su posición desde 0', () => {
    const q = def('lp-hops');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as ListSearchParams;
      expect(q.solve(p)).toBe(String(p.values.indexOf(p.target)));
    }
  });

  it('lp-insert: el nuevo valor queda en la posición pedida', () => {
    const q = def('lp-insert');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as ListInsertParams;
      expect(p.index).toBeGreaterThan(0);
      expect(p.index).toBeLessThan(p.values.length);
      expect(p.values).not.toContain(p.value);
      const expected = [...p.values.slice(0, p.index), p.value, ...p.values.slice(p.index)];
      expect(q.solve(p)).toBe(chain(expected));
    }
  });

  it('lp-search: posición + 1 comparaciones si está, n si no', () => {
    const q = def('lp-search');
    let absent = 0;
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as ListSearchParams;
      const k = p.values.indexOf(p.target);
      if (k < 0) absent += 1;
      expect(q.solve(p)).toBe(String(k < 0 ? p.values.length : k + 1));
    }
    expect(absent).toBeGreaterThan(0);
    expect(absent).toBeLessThan(SEEDS);
  });

  it('lp-remove: desaparece solo el valor eliminado', () => {
    const q = def('lp-remove');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as ListSearchParams;
      expect(q.solve(p)).toBe(chain(p.values.filter((v) => v !== p.target)));
    }
  });

  it('lp-reverse: n reenlaces de next más head y tail', () => {
    const q = def('lp-reverse');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as ListValuesParams;
      expect(q.solve(p)).toBe(String(p.values.length + 2));
    }
  });

  it('lp-prev: prev del sucesor pasa al predecesor del eliminado', () => {
    const q = def('lp-prev');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as ListPrevParams;
      expect(p.probe).toBe(p.values[p.index + 1]);
      expect(q.solve(p)).toBe(String(p.values[p.index - 1]));
    }
  });

  it('lp-circular: la posición final es (inicio + saltos) mod n', () => {
    const q = def('lp-circular');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as ListCircularParams;
      const n = p.values.length;
      expect(p.hops).toBeGreaterThanOrEqual(n);
      expect(q.solve(p)).toBe(String(p.values[(p.values.indexOf(p.start) + p.hops) % n]));
    }
  });
});
