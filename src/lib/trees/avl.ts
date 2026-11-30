import type { OpResult, TreeAlgorithm, TreeKey, TreeParams, TreeView } from './types';
import { StepRecorder } from './trace';
import {
  binaryView,
  emptyBinary,
  heightOf,
  rotateLeft,
  rotateRight,
  updateHeight,
  subtreeHeight,
  type BinaryModel,
} from './binary';
import type { NodeId } from './types';
import { checkAvlBalance, checkBinarySearchOrder } from './checks';
import { insertCore, numericKey, removeBst, searchBst } from './bst';

function balanceOf(m: BinaryModel, id: NodeId): number {
  const node = m.nodes[id];
  return heightOf(m, node.left) - heightOf(m, node.right);
}

/** Ajuste de equilibrio de `z` con |bf| = 2; cada rotación es un paso con pivote. */
function rebalance(d: BinaryModel, z: NodeId, rec: StepRecorder<BinaryModel>): NodeId {
  const bf = balanceOf(d, z);
  if (bf > 1) {
    const y = d.nodes[z].left as NodeId;
    if (balanceOf(d, y) < 0) {
      rec.stats.rotations += 1;
      rotateLeft(d, y);
      rec.push('rotate', `Rotación izquierda (caso LR) en ${d.nodes[y].key}`, d, [d.nodes[z].left as NodeId], [z, y], y);
    }
    rec.stats.rotations += 1;
    const top = rotateRight(d, z);
    rec.push('rotate', `Rotación derecha en ${d.nodes[z].key}`, d, [top], [z, top], z);
    return top;
  }
  const y = d.nodes[z].right as NodeId;
  if (balanceOf(d, y) > 0) {
    rec.stats.rotations += 1;
    rotateRight(d, y);
    rec.push('rotate', `Rotación derecha (caso RL) en ${d.nodes[y].key}`, d, [d.nodes[z].right as NodeId], [z, y], y);
  }
  rec.stats.rotations += 1;
  const top = rotateLeft(d, z);
  rec.push('rotate', `Rotación izquierda en ${d.nodes[z].key}`, d, [top], [z, top], z);
  return top;
}

/** Sube desde `start` actualizando alturas y reequilibrando. */
function retrace(d: BinaryModel, start: NodeId | null, rec: StepRecorder<BinaryModel>): void {
  let cur = start;
  while (cur !== null) {
    updateHeight(d, cur);
    if (Math.abs(balanceOf(d, cur)) > 1) {
      const top = rebalance(d, cur, rec);
      cur = d.nodes[top].parent;
    } else {
      cur = d.nodes[cur].parent;
    }
  }
}

function toView(m: BinaryModel): TreeView {
  return binaryView(m, (node) => ({
    badge: `bf ${signed(subtreeHeight(m, node.left) - subtreeHeight(m, node.right))}`,
  }));
}

function signed(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}

function insertAvl(model: BinaryModel, key: number, rec: StepRecorder<BinaryModel>): OpResult<BinaryModel> {
  const core = insertCore(model, key, rec);
  if (!core.inserted || core.id === null) {
    rec.push('done', 'Operación terminada', core.model, core.id === null ? [] : [core.id], core.path);
    return rec.result(core.model);
  }
  const d = core.model;
  retrace(d, d.nodes[core.id].parent, rec);
  rec.push('done', 'Operación terminada', d, [core.id], core.path);
  return rec.result(d);
}

export const avlAlgorithm: TreeAlgorithm<BinaryModel> = {
  variant: 'avl',
  empty(_params: TreeParams) {
    return emptyBinary();
  },
  insert(model, key: TreeKey) {
    return insertAvl(model, numericKey(key), new StepRecorder<BinaryModel>(toView));
  },
  remove(model, key: TreeKey) {
    return removeBst(model, numericKey(key), new StepRecorder<BinaryModel>(toView), retrace);
  },
  search(model, key: TreeKey) {
    return searchBst(model, numericKey(key), new StepRecorder<BinaryModel>(toView));
  },
  toView,
  check(model) {
    const order = checkBinarySearchOrder(model);
    const balance = checkAvlBalance(model);
    return { ok: order.ok && balance.ok, checks: [...order.checks, ...balance.checks] };
  },
};

