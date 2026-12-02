import type { InvariantReport, OpResult, TreeAlgorithm, TreeKey, TreeParams, TreeView } from './types';
import { StepRecorder } from './trace';
import {
  binaryView,
  cloneBinary,
  emptyBinary,
  minimumOf,
  replaceChild,
  rotateLeft,
  rotateRight,
  type BinaryModel,
  type BNode,
} from './binary';
import type { NodeId } from './types';
import { checkBinarySearchOrder } from './checks';
import { insertCore, numericKey, searchBst, locate } from './bst';
import { msg } from '../msg';

/* Rojo-negro clásico (CLRS). Las hojas NIL son `null` y cuentan como negras. */

const isRed = (m: BinaryModel, id: NodeId | null): boolean => id !== null && m.nodes[id].red;

function setColor(m: BinaryModel, id: NodeId | null, red: boolean): void {
  if (id !== null) m.nodes[id].red = red;
}

function fixInsert(d: BinaryModel, start: NodeId, rec: StepRecorder<BinaryModel>): void {
  let z = start;
  while (true) {
    const p = d.nodes[z].parent;
    if (p === null || !d.nodes[p].red) break;
    const g = d.nodes[p].parent as NodeId; // un padre rojo nunca es la raíz
    const pIsLeft = d.nodes[g].left === p;
    const uncle = pIsLeft ? d.nodes[g].right : d.nodes[g].left;
    if (isRed(d, uncle)) {
      setColor(d, p, false);
      setColor(d, uncle, false);
      setColor(d, g, true);
      rec.push('recolor', msg('rbUncleRed', d.nodes[p].key, d.nodes[uncle as NodeId].key, d.nodes[g].key), d, [p, uncle as NodeId, g], [z, p, g]);
      z = g;
      continue;
    }
    let node = z;
    if (pIsLeft && d.nodes[p].right === z) {
      rec.stats.rotations += 1;
      rotateLeft(d, p);
      rec.push('rotate', msg('rbRotLeftZigzag', d.nodes[p].key), d, [z], [z, p], p);
      node = p;
    } else if (!pIsLeft && d.nodes[p].left === z) {
      rec.stats.rotations += 1;
      rotateRight(d, p);
      rec.push('rotate', msg('rbRotRightZigzag', d.nodes[p].key), d, [z], [z, p], p);
      node = p;
    }
    const parent = d.nodes[node].parent as NodeId;
    const grand = d.nodes[parent].parent as NodeId;
    setColor(d, parent, false);
    setColor(d, grand, true);
    rec.stats.rotations += 1;
    if (d.nodes[parent].left === node) rotateRight(d, grand);
    else rotateLeft(d, grand);
    rec.push('rotate', msg('rbRecolorRotate', d.nodes[grand].key), d, [parent], [parent, grand], grand);
    break;
  }
  if (d.root !== null && d.nodes[d.root].red) {
    setColor(d, d.root, false);
    rec.push('recolor', msg('rbRootBlack'), d, [d.root], [d.root]);
  }
}

/** Sustituye el subárbol `u` por `v` (v puede ser NIL). */
function transplant(d: BinaryModel, u: NodeId, v: NodeId | null): void {
  replaceChild(d, d.nodes[u].parent, u, v);
}

function fixDelete(d: BinaryModel, xIn: NodeId | null, parentIn: NodeId | null, rec: StepRecorder<BinaryModel>): void {
  let x = xIn;
  let parent = parentIn;
  while (x !== d.root && !isRed(d, x) && parent !== null) {
    const p = parent;
    const xIsLeft = d.nodes[p].left === x;
    let w = (xIsLeft ? d.nodes[p].right : d.nodes[p].left) as NodeId;
    if (isRed(d, w)) {
      setColor(d, w, false);
      setColor(d, p, true);
      if (xIsLeft) rotateLeft(d, p);
      else rotateRight(d, p);
      rec.stats.rotations += 1;
      rec.push('recolor', msg('rbSiblingRed', d.nodes[p].key), d, [w], [p], p);
      w = (xIsLeft ? d.nodes[p].right : d.nodes[p].left) as NodeId;
    }
    const nearChild = xIsLeft ? d.nodes[w].left : d.nodes[w].right;
    const farChild = xIsLeft ? d.nodes[w].right : d.nodes[w].left;
    if (!isRed(d, nearChild) && !isRed(d, farChild)) {
      setColor(d, w, true);
      rec.push('recolor', msg('rbSiblingToRed', d.nodes[w].key, d.nodes[p].key), d, [w], [p, w], p);
      x = p;
      parent = d.nodes[p].parent;
      continue;
    }
    if (!isRed(d, farChild)) {
      setColor(d, nearChild, false);
      setColor(d, w, true);
      if (xIsLeft) rotateRight(d, w);
      else rotateLeft(d, w);
      rec.stats.rotations += 1;
      rec.push('rotate', msg('rbRotateSibling', d.nodes[w].key), d, [w], [w], w);
      w = (xIsLeft ? d.nodes[p].right : d.nodes[p].left) as NodeId;
    }
    setColor(d, w, d.nodes[p].red);
    setColor(d, p, false);
    setColor(d, xIsLeft ? d.nodes[w].right : d.nodes[w].left, false);
    if (xIsLeft) rotateLeft(d, p);
    else rotateRight(d, p);
    rec.stats.rotations += 1;
    rec.push('rotate', msg('rbRotateRestore', d.nodes[p].key), d, [w], [p, w], p);
    x = d.root;
    break;
  }
  setColor(d, x, false);
}

