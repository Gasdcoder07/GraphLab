import type { NodeId, TreeVariant, TreeView } from './types';

/* Consultas puras sobre una TreeView para la interacción del lienzo (hover, pulso, clic). */

/** Ruta raíz → `id` (incluidos ambos extremos); vacía si `id` no está en la vista. */
export function pathTo(view: TreeView, id: NodeId): NodeId[] {
  if (view.rootId === null) return [];
  const walk = (current: NodeId, acc: NodeId[]): NodeId[] | null => {
    const next = [...acc, current];
    if (current === id) return next;
    const node = view.nodes[current];
    if (!node) return null;
    for (const child of node.children) {
      if (child === null) continue;
      const found = walk(child, next);
      if (found) return found;
    }
    return null;
  };
  return walk(view.rootId, []) ?? [];
}

/** Subárbol con raíz en `id` (incluido `id`). */
export function subtreeOf(view: TreeView, id: NodeId): Set<NodeId> {
  const out = new Set<NodeId>();
  const stack: NodeId[] = view.nodes[id] ? [id] : [];
  while (stack.length > 0) {
    const current = stack.pop() as NodeId;
    out.add(current);
    for (const child of view.nodes[current].children) {
      if (child !== null && view.nodes[child]) stack.push(child);
    }
  }
  return out;
}

/** Aristas padre → hijo en orden BFS desde `start` (por defecto, la raíz). */
export function bfsEdges(view: TreeView, start: NodeId | null = view.rootId): [NodeId, NodeId][] {
  if (start === null || !view.nodes[start]) return [];
  const edges: [NodeId, NodeId][] = [];
  const queue: NodeId[] = [start];
  while (queue.length > 0) {
    const current = queue.shift() as NodeId;
    for (const child of view.nodes[current].children) {
      if (child === null || !view.nodes[child]) continue;
      edges.push([current, child]);
      queue.push(child);
    }
  }
  return edges;
}

/** Prefijo de un nodo del trie: concatenación de las etiquetas desde la raíz (`ε` = ''). */
export function prefixOf(view: TreeView, id: NodeId): string {
  const path = pathTo(view, id);
  let prefix = '';
  for (let i = 1; i < path.length; i++) {
    const parent = view.nodes[path[i - 1]];
    const index = parent.children.indexOf(path[i]);
    prefix += parent.edgeLabels?.[index] ?? '';
  }
  return prefix;
}

/** Texto que el clic sobre un nodo carga en el campo de operaciones. */
export function pickedText(view: TreeView, variant: TreeVariant, id: NodeId, keyIndex = 0): string {
  const node = view.nodes[id];
  if (!node) return '';
  if (variant === 'trie') return prefixOf(view, id);
  return node.keys[Math.min(Math.max(0, keyIndex), node.keys.length - 1)] ?? '';
}
