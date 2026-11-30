import type { InvariantReport, OpResult, TreeAlgorithm, TreeKey, TreeParams, TreeView } from './types';
import { StepRecorder } from './trace';
import { numericKey } from './bst';
import type { NodeId } from './types';

/* B-tree de orden mínimo t (CLRS cap. 18): inserción con división preventiva, borrado con préstamo y fusión. */

export interface BNodeB {
  id: NodeId;
  keys: number[];
  /** Vacío = hoja. */
  children: NodeId[];
}

export interface BTreeModel {
  t: number;
  root: NodeId | null;
  nodes: Record<NodeId, BNodeB>;
  nextId: number;
}

const isLeaf = (n: BNodeB) => n.children.length === 0;

function cloneBtree(m: BTreeModel): BTreeModel {
  const nodes: Record<NodeId, BNodeB> = {};
  for (const id of Object.keys(m.nodes)) {
    const n = m.nodes[Number(id)];
    nodes[Number(id)] = { id: n.id, keys: [...n.keys], children: [...n.children] };
  }
  return { t: m.t, root: m.root, nodes, nextId: m.nextId };
}

function newNode(d: BTreeModel, keys: number[], children: NodeId[]): NodeId {
  const id = d.nextId;
  d.nextId += 1;
  d.nodes[id] = { id, keys, children };
  return id;
}

function toView(m: BTreeModel): TreeView {
  const nodes: TreeView['nodes'] = {};
  for (const id of Object.keys(m.nodes)) {
    const n = m.nodes[Number(id)];
    nodes[n.id] = {
      id: n.id,
      keys: n.keys.map(String),
      children: [...n.children],
      badge: `${n.keys.length}/${2 * m.t - 1}`,
    };
  }
  return { rootId: m.root, nodes };
}

/** Divide el hijo `i` de `parent` (que está lleno): la clave media sube al padre. */
function splitChild(d: BTreeModel, parentId: NodeId, i: number, rec: StepRecorder<BTreeModel>): void {
  const t = d.t;
  const parent = d.nodes[parentId];
  const y = d.nodes[parent.children[i]];
  const mid = y.keys[t - 1];
  const zKeys = y.keys.slice(t);
  const zChildren = isLeaf(y) ? [] : y.children.slice(t);
  y.keys = y.keys.slice(0, t - 1);
  if (!isLeaf(y)) y.children = y.children.slice(0, t);
  const z = newNode(d, zKeys, zChildren);
  parent.keys.splice(i, 0, mid);
  parent.children.splice(i + 1, 0, z);
  rec.stats.splits += 1;
  rec.push('split', `Dividir nodo lleno: ${mid} sube a ${parent.id === d.root ? 'la nueva raíz' : 'el padre'}`, d, [parentId, y.id, z], [parentId, y.id, z], y.id);
}

/** Índice del primer elemento ≥ key (cuenta las claves menores). */
function slotOf(n: BNodeB, key: number): number {
  let i = 0;
  while (i < n.keys.length && n.keys[i] < key) i += 1;
  return i;
}

function locate(d: BTreeModel, key: number, rec: StepRecorder<BTreeModel>): { hit: NodeId | null; path: NodeId[] } {
  const path: NodeId[] = [];
  let cur = d.root;
  while (cur !== null) {
    const n = d.nodes[cur];
    path.push(cur);
    const i = slotOf(n, key);
    rec.stats.comparisons += 1;
    if (i < n.keys.length && n.keys[i] === key) {
      rec.push('found', `${key} encontrada en el nodo ${n.keys.join(' ')}`, d, [cur], path);
      return { hit: cur, path };
    }
    if (isLeaf(n)) break;
    rec.push('compare', `${key} no está en ${n.keys.join(' ')}: bajar al hijo ${i}`, d, [cur], path);
    cur = n.children[i];
  }
  return { hit: null, path };
}

function insertBtree(model: BTreeModel, key: number): OpResult<BTreeModel> {
  const rec = new StepRecorder<BTreeModel>(toView);
  const { hit, path } = locate(model, key, rec);
  if (hit !== null) {
    rec.push('done', `La clave ${key} ya existe; el árbol no cambia`, model, [hit], path);
    return rec.result(model);
  }
  const d = cloneBtree(model);
  const t = d.t;
  if (d.root === null) {
    d.root = newNode(d, [key], []);
    rec.push('place', `Insertar ${key} como raíz`, d, [d.root], [d.root]);
    rec.push('done', 'Operación terminada', d, [d.root], [d.root]);
    return rec.result(d);
  }
  if (d.nodes[d.root].keys.length === 2 * t - 1) {
    const oldRoot = d.root;
    const newRoot = newNode(d, [], [oldRoot]);
    d.root = newRoot;
    splitChild(d, newRoot, 0, rec);
  }
  let cur = d.root as NodeId;
  const walk: NodeId[] = [];
  while (true) {
    const n = d.nodes[cur];
    walk.push(cur);
    if (isLeaf(n)) {
      const at = slotOf(n, key);
      n.keys.splice(at, 0, key);
      rec.push('place', `Insertar ${key} en la hoja, posición ${at}`, d, [cur], walk);
      break;
    }
    let i = slotOf(n, key);
    if (d.nodes[n.children[i]].keys.length === 2 * t - 1) {
      splitChild(d, cur, i, rec);
      if (key > n.keys[i]) i += 1;
    }
    rec.push('descend', `Bajar al hijo ${i} para insertar ${key}`, d, [cur], walk);
    cur = n.children[i];
  }
  rec.push('done', 'Operación terminada', d, [cur], walk);
  return rec.result(d);
}

