import { describe, expect, it } from 'vitest';
import { checkHeap } from '../../lib/heaps/checks';
import { build, emptyHeap, extract, insert, sort } from '../../lib/heaps/ops';
import { before, parentOf, type HeapModel } from '../../lib/heaps/types';
import {
  heapArray,
  QUEUE_EXTRACTIONS,
  type HeapArrayParams,
  type HeapBuildParams,
  type HeapIndexParams,
  type HeapInsertParams,
  type HeapSizeParams,
} from '../../lib/quiz/banks/heaps';
import { QUIZ_BANKS } from '../../lib/quiz/registry';
import type { ParamDef } from '../../lib/quiz/types';
import { mulberry32 } from '../../lib/trees/seeds';

const def = (id: string) => QUIZ_BANKS.heaps!.questions.find((q) => q.id === id) as ParamDef;
const model = (p: HeapArrayParams): HeapModel => ({ variant: p.variant, items: [...p.items], heapSize: p.items.length });
const isHeap = (m: HeapModel) => checkHeap(m).ok;
const SEEDS = 200;

describe('quiz: las paramétricas de heaps coinciden con lib/heaps', () => {
  it('los heaps generados son válidos', () => {
    for (const id of ['pp-insert', 'pp-extract', 'pp-queue', 'pp-sort']) {
      for (let seed = 0; seed < SEEDS; seed += 1) {
        const p = def(id).generate(mulberry32(seed)) as HeapArrayParams;
        expect(isHeap(model(p)), `${id} seed ${seed}`).toBe(true);
      }
    }
  });

  it('padre e hijos: el hijo de un índice tiene a ese índice como padre', () => {
    const q = def('pp-index');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as HeapIndexParams;
      const answer = Number(q.solve(p));
      if (p.rel === 'parent') expect([2 * answer + 1, 2 * answer + 2]).toContain(p.i);
      else expect(parentOf(answer)).toBe(p.i);
      if (p.rel === 'left') expect(answer % 2).toBe(1);
      if (p.rel === 'right') expect(answer % 2).toBe(0);
    }
  });

  it('insertar: coincide con insert, la clave sube y el resultado es un heap', () => {
    const q = def('pp-insert');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as HeapInsertParams;
      const result = insert(model(p), p.key);
      expect(q.solve(p)).toBe(heapArray(result.model.items));
      expect(result.stats.swaps).toBeGreaterThan(0);
      expect(isHeap(result.model)).toBe(true);
    }
  });

  it('extraer: coincide con extract y la raíz era el elemento más prioritario', () => {
    const q = def('pp-extract');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as HeapArrayParams;
      const result = extract(model(p));
      expect(q.solve(p)).toBe(heapArray(result.model.items));
      expect(isHeap(result.model)).toBe(true);
      for (const k of result.model.items) expect(before(p.variant, k, p.items[0])).toBe(false);
    }
  });

  it('Floyd: el primer nodo que se hunde es ⌊n/2⌋ − 1 y build da un heap', () => {
    const first = def('pp-first');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = first.generate(mulberry32(seed)) as HeapSizeParams;
      const values = Array.from({ length: p.n }, (_, i) => p.n - i);
      const steps = build(emptyHeap('min'), values).steps.filter((s) => s.kind === 'heapify');
      expect(Number(first.solve(p))).toBe(steps[0].pivot);
      expect(steps.at(-1)!.pivot).toBe(0);
    }
    const q = def('pp-build');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as HeapBuildParams;
      const result = build(emptyHeap(p.variant), p.values);
      expect(q.solve(p)).toBe(heapArray(result.model.items));
      expect(isHeap(result.model)).toBe(true);
      expect([...result.model.items].sort((a, b) => a - b)).toEqual([...p.values].sort((a, b) => a - b));
    }
  });

  it('cola de prioridad: las extracciones salen en orden del más prioritario', () => {
    const q = def('pp-queue');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as HeapArrayParams;
      const sorted = [...p.items].sort((a, b) => (p.variant === 'min' ? a - b : b - a));
      expect(q.solve(p)).toBe(sorted.slice(0, QUEUE_EXTRACTIONS).join(' → '));
    }
  });

  it('heapsort: la primera vuelta coincide con la traza de sort', () => {
    const q = def('pp-sort');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as HeapArrayParams;
      const { steps } = sort(model(p));
      /* Foto justo antes del segundo intercambio raíz ↔ final (o el final de la traza). */
      const passes = steps.flatMap((s, i) => (s.message.id === 'heapSortSwap' ? [i] : []));
      const snapshot = steps[passes[1] - 1].snapshot;
      expect(q.solve(p)).toBe(heapArray(snapshot.items));
      expect(snapshot.heapSize).toBe(p.items.length - 1);
    }
  });
});
