import type { NodeId, TreeView } from './types';

/**
 * Arreglo implícito de un árbol binario: el hijo i de la posición p ocupa 2p+1 y 2p+2.
 * Los huecos se marcan con `null`. Para un heap coincide con su arreglo real.
 */
export function implicitArray(view: TreeView): (string | null)[] {
  const out: (string | null)[] = [];
  const place = (id: NodeId | null, slot: number) => {
    if (id === null) return;
    const node = view.nodes[id];
    while (out.length <= slot) out.push(null);
    out[slot] = node.keys.join(' ');
    node.children.forEach((child, i) => place(child, 2 * slot + 1 + i));
  };
  place(view.rootId, 0);
  return out;
}

/** Notación con paréntesis: `50(30(20 ·) 70)`, con `·` para hueco. */
export function parenthesis(view: TreeView, id: NodeId | null = view.rootId): string {
  if (id === null) return '·';
  const node = view.nodes[id];
  const text = node.keys.join(' ');
  const hasChildren = node.children.some((c) => c !== null);
  if (!hasChildren) return text;
  return `${text}(${node.children.map((c) => (c === null ? '·' : parenthesis(view, c))).join(' ')})`;
}
