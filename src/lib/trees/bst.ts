import type { OpResult, TreeAlgorithm, TreeKey, TreeParams, TreeView } from './types';
import { StepRecorder, keyText } from './trace';
import {
  binaryView,
  cloneBinary,
  createNode,
  emptyBinary,
  minimumOf,
  replaceChild,
  type BinaryModel,
} from './binary';
import type { NodeId } from './types';
import { checkBinarySearchOrder } from './checks';

export type BstModel = BinaryModel;

/** Recorre desde la raíz comparando; devuelve el nodo hallado (si lo hay) y el camino recorrido. */
export function locate(
  m: BinaryModel,
  key: number,
  rec: StepRecorder<BinaryModel>,
  model: BinaryModel,
): { hit: NodeId | null; last: NodeId | null; path: NodeId[] } {
  const path: NodeId[] = [];
  let cur = m.root;
  let last: NodeId | null = null;
  while (cur !== null) {
    const node = m.nodes[cur];
    path.push(cur);
    last = cur;
    rec.stats.comparisons += 1;
    if (key === node.key) {
      rec.push('found', `${key} = ${node.key}: clave encontrada`, model, [cur], path);
      return { hit: cur, last, path };
    }
    const goLeft = key < node.key;
    const next = goLeft ? node.left : node.right;
    rec.push(
      'compare',
      `${key} ${goLeft ? '<' : '>'} ${node.key}: ir a la ${goLeft ? 'izquierda' : 'derecha'}`,
      model,
      [cur],
      path,
    );
    cur = next;
  }
  return { hit: null, last, path };
}

/** Quita un nodo con 0 o 1 hijo; con 2 hijos copia la clave del sucesor y quita el sucesor. Devuelve el padre estructural afectado. */
export function spliceRemove(
  d: BinaryModel,
  z: NodeId,
  rec: StepRecorder<BinaryModel>,
): NodeId | null {
  const zn = d.nodes[z];
  if (zn.left !== null && zn.right !== null) {
    const s = minimumOf(d, zn.right);
    rec.push('successor', `Sucesor de ${zn.key}: ${d.nodes[s].key}`, d, [s], [z]);
    zn.key = d.nodes[s].key;
    const parent = d.nodes[s].parent;
    replaceChild(d, parent, s, d.nodes[s].right);
    delete d.nodes[s];
    rec.push('remove', `Eliminar el sucesor ${zn.key} de su posición original`, d, [z], [z]);
    return parent;
  }
  const child = zn.left ?? zn.right;
  const parent = zn.parent;
  replaceChild(d, parent, z, child);
  delete d.nodes[z];
  rec.push('remove', `Eliminar ${zn.key}${child === null ? ' (hoja)' : ' y subir su hijo'}`, d, [], parent === null ? [] : [parent]);
  return parent;
}

function toView(m: BinaryModel): TreeView {
  return binaryView(m);
}

/**
 * Núcleo de inserción: coloca la clave sin cerrar la traza (el llamador añade `done`).
 * Si la clave ya existe devuelve el modelo original y `inserted: false`.
 */
export function insertCore(
  model: BinaryModel,
  key: number,
  rec: StepRecorder<BinaryModel>,
): { model: BinaryModel; inserted: boolean; id: NodeId | null; path: NodeId[] } {
  const d = cloneBinary(model);
  if (d.root === null) {
    const id = createNode(d, key, null);
    d.root = id;
    rec.push('place', `Insertar ${key} como raíz`, d, [id], [id]);
    return { model: d, inserted: true, id, path: [id] };
  }
  const loc = locate(d, key, rec, model);
  if (loc.hit !== null) {
    rec.push('found', `La clave ${key} ya existe; el árbol no cambia`, model, [loc.hit], loc.path);
    return { model, inserted: false, id: loc.hit, path: loc.path };
  }
  const parent = loc.last as NodeId;
  const id = createNode(d, key, parent);
  const goLeft = key < d.nodes[parent].key;
  if (goLeft) d.nodes[parent].left = id;
  else d.nodes[parent].right = id;
  const path = [...loc.path, id];
  rec.push(
    'place',
    `Colocar ${key} como hijo ${goLeft ? 'izquierdo' : 'derecho'} de ${d.nodes[parent].key}`,
    d,
    [id],
    path,
  );
  return { model: d, inserted: true, id, path };
}

function insertBst(model: BinaryModel, key: number, rec: StepRecorder<BinaryModel>): OpResult<BinaryModel> {
  const core = insertCore(model, key, rec);
  rec.push('done', core.inserted ? 'Operación terminada' : 'Operación terminada', core.model, core.id === null ? [] : [core.id], core.path);
  return rec.result(core.model);
}

function searchBst(model: BinaryModel, key: number, rec: StepRecorder<BinaryModel>): OpResult<BinaryModel> {
  const loc = locate(model, key, rec, model);
  if (loc.hit === null) {
    rec.push('notFound', `${key} no está en el árbol`, model, [], loc.path);
  }
  rec.push('done', 'Búsqueda terminada', model, loc.hit === null ? [] : [loc.hit], loc.path);
  return rec.result(model);
}

function removeBst(
  model: BinaryModel,
  key: number,
  rec: StepRecorder<BinaryModel>,
  retrace?: (d: BinaryModel, start: NodeId | null, rec: StepRecorder<BinaryModel>) => void,
): OpResult<BinaryModel> {
  const d = cloneBinary(model);
  const loc = locate(d, key, rec, model);
  if (loc.hit === null) {
    rec.push('notFound', `${key} no está en el árbol; nada que eliminar`, model, [], loc.path);
    rec.push('done', 'Operación terminada', model, [], loc.path);
    return rec.result(model);
  }
  const start = spliceRemove(d, loc.hit, rec);
  if (retrace) retrace(d, start, rec);
  const endFocus = start === null ? [] : [start];
  rec.push('done', 'Operación terminada', d, endFocus, start === null ? [] : [start]);
  return rec.result(d);
}

/** Verificación común de los árboles binarios de búsqueda. */
function checkBst(m: BinaryModel) {
  return checkBinarySearchOrder(m);
}

export const bstAlgorithm: TreeAlgorithm<BinaryModel> = {
  variant: 'bst',
  empty(_params: TreeParams) {
    return emptyBinary();
  },
  insert(model, key: TreeKey) {
    return insertBst(model, numericKey(key), new StepRecorder<BinaryModel>(toView));
  },
  remove(model, key: TreeKey) {
    return removeBst(model, numericKey(key), new StepRecorder<BinaryModel>(toView));
  },
  search(model, key: TreeKey) {
    return searchBst(model, numericKey(key), new StepRecorder<BinaryModel>(toView));
  },
  toView,
  check(model) {
    return checkBst(model);
  },
};

export function numericKey(key: TreeKey): number {
  if (typeof key !== 'number' || !Number.isInteger(key)) {
    throw new Error(`Clave no numérica: ${keyText(key)}`);
  }
  return key;
}

export { removeBst, insertBst, searchBst };
