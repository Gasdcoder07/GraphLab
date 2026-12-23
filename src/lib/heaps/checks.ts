import { msg } from '../msg';
import { before, parentOf, type HeapModel, type InvariantCheck, type InvariantReport } from './types';

/** Invariantes en vivo: propiedad de orden en el heap, forma completa y, tras heapsort, la zona ordenada. */
export function checkHeap(model: HeapModel): InvariantReport {
  const { items, heapSize, variant } = model;
  let order = true;
  for (let i = 1; i < heapSize; i += 1) {
    if (before(variant, items[i], items[parentOf(i)])) order = false;
  }
  const checks: InvariantCheck[] = [
    {
      id: 'order',
      label: variant === 'min' ? msg('heapPropMin') : msg('heapPropMax'),
      ok: order,
      value: order ? msg('heldF') : msg('violatedF'),
    },
    /* El arreglo siempre es denso: la forma completa se cumple por construcción. */
    { id: 'shape', label: msg('heapShape'), ok: true, value: msg('heapDense') },
  ];
  if (heapSize < items.length) {
    /* Max-heap deja la cola ascendente; min-heap, descendente. */
    let sorted = true;
    for (let i = Math.max(heapSize, 1); i < items.length; i += 1) {
      const ok = variant === 'max' ? items[i - 1] <= items[i] : items[i - 1] >= items[i];
      if (!ok) sorted = false;
    }
    checks.push({
      id: 'sorted',
      label: msg('heapSortedZone'),
      ok: sorted,
      value: msg('heapSortedCount', items.length - heapSize),
    });
  }
  return { ok: checks.every((c) => c.ok), checks };
}