function removeRb(model: BinaryModel, key: number, rec: StepRecorder<BinaryModel>): OpResult<BinaryModel> {
  const d = cloneBinary(model);
  const loc = locate(d, key, rec, model);
  if (loc.hit === null) {
    rec.push('notFound', msg('nothingToRemove', key), model, [], loc.path);
    rec.push('done', msg('opDone'), model, [], loc.path);
    return rec.result(model);
  }
  const z = loc.hit;
  const zn = d.nodes[z];
  let yRed = zn.red;
  let x: NodeId | null;
  let xParent: NodeId | null;
  if (zn.left === null) {
    x = zn.right;
    xParent = zn.parent;
    transplant(d, z, zn.right);
  } else if (zn.right === null) {
    x = zn.left;
    xParent = zn.parent;
    transplant(d, z, zn.left);
  } else {
    const y = minimumOf(d, zn.right);
    const yn = d.nodes[y];
    yRed = yn.red;
    x = yn.right;
    if (yn.parent === z) {
      xParent = y;
    } else {
      xParent = yn.parent;
      transplant(d, y, yn.right);
      yn.right = zn.right;
      d.nodes[zn.right as NodeId].parent = y;
    }
    transplant(d, z, y);
    yn.left = zn.left;
    d.nodes[zn.left as NodeId].parent = y;
    yn.red = zn.red;
    rec.push('successor', msg('successorOf', zn.key, yn.key), d, [y], [z, y]);
  }
  rec.push('remove', msg('removeKey', zn.key), d, [], xParent === null ? [] : [xParent]);
  delete d.nodes[z];
  if (!yRed) fixDelete(d, x, xParent, rec);
  if (d.root !== null) d.nodes[d.root].red = false;
  rec.push('done', msg('opDone'), d, xParent === null ? [] : [xParent], xParent === null ? [] : [xParent]);
  return rec.result(d);
}

function toView(m: BinaryModel): TreeView {
  return binaryView(m, (node: BNode) => ({ mark: node.red ? 'red' : 'black' }));
}

/** Altura negra de cada subárbol (NIL = 1 negro) o `null` si hay violación. */
function blackHeight(m: BinaryModel, id: NodeId | null): number | null {
  if (id === null) return 1;
  const node = m.nodes[id];
  const left = blackHeight(m, node.left);
  const right = blackHeight(m, node.right);
  if (left === null || right === null || left !== right) return null;
  if (node.red && (isRed(m, node.left) || isRed(m, node.right))) return null;
  return left + (node.red ? 0 : 1);
}

export function checkRedBlack(m: BinaryModel): InvariantReport {
  const order = checkBinarySearchOrder(m);
  const rootBlack = m.root === null || !m.nodes[m.root].red;
  const noRedRed = Object.keys(m.nodes).every((id) => {
    const node = m.nodes[Number(id)];
    return !(node.red && (isRed(m, node.left) || isRed(m, node.right)));
  });
  const uniform = blackHeight(m, m.root) !== null;
  const checks = [
    { id: 'color', label: msg('rbColor1'), ok: true, value: msg('rbEveryNode') },
    { id: 'root', label: msg('rbColor2'), ok: rootBlack, value: rootBlack ? msg('yes') : msg('no') },
    { id: 'nil', label: msg('rbColor3'), ok: true, value: msg('rbImplicit') },
    { id: 'redred', label: msg('rbColor4'), ok: noRedRed, value: noRedRed ? msg('heldM') : msg('violatedM') },
    { id: 'blackh', label: msg('rbColor5'), ok: uniform, value: uniform ? msg('heldM') : msg('violatedM') },
    ...order.checks,
  ];
  return { ok: checks.every((c) => c.ok), checks };
}

export const redBlackAlgorithm: TreeAlgorithm<BinaryModel> = {
  variant: 'rb',
  empty(_params: TreeParams) {
    return emptyBinary();
  },
  insert(model, key: TreeKey) {
    const rec = new StepRecorder<BinaryModel>(toView);
    const core = insertCore(model, numericKey(key), rec);
    if (!core.inserted || core.id === null) {
      rec.push('done', msg('opDone'), core.model, core.id === null ? [] : [core.id], core.path);
      return rec.result(core.model);
    }
    const d = core.model;
    d.nodes[core.id].red = true;
    rec.push('recolor', msg('rbNewRed'), d, [core.id], core.path);
    fixInsert(d, core.id, rec);
    rec.push('done', msg('opDone'), d, [core.id], core.path);
    return rec.result(d);
  },
  remove(model, key: TreeKey) {
    return removeRb(model, numericKey(key), new StepRecorder<BinaryModel>(toView));
  },
  search(model, key: TreeKey) {
    return searchBst(model, numericKey(key), new StepRecorder<BinaryModel>(toView));
  },
  toView,
  check: checkRedBlack,
};
