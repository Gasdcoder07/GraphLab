import type { InvariantReport, OpResult, TreeAlgorithm, TreeKey, TreeParams, TreeView } from './types';
import { StepRecorder } from './trace';
import { numericKey } from './bst';
import { msg } from '../msg';

/* Heap binario en arreglo. El id de cada nodo es su índice i. Hijos: 2i+1 y 2i+2. */

export interface HeapModel {
  kind: 'min' | 'max';
  items: number[];
}

const before = (kind: 'min' | 'max', a: number, b: number) => (kind === 'min' ? a < b : a > b);

function toView(m: HeapModel): TreeView {
  const n = m.items.length;
  const nodes: TreeView['nodes'] = {};
  for (let i = 0; i < n; i += 1) {
    const left = 2 * i + 1 < n ? 2 * i + 1 : null;
    const right = 2 * i + 2 < n ? 2 * i + 2 : null;
    nodes[i] = { id: i, keys: [String(m.items[i])], children: [left, right], badge: `[${i}]` };
  }
  return { rootId: n > 0 ? 0 : null, nodes };
}

function swap(d: HeapModel, a: number, b: number): void {
  const tmp = d.items[a];
  d.items[a] = d.items[b];
  d.items[b] = tmp;
}

function siftUp(d: HeapModel, start: number, rec: StepRecorder<HeapModel>): void {
  let i = start;
  while (i > 0) {
    const p = (i - 1) >> 1;
    rec.stats.comparisons += 1;
    if (!before(d.kind, d.items[i], d.items[p])) {
      rec.push('compare', msg('heapOrderOk', d.items[i], d.items[p]), d, [i], [p, i]);
      break;
    }
    rec.push('compare', msg('heapCompareSwap', d.items[i], d.kind === 'min', d.items[p]), d, [i, p], [p, i]);
    swap(d, i, p);
    rec.stats.swaps += 1;
    rec.push('swap', msg('heapSwapUp', d.items[p], p), d, [p, i], [p, i]);
    i = p;
  }
}

function siftDown(d: HeapModel, start: number, rec: StepRecorder<HeapModel>): void {
  let i = start;
  const n = d.items.length;
  while (true) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    let best = i;
    if (l < n) {
      rec.stats.comparisons += 1;
      if (before(d.kind, d.items[l], d.items[best])) best = l;
    }
    if (r < n) {
      rec.stats.comparisons += 1;
      if (before(d.kind, d.items[r], d.items[best])) best = r;
    }
    if (best === i) {
      rec.push('compare', msg('heapChildrenOk', d.items[i]), d, [i], [i]);
      break;
    }
    rec.push('compare', msg('heapCompareChild', i, best), d, [i, best], [i, best]);
    swap(d, i, best);
    rec.stats.swaps += 1;
    rec.push('swap', msg('heapSwapDown', d.items[best], best), d, [i, best], [i, best]);
    i = best;
  }
}

function insertHeap(model: HeapModel, key: number): OpResult<HeapModel> {
  const rec = new StepRecorder<HeapModel>(toView);
  const d: HeapModel = { kind: model.kind, items: [...model.items] };
  d.items.push(key);
  const i = d.items.length - 1;
  rec.push('place', msg('heapPlaceEnd', key, i), d, [i], [i]);
  siftUp(d, i, rec);
  rec.push('done', msg('opDone'), d, [], []);
  return rec.result(d);
}

function extractRoot(model: HeapModel): OpResult<HeapModel> {
  const rec = new StepRecorder<HeapModel>(toView);
  if (model.items.length === 0) {
    rec.push('notFound', msg('heapEmpty'), model, [], []);
    rec.push('done', msg('opDone'), model, [], []);
    return rec.result(model);
  }
  const d: HeapModel = { kind: model.kind, items: [...model.items] };
  const root = d.items[0];
  rec.push('found', msg('heapExtractRoot', root), d, [0], [0]);
  const last = d.items.pop() as number;
  if (d.items.length > 0) {
    d.items[0] = last;
    rec.push('remove', msg('heapMoveLast', last), d, [0], [0]);
    siftDown(d, 0, rec);
  } else {
    rec.push('remove', msg('heapNowEmpty'), d, [], []);
  }
  rec.push('done', msg('heapExtracted', root), d, [], []);
  return rec.result(d);
}

function searchHeap(model: HeapModel, key: number): OpResult<HeapModel> {
  const rec = new StepRecorder<HeapModel>(toView);
  let hit = -1;
  for (let i = 0; i < model.items.length; i += 1) {
    rec.stats.comparisons += 1;
    if (model.items[i] === key) {
      hit = i;
      rec.push('found', msg('heapFoundAt', key, i), model, [i], [i]);
      break;
    }
    rec.push('compare', msg('heapMismatch', i, model.items[i]), model, [i], [i]);
  }
  if (hit < 0) rec.push('notFound', msg('heapNotIn', key), model, [], []);
  rec.push('done', msg('searchDone'), model, hit < 0 ? [] : [hit], hit < 0 ? [] : [hit]);
  return rec.result(model);
}

export function checkHeap(m: HeapModel): InvariantReport {
  let ok = true;
  for (let i = 1; i < m.items.length; i += 1) {
    const p = (i - 1) >> 1;
    if (before(m.kind, m.items[i], m.items[p])) ok = false;
  }
  const checks = [
    {
      id: 'heap',
      label: m.kind === 'min' ? msg('heapPropMin') : msg('heapPropMax'),
      ok,
      value: ok ? msg('heldF') : msg('violatedF'),
    },
    { id: 'shape', label: msg('heapShape'), ok: true, value: msg('heapDense') },
  ];
  return { ok: checks.every((c) => c.ok), checks };
}

export const heapAlgorithm: TreeAlgorithm<HeapModel> = {
  variant: 'heap',
  empty(params: TreeParams) {
    return { kind: params.heapKind, items: [] };
  },
  insert(model, key: TreeKey) {
    return insertHeap(model, numericKey(key));
  },
  remove(model, _key: TreeKey) {
    return extractRoot(model);
  },
  search(model, key: TreeKey) {
    return searchHeap(model, numericKey(key));
  },
  toView,
  check: checkHeap,
};