/** Máximo del subárbol `id` (su última clave). */
function maxKey(d: BTreeModel, id: NodeId): number {
  let cur = d.nodes[id];
  while (!isLeaf(cur)) cur = d.nodes[cur.children[cur.children.length - 1]];
  return cur.keys[cur.keys.length - 1];
}

function minKey(d: BTreeModel, id: NodeId): number {
  let cur = d.nodes[id];
  while (!isLeaf(cur)) cur = d.nodes[cur.children[0]];
  return cur.keys[0];
}

/** Fusiona el hijo i+1 de `parent` dentro del hijo i, bajando la clave separadora. */
function merge(d: BTreeModel, parentId: NodeId, i: number, rec: StepRecorder<BTreeModel>): NodeId {
  const parent = d.nodes[parentId];
  const left = d.nodes[parent.children[i]];
  const right = d.nodes[parent.children[i + 1]];
  const sep = parent.keys[i];
  left.keys = [...left.keys, sep, ...right.keys];
  left.children = [...left.children, ...right.children];
  parent.keys.splice(i, 1);
  parent.children.splice(i + 1, 1);
  delete d.nodes[right.id];
  if (parentId === d.root && parent.keys.length === 0) {
    d.root = left.id;
    delete d.nodes[parentId];
  }
  rec.push('merge', `Fusionar hijos ${i} y ${i + 1} con la clave ${sep}`, d, [left.id], [left.id], left.id);
  return left.id;
}

/** Garantiza que el hijo `i` tenga al menos t claves antes de descender. Devuelve el índice válido. */
function ensureChildHasT(d: BTreeModel, parentId: NodeId, i: number, rec: StepRecorder<BTreeModel>): number {
  const t = d.t;
  const parent = d.nodes[parentId];
  const child = d.nodes[parent.children[i]];
  if (child.keys.length >= t) return i;
  const leftSib = i > 0 ? d.nodes[parent.children[i - 1]] : null;
  const rightSib = i + 1 < parent.children.length ? d.nodes[parent.children[i + 1]] : null;
  if (leftSib && leftSib.keys.length >= t) {
    child.keys.unshift(parent.keys[i - 1]);
    parent.keys[i - 1] = leftSib.keys.pop() as number;
    if (!isLeaf(leftSib)) child.children.unshift(leftSib.children.pop() as NodeId);
    rec.push('borrow', `Préstamo desde la izquierda: ${parent.keys[i - 1]} sube al padre`, d, [child.id], [parentId, child.id], child.id);
    return i;
  }
  if (rightSib && rightSib.keys.length >= t) {
    child.keys.push(parent.keys[i]);
    parent.keys[i] = rightSib.keys.shift() as number;
    if (!isLeaf(rightSib)) child.children.push(rightSib.children.shift() as NodeId);
    rec.push('borrow', `Préstamo desde la derecha: ${parent.keys[i]} sube al padre`, d, [child.id], [parentId, child.id], child.id);
    return i;
  }
  if (i + 1 < parent.children.length) {
    merge(d, parentId, i, rec);
    return i;
  }
  merge(d, parentId, i - 1, rec);
  return i - 1;
}

