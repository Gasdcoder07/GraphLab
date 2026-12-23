import type { TreeView } from '../trees/types';
import type { Msg } from '../msg';
import {
  EMPTY_HEAP_STATS,
  type HeapModel,
  type HeapResult,
  type HeapSnapshot,
  type HeapStats,
  type HeapStep,
  type HeapStepKind,
} from './types';

export const snapshotOf = (model: HeapModel): HeapSnapshot => ({ items: [...model.items], heapSize: model.heapSize });

/**
 * Árbol implícito del heap: solo las posiciones `< heapSize` (la zona ordenada
 * vive únicamente en el arreglo). El id de cada nodo es su índice.
 */
export function toTreeView(snapshot: HeapSnapshot): TreeView {
  const n = snapshot.heapSize;
  const nodes: TreeView['nodes'] = {};
  for (let i = 0; i < n; i += 1) {
    const left = 2 * i + 1 < n ? 2 * i + 1 : null;
    const right = 2 * i + 2 < n ? 2 * i + 2 : null;
    nodes[i] = { id: i, keys: [String(snapshot.items[i])], children: [left, right], badge: `[${i}]` };
  }
  return { rootId: n > 0 ? 0 : null, nodes };
}

/** Acumula los pasos de una operación con una foto del arreglo en cada uno. */
export class HeapRecorder {
  readonly steps: HeapStep[] = [];
  readonly stats: HeapStats = EMPTY_HEAP_STATS();

  push(kind: HeapStepKind, message: Msg, model: HeapModel, focus: number[] = [], path: number[] = [], pivot?: number) {
    this.steps.push({
      kind,
      message,
      snapshot: snapshotOf(model),
      focus: [...focus],
      path: [...path],
      ...(pivot !== undefined ? { pivot } : {}),
    });
  }

  result(model: HeapModel): HeapResult {
    return { model, steps: this.steps, stats: { ...this.stats } };
  }
}
