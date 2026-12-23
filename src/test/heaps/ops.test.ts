import { describe, expect, it } from 'vitest';
import { analyzeHeap } from '../../lib/heaps/analysis';
import { checkHeap } from '../../lib/heaps/checks';
import { parseValueList } from '../../lib/heaps/keys';
import { build, emptyHeap, extract, fromValues, insert, sort } from '../../lib/heaps/ops';
import { buildHeapSeed, HEAP_VARIANT_IDS } from '../../lib/heaps/seeds';
import { snapshotOf, toTreeView } from '../../lib/heaps/trace';
import { MAX_HEAP, type HeapModel, type HeapResult } from '../../lib/heaps/types';
import { MsgError } from '../../lib/msg';
import { mulberry32 } from '../../lib/trees/seeds';

/** El último paso de toda traza muestra el modelo resultante. */
function expectLastStepIsModel(result: HeapResult) {
  const last = result.steps[result.steps.length - 1];
  expect(last.snapshot).toEqual(snapshotOf(result.model));
}

const errorOf = (fn: () => unknown) => {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(MsgError);
    return (error as MsgError).msg.id;
  }
  throw new Error('no lanzó');
};

describe('heap: insertar y extraer', () => {
  it('insertar 1 en un min-heap de 3 elementos lo sube a la raíz con intercambios', () => {
    const m = fromValues('min', [5, 7, 9]);
    const r = insert(m, 1);
    expect(r.stats.swaps).toBeGreaterThan(0);
    expect(r.model.items[0]).toBe(1);
    expectLastStepIsModel(r);
    expect(r.steps.some((s) => s.kind === 'swap')).toBe(true);
  });

  it.each(HEAP_VARIANT_IDS)('%s-heap: la propiedad se mantiene tras 120 operaciones aleatorias', (variant) => {
    let model = emptyHeap(variant);
    const rand = mulberry32(5);
    const reference: number[] = [];
    for (let i = 0; i < 120; i += 1) {
      if ((rand() < 0.6 || reference.length === 0) && reference.length < MAX_HEAP) {
        const key = 1 + Math.floor(rand() * 500);
        const r = insert(model, key);
        expectLastStepIsModel(r);
        model = r.model;
        reference.push(key);
      } else {
        const expected = variant === 'min' ? Math.min(...reference) : Math.max(...reference);
        expect(model.items[0]).toBe(expected);
        const r = extract(model);
        expectLastStepIsModel(r);
        model = r.model;
        reference.splice(reference.indexOf(expected), 1);
      }
      expect(checkHeap(model).ok).toBe(true);
      expect(model.items.length).toBe(reference.length);
      expect(model.heapSize).toBe(reference.length);
    }
  });

  it('es inmutable', () => {
    const m = fromValues('max', [3, 1, 4, 1, 5]);
    const before = JSON.stringify(m);
    insert(m, 9);
    extract(m);
    build(m, [2, 7, 1]);
    sort(m);
    expect(JSON.stringify(m)).toBe(before);
  });

  it('avisa con heap vacío o lleno', () => {
    expect(errorOf(() => extract(emptyHeap('min')))).toBe('heapEmpty');
    const full = fromValues('min', Array.from({ length: MAX_HEAP }, (_, i) => i));
    expect(full.items).toHaveLength(MAX_HEAP);
    expect(errorOf(() => insert(full, 99))).toBe('heapFull');
  });
});

describe('heap: build (Floyd)', () => {
  it.each(HEAP_VARIANT_IDS)('%s: convierte un arreglo cualquiera en heap en O(n)', (variant) => {
    const values = [9, 4, 7, 1, 8, 2, 6, 3, 5, 10];
    const r = build(emptyHeap(variant), values);
    expect(checkHeap(r.model).ok).toBe(true);
    expect([...r.model.items].sort((a, b) => a - b)).toEqual([...values].sort((a, b) => a - b));
    /* Cota clásica: como mucho 2n comparaciones y n intercambios. */
    expect(r.stats.comparisons).toBeLessThanOrEqual(2 * values.length);
    expect(r.stats.swaps).toBeLessThanOrEqual(values.length);
    expectLastStepIsModel(r);
    /* Hunde los nodos internos de ⌊n/2⌋ − 1 a 0, en ese orden. */
    const pivots = r.steps.filter((s) => s.kind === 'heapify').map((s) => s.pivot);
    expect(pivots).toEqual([4, 3, 2, 1, 0]);
  });

  it('sin valores reconstruye el arreglo actual, también tras heapsort', () => {
    const sorted = sort(fromValues('max', [5, 3, 8, 1])).model;
    expect(sorted.heapSize).toBe(0);
    const r = build(sorted);
    expect(r.model.heapSize).toBe(4);
    expect(r.model.items[0]).toBe(8);
    expect(errorOf(() => build(emptyHeap('min')))).toBe('heapBuildEmpty');
  });
});