function deleteFrom(d: BTreeModel, nodeId: NodeId, key: number, rec: StepRecorder<BTreeModel>, path: NodeId[]): boolean {
  const n = d.nodes[nodeId];
  const i = slotOf(n, key);
  const found = i < n.keys.length && n.keys[i] === key;
  rec.stats.comparisons += 1;
  if (isLeaf(n)) {
    if (!found) return false;
    n.keys.splice(i, 1);
    rec.push('remove', `Eliminar ${key} de la hoja`, d, [nodeId], path);
    return true;
  }
  if (found) {
    const left = d.nodes[n.children[i]];
    const right = d.nodes[n.children[i + 1]];
    if (left.keys.length >= d.t) {
      const pred = maxKey(d, left.id);
      rec.push('successor', `${key} es interna: reemplazar por su predecesor ${pred}`, d, [nodeId], path);
      n.keys[i] = pred;
      return deleteFrom(d, left.id, pred, rec, [...path, left.id]);
    }
    if (right.keys.length >= d.t) {
      const succ = minKey(d, right.id);
      rec.push('successor', `${key} es interna: reemplazar por su sucesor ${succ}`, d, [nodeId], path);
      n.keys[i] = succ;
      return deleteFrom(d, right.id, succ, rec, [...path, right.id]);
    }
    const merged = merge(d, nodeId, i, rec);
    return deleteFrom(d, merged, key, rec, [...path, merged]);
  }
  const idx = ensureChildHasT(d, nodeId, i, rec);
  // Si la fusión vació la raíz, la nueva raíz es el nodo fusionado: continuar desde ella.
  if (!d.nodes[nodeId]) return deleteFrom(d, d.root as NodeId, key, rec, [d.root as NodeId]);
  const childId = d.nodes[nodeId].children[idx];
  return deleteFrom(d, childId, key, rec, [...path, childId]);
}

function removeBtree(model: BTreeModel, key: number): OpResult<BTreeModel> {
  const rec = new StepRecorder<BTreeModel>(toView);
  const d = cloneBtree(model);
  if (d.root === null) {
    rec.push('notFound', `${key} no está en el árbol; nada que eliminar`, model, [], []);
    rec.push('done', 'Operación terminada', model, [], []);
    return rec.result(model);
  }
  const ok = deleteFrom(d, d.root, key, rec, [d.root]);
  if (!ok) {
    rec.push('notFound', `${key} no está en el árbol`, model, [], []);
    rec.push('done', 'Operación terminada', model, [], []);
    return rec.result(model);
  }
  if (d.root !== null && d.nodes[d.root].keys.length === 0) {
    const old = d.root;
    d.root = d.nodes[old].children.length > 0 ? d.nodes[old].children[0] : null;
    delete d.nodes[old];
  }
  rec.push('done', 'Operación terminada', d, d.root === null ? [] : [d.root], d.root === null ? [] : [d.root]);
  return rec.result(d);
}

function searchBtree(model: BTreeModel, key: number): OpResult<BTreeModel> {
  const rec = new StepRecorder<BTreeModel>(toView);
  const { hit, path } = locate(model, key, rec);
  if (hit === null) rec.push('notFound', `${key} no está en el árbol`, model, [], path);
  rec.push('done', 'Búsqueda terminada', model, hit === null ? [] : [hit], path);
  return rec.result(model);
}

/** Verificación: ocupación entre t−1 y 2t−1 (raíz ≥ 1), hojas al mismo nivel, orden global. */
export function checkBtree(m: BTreeModel): InvariantReport {
  const t = m.t;
  let occupancy = true;
  let leavesEqual = true;
  let sorted = true;
  const leafDepths = new Set<number>();
  const walk = (id: NodeId, depth: number, isRoot: boolean) => {
    const n = m.nodes[id];
    if (n.keys.length > 2 * t - 1) occupancy = false;
    if (!isRoot && n.keys.length < t - 1) occupancy = false;
    if (n.keys.some((k, i) => i > 0 && n.keys[i - 1] >= k)) sorted = false;
    if (isLeaf(n)) {
      leafDepths.add(depth);
      return;
    }
    if (n.children.length !== n.keys.length + 1) occupancy = false;
    n.children.forEach((c) => walk(c, depth + 1, false));
  };
  if (m.root !== null) walk(m.root, 0, true);
  leavesEqual = leafDepths.size <= 1;
  const checks = [
    { id: 'occupancy', label: `Ocupación t−1 … 2t−1 (t = ${t})`, ok: occupancy, value: occupancy ? 'cumplida' : 'violada' },
    { id: 'leaves', label: 'Hojas al mismo nivel', ok: leavesEqual, value: leavesEqual ? 'sí' : 'no' },
    { id: 'order', label: 'Claves ordenadas', ok: sorted, value: sorted ? 'sí' : 'no' },
  ];
  return { ok: checks.every((c) => c.ok), checks };
}

export function btreeHeight(m: BTreeModel): number {
  if (m.root === null) return 0;
  let h = 0;
  let cur = m.nodes[m.root];
  while (!isLeaf(cur)) {
    h += 1;
    cur = m.nodes[cur.children[0]];
  }
  return h;
}

export const bTreeAlgorithm: TreeAlgorithm<BTreeModel> = {
  variant: 'btree',
  empty(params: TreeParams) {
    return { t: params.t, root: null, nodes: {}, nextId: 1 };
  },
  insert(model, key: TreeKey) {
    return insertBtree(model, numericKey(key));
  },
  remove(model, key: TreeKey) {
    return removeBtree(model, numericKey(key));
  },
  search(model, key: TreeKey) {
    return searchBtree(model, numericKey(key));
  },
  toView,
  check: checkBtree,
};
