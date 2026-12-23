import { msg, MsgError } from '../msg';
import { HeapRecorder } from './trace';
import { before, MAX_HEAP, parentOf, type HeapModel, type HeapResult, type HeapVariant } from './types';

/*
 * Operaciones de HEAP/LAB. Todas son inmutables (trabajan sobre una copia) y
 * el último paso de la traza muestra siempre el modelo resultante.
 */

export function emptyHeap(variant: HeapVariant): HeapModel {
  return { variant, items: [], heapSize: 0 };
}

const copy = (model: HeapModel): HeapModel => ({ ...model, items: [...model.items] });

function swap(d: HeapModel, a: number, b: number): void {
  const tmp = d.items[a];
  d.items[a] = d.items[b];
  d.items[b] = tmp;
}

/** Hay una zona ordenada (tras heapsort): solo `build` devuelve el arreglo a la forma de heap. */
const isSorted = (model: HeapModel) => model.heapSize < model.items.length;

function siftUp(d: HeapModel, start: number, rec: HeapRecorder): void {
  let i = start;
  const path = [i];
  while (i > 0) {
    const p = parentOf(i);
    path.unshift(p);
    rec.stats.comparisons += 1;
    if (!before(d.variant, d.items[i], d.items[p])) {
      rec.push('compare', msg('heapOrderOk', d.items[i], d.items[p]), d, [i], path);
      return;
    }
    rec.push('compare', msg('heapCompareSwap', d.items[i], d.variant === 'min', d.items[p]), d, [i, p], path);
    swap(d, i, p);
    rec.stats.swaps += 1;
    rec.push('swap', msg('heapSwapUp', d.items[p], p), d, [p, i], path);
    i = p;
  }
}

/** Hunde `start` dentro de `items[0 … heapSize)`. */
function siftDown(d: HeapModel, start: number, rec: HeapRecorder, pivot?: number): void {
  let i = start;
  const n = d.heapSize;
  const path = [i];
  while (true) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    let best = i;
    if (l < n) {
      rec.stats.comparisons += 1;
      if (before(d.variant, d.items[l], d.items[best])) best = l;
    }
    if (r < n) {
      rec.stats.comparisons += 1;
      if (before(d.variant, d.items[r], d.items[best])) best = r;
    }
    if (best === i) {
      rec.push('compare', msg('heapChildrenOk', d.items[i]), d, [i], path, pivot);
      return;
    }
    rec.push('compare', msg('heapCompareChild', i, best), d, [i, best], [...path, best], pivot);
    swap(d, i, best);
    rec.stats.swaps += 1;
    path.push(best);
    rec.push('swap', msg('heapSwapDown', d.items[best], best), d, [i, best], path, pivot);
    i = best;
  }
}

export function insert(model: HeapModel, key: number): HeapResult {
  if (isSorted(model)) throw new MsgError(msg('heapSortedBlocked'));
  if (model.items.length >= MAX_HEAP) throw new MsgError(msg('heapFull', MAX_HEAP));
  const rec = new HeapRecorder();
  const d = copy(model);
  d.items.push(key);
  d.heapSize = d.items.length;
  const i = d.items.length - 1;
  rec.push('place', msg('heapPlaceEnd', key, i), d, [i], [i]);
  siftUp(d, i, rec);
  rec.push('done', msg('heapInserted', key, rec.stats.swaps), d);
  return rec.result(d);
}

export function extract(model: HeapModel): HeapResult {
  if (isSorted(model)) throw new MsgError(msg('heapSortedBlocked'));
  if (model.items.length === 0) throw new MsgError(msg('heapEmpty'));
  const rec = new HeapRecorder();
  const d = copy(model);
  const root = d.items[0];
  rec.push('found', msg('heapExtractRoot', root), d, [0], [0]);
  const last = d.items.pop() as number;
  d.heapSize = d.items.length;
  if (d.items.length > 0) {
    d.items[0] = last;
    rec.push('remove', msg('heapMoveLast', last), d, [0], [0]);
    siftDown(d, 0, rec);
  } else {
    rec.push('remove', msg('heapNowEmpty'), d);
  }
  rec.push('done', msg('heapExtracted', root), d);
  return rec.result(d);
}

/**
 * Construcción de abajo arriba (Floyd): hunde cada nodo interno desde
 * ⌊n/2⌋ − 1 hasta la raíz. Sin `values`, reconstruye el arreglo actual
 * (también la zona ordenada que deja heapsort).
 */
export function build(model: HeapModel, values?: number[]): HeapResult {
  const items = values && values.length > 0 ? [...values] : [...model.items];
  if (items.length === 0) throw new MsgError(msg('heapBuildEmpty'));
  if (items.length > MAX_HEAP) throw new MsgError(msg('heapListTooLong', MAX_HEAP));
  const rec = new HeapRecorder();
  const d: HeapModel = { variant: model.variant, items, heapSize: items.length };
  const n = items.length;
  const firstLeaf = n >> 1;
  rec.push('place', msg('heapBuildStart', n, firstLeaf), d, [], []);
  for (let i = firstLeaf - 1; i >= 0; i -= 1) {
    rec.push('heapify', msg('heapifyAt', i, d.items[i]), d, [i], [i], i);
    siftDown(d, i, rec, i);
  }
  rec.push('done', msg('heapBuilt', rec.stats.comparisons, rec.stats.swaps), d);
  return rec.result(d);
}

/**
 * Heapsort in situ: intercambia la raíz con el último del heap, lo deja fijo en
 * la zona ordenada y hunde la nueva raíz. Un max-heap deja el arreglo en orden
 * ascendente; un min-heap, descendente.
 */
export function sort(model: HeapModel): HeapResult {
  if (isSorted(model)) throw new MsgError(msg('heapSortedBlocked'));
  if (model.items.length < 2) throw new MsgError(msg('heapSortShort'));
  const rec = new HeapRecorder();
  const d = copy(model);
  rec.push('place', msg('heapSortStart', d.items.length), d, [0], [0]);
  for (let end = d.items.length - 1; end >= 1; end -= 1) {
    const root = d.items[0];
    swap(d, 0, end);
    rec.stats.swaps += 1;
    rec.push('swap', msg('heapSortSwap', root, end), d, [0, end], [0, end]);
    d.heapSize = end;
    rec.push('fix', msg('heapSortFixed', root, end), d, [end], []);
    if (end > 1) siftDown(d, 0, rec);
  }
  d.heapSize = 0;
  rec.push('fix', msg('heapSortFixed', d.items[0], 0), d, [0], []);
  rec.push('done', msg('heapSorted', model.variant === 'max'), d);
  return rec.result(d);
}

/** Inserta sin traza (semillas). */
export function fromValues(variant: HeapVariant, values: number[]): HeapModel {
  let model = emptyHeap(variant);
  for (const value of values.slice(0, MAX_HEAP)) model = insert(model, value).model;
  return model;
}