describe('heap: sort', () => {
  it('max-heap deja el arreglo ascendente; min-heap, descendente', () => {
    const values = [9, 4, 7, 1, 8, 2, 6, 3];
    const asc = sort(fromValues('max', values));
    expect(asc.model.items).toEqual([...values].sort((a, b) => a - b));
    expect(asc.model.heapSize).toBe(0);
    expectLastStepIsModel(asc);
    const desc = sort(fromValues('min', values));
    expect(desc.model.items).toEqual([...values].sort((a, b) => b - a));
    expect(checkHeap(desc.model).ok).toBe(true);
  });

  it('la zona ordenada crece de uno en uno y bloquea insertar y extraer', () => {
    const r = sort(fromValues('max', [5, 3, 8, 1, 9]));
    const sizes = r.steps.filter((s) => s.kind === 'fix').map((s) => s.snapshot.heapSize);
    expect(sizes).toEqual([4, 3, 2, 1, 0]);
    expect(errorOf(() => insert(r.model, 4))).toBe('heapSortedBlocked');
    expect(errorOf(() => extract(r.model))).toBe('heapSortedBlocked');
    expect(errorOf(() => sort(r.model))).toBe('heapSortedBlocked');
    expect(errorOf(() => sort(fromValues('max', [1])))).toBe('heapSortShort');
  });

  it('la invariante de zona ordenada aparece durante el ordenamiento', () => {
    const r = sort(fromValues('max', [5, 3, 8, 1, 9]));
    for (const step of r.steps.filter((s) => s.kind === 'fix')) {
      const mid: HeapModel = { variant: 'max', ...step.snapshot };
      const sorted = checkHeap(mid).checks.find((c) => c.id === 'sorted');
      expect(sorted?.ok).toBe(true);
    }
  });
});

describe('heap: vista, análisis, semillas y entrada', () => {
  it('el árbol solo incluye las posiciones del heap', () => {
    const view = toTreeView({ items: [9, 8, 7, 1, 2], heapSize: 3 });
    expect(Object.keys(view.nodes)).toHaveLength(3);
    expect(view.nodes[0].children).toEqual([1, 2]);
    expect(view.nodes[1].children).toEqual([null, null]);
    expect(toTreeView({ items: [], heapSize: 0 }).rootId).toBeNull();
  });

  it('analiza altura, hojas y raíz', () => {
    const a = analyzeHeap({ items: [1, 2, 3, 4, 5, 6, 7], heapSize: 7 });
    expect(a).toMatchObject({ n: 7, heapSize: 7, height: 2, leaves: 4, root: 1, firstLeaf: 3 });
    expect(analyzeHeap({ items: [], heapSize: 0 }).root).toBeNull();
  });

  it('las semillas son heaps válidos y deterministas', () => {
    for (const variant of HEAP_VARIANT_IDS) {
      for (const kind of ['canonical', 'random', 'sorted'] as const) {
        const a = buildHeapSeed(variant, kind, { n: 9 });
        expect(checkHeap(a).ok).toBe(true);
        expect(buildHeapSeed(variant, kind, { n: 9 })).toEqual(a);
      }
    }
  });

  it('lee listas de valores', () => {
    expect(parseValueList('9, 4 7;1')).toEqual({ ok: true, values: [9, 4, 7, 1] });
    expect(parseValueList('   ')).toEqual({ ok: true, values: [] });
    expect(parseValueList('3 x').ok).toBe(false);
    const long = parseValueList(Array.from({ length: MAX_HEAP + 1 }, (_, i) => i).join(' '));
    expect(long.ok).toBe(false);
  });
});
