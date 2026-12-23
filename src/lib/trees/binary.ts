import type { NodeId, TreeView, ViewNode } from './types';

/* Base compartida de BST, AVL y rojo-negro: nodos con punteros al padre. */

export interface BNode {
  id: NodeId;
  key: number;
  left: NodeId | null;
  right: NodeId | null;
  parent: NodeId | null;
  /** Altura del subárbol (hojas = 1); la usa AVL. */
  height: number;
  /** Color; la usa rojo-negro (ignorado en BST/AVL). */
  red: boolean;
}

export interface BinaryModel {
  root: NodeId | null;
  nodes: Record<NodeId, BNode>;
  nextId: number;
}

export function emptyBinary(): BinaryModel {
  return { root: null, nodes: {}, nextId: 1 };
}

export function cloneBinary(m: BinaryModel): BinaryModel {
  const nodes: Record<NodeId, BNode> = {};
  for (const id of Object.keys(m.nodes)) {
    const node = m.nodes[Number(id)];
    nodes[Number(id)] = { ...node };
  }
  return { root: m.root, nodes, nextId: m.nextId };
}

export function createNode(m: BinaryModel, key: number, parent: NodeId | null, red = false): NodeId {
  const id = m.nextId;
  m.nextId += 1;
  m.nodes[id] = { id, key, left: null, right: null, parent, height: 1, red };
  return id;
}

export function heightOf(m: BinaryModel, id: NodeId | null): number {
  return id === null ? 0 : m.nodes[id].height;
}

export function updateHeight(m: BinaryModel, id: NodeId): void {
  const node = m.nodes[id];
  node.height = 1 + Math.max(heightOf(m, node.left), heightOf(m, node.right));
}

/** Sustituye el hijo `oldChild` de `parent` (o la raíz si `parent` es null) por `newChild`. */
export function replaceChild(
  m: BinaryModel,
  parent: NodeId | null,
  oldChild: NodeId,
  newChild: NodeId | null,
): void {
  if (parent === null) {
    m.root = newChild;
  } else if (m.nodes[parent].left === oldChild) {
    m.nodes[parent].left = newChild;
  } else {
    m.nodes[parent].right = newChild;
  }
  if (newChild !== null) m.nodes[newChild].parent = parent;
}

/** Rotación a la izquierda alrededor de `x` (su hijo derecho sube). Devuelve el nuevo subárbol. */
export function rotateLeft(m: BinaryModel, x: NodeId): NodeId {
  const xn = m.nodes[x];
  const y = xn.right as NodeId;
  const yn = m.nodes[y];
  xn.right = yn.left;
  if (yn.left !== null) m.nodes[yn.left].parent = x;
  replaceChild(m, xn.parent, x, y);
  yn.left = x;
  xn.parent = y;
  updateHeight(m, x);
  updateHeight(m, y);
  return y;
}

/** Rotación a la derecha alrededor de `x` (su hijo izquierdo sube). */
export function rotateRight(m: BinaryModel, x: NodeId): NodeId {
  const xn = m.nodes[x];
  const y = xn.left as NodeId;
  const yn = m.nodes[y];
  xn.left = yn.right;
  if (yn.right !== null) m.nodes[yn.right].parent = x;
  replaceChild(m, xn.parent, x, y);
  yn.right = x;
  xn.parent = y;
  updateHeight(m, x);
  updateHeight(m, y);
  return y;
}

export function minimumOf(m: BinaryModel, id: NodeId): NodeId {
  let cur = id;
  while (m.nodes[cur].left !== null) cur = m.nodes[cur].left as NodeId;
  return cur;
}

/** Altura real del subárbol (recalculada, no la almacenada): la vista siempre es fiel. */
export function subtreeHeight(m: BinaryModel, id: NodeId | null): number {
  if (id === null) return 0;
  const node = m.nodes[id];
  return 1 + Math.max(subtreeHeight(m, node.left), subtreeHeight(m, node.right));
}

/** Vista de un árbol binario: los `null` quedan como huecos en `children`. */
export function binaryView(
  m: BinaryModel,
  decorate?: (node: BNode) => Pick<ViewNode, 'mark' | 'badge'>,
): TreeView {
  const nodes: Record<NodeId, ViewNode> = {};
  for (const id of Object.keys(m.nodes)) {
    const node = m.nodes[Number(id)];
    nodes[node.id] = {
      id: node.id,
      keys: [String(node.key)],
      children: [node.left, node.right],
      /* En la vista, altura en aristas (una hoja es 0); el modelo cuenta nodos. */
      height: subtreeHeight(m, node.id) - 1,
      ...(decorate ? decorate(node) : {}),
    };
  }
  return { rootId: m.root, nodes };
}

/** Recorre el árbol en orden y devuelve las claves (para verificaciones). */
export function inorderKeys(m: BinaryModel): number[] {
  const out: number[] = [];
  const walk = (id: NodeId | null) => {
    if (id === null) return;
    walk(m.nodes[id].left);
    out.push(m.nodes[id].key);
    walk(m.nodes[id].right);
  };
  walk(m.root);
  return out;
}
