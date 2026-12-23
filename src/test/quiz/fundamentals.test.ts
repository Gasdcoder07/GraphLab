import { describe, expect, it } from 'vitest';
import {
  dominantGrowth,
  dynamicPushes,
  fundamentalsBank,
  GROWTH,
  polyText,
  type AddressParams,
  type DominantParams,
  type GrowthParams,
  type LoopParams,
  type ShiftParams,
} from '../../lib/quiz/banks/fundamentals';
import { arrayPush, emptyArray } from '../../lib/stacks/arrayOps';
import { MAX_STACK_CAPACITY } from '../../lib/stacks/types';
import type { ParamDef } from '../../lib/quiz/types';
import { mulberry32 } from '../../lib/trees/seeds';

const def = (id: string) => fundamentalsBank.questions.find((q) => q.id === id) as ParamDef;
const SEEDS = 200;

describe('quiz: las paramétricas de fundamentals coinciden con un cálculo independiente', () => {
  it('fp-loop cuenta las vueltas ejecutando el doble bucle', () => {
    const q = def('fp-loop');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as LoopParams;
      let count = 0;
      for (let i = 0; i < p.n; i += 1) {
        const from = p.kind === 'rect' ? 0 : i + 1;
        const to = p.kind === 'rect' ? p.m : p.n;
        for (let j = from; j < to; j += 1) count += 1;
      }
      expect(q.solve(p)).toBe(String(count));
    }
  });

  it('fp-dominant elige el orden mayor aunque tenga el coeficiente menor', () => {
    const q = def('fp-dominant');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as DominantParams;
      expect(new Set(p.terms.map((t) => t.growth)).size).toBe(3);
      const top = p.terms.reduce((a, b) => (GROWTH.indexOf(b.growth) > GROWTH.indexOf(a.growth) ? b : a));
      expect(q.solve(p)).toBe(`O(${top.growth})`);
      expect(dominantGrowth(p.terms)).toBe(top.growth);
      for (const t of p.terms) if (t !== top) expect(t.coef).toBeGreaterThan(top.coef);
      expect(polyText(p.terms)).not.toMatch(/undefined|NaN/);
    }
  });

  it('fp-address aplica base + i·s', () => {
    const q = def('fp-address');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as AddressParams;
      /* Dirección recorriendo el bloque elemento a elemento. */
      let addr = p.base;
      for (let i = 0; i < p.index; i += 1) addr += p.size;
      expect(q.solve(p)).toBe(String(addr));
    }
  });

  it('fp-shift cuenta los desplazamientos de abrir hueco en el arreglo', () => {
    const q = def('fp-shift');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as ShiftParams;
      expect(p.values.length).toBeLessThan(p.m);
      const a: (number | null)[] = [...p.values, ...Array.from({ length: p.m - p.values.length }, () => null)];
      let moves = 0;
      for (let j = p.values.length - 1; j >= p.index; j -= 1) {
        a[j + 1] = a[j];
        moves += 1;
      }
      a[p.index] = 0;
      expect(a.slice(p.index + 1, p.values.length + 1)).toEqual(p.values.slice(p.index));
      expect(q.solve(p)).toBe(String(moves));
    }
  });

  it('dynamicPushes coincide con arrayPush de lib/stacks (capacidad y copias)', () => {
    for (const initial of [1, 2, 4]) {
      let model = emptyArray(initial);
      let copies = 0;
      for (let n = 1; ; n += 1) {
        const next = dynamicPushes(initial, n);
        if (next.capacity > MAX_STACK_CAPACITY) break;
        const r = arrayPush(model, n);
        model = r.array;
        copies += r.stats.copies;
        expect(model.cells.length, `${initial}/${n}`).toBe(next.capacity);
        expect(copies, `${initial}/${n}`).toBe(next.copies);
      }
    }
  });

  it('fp-capacity y fp-copies: la capacidad es la menor ×2 que cabe y las copias suman menos de 2n', () => {
    for (const id of ['fp-capacity', 'fp-copies']) {
      const q = def(id);
      for (let seed = 0; seed < SEEDS; seed += 1) {
        const p = q.generate(mulberry32(seed)) as GrowthParams;
        let capacity = p.initial;
        while (capacity < p.n) capacity *= 2;
        const r = dynamicPushes(p.initial, p.n);
        expect(r.capacity).toBe(capacity);
        /* Copias = suma de las capacidades que se llenaron. */
        let copies = 0;
        for (let c = p.initial; c < capacity; c *= 2) copies += c;
        expect(r.copies).toBe(copies);
        expect(r.copies).toBeLessThan(2 * p.n);
        expect(q.solve(p)).toBe(String(id === 'fp-capacity' ? capacity : copies));
      }
    }
  });

  it('verdadero/falso equilibrado y opción correcta siempre la primera', () => {
    const tf = fundamentalsBank.questions.filter((q) => q.kind === 'truefalse');
    expect(tf.filter((q) => q.kind === 'truefalse' && q.correct).length).toBe(tf.length / 2);
    for (const q of fundamentalsBank.questions) if (q.kind === 'choice') expect(q.correct).toBe(0);
  });
});
