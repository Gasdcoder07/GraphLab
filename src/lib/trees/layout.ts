import type { NodeId, TreeView } from './types';

export interface LayoutResult {
  /** Posiciones normalizadas en [0, 1]²: x por reparto horizontal, y por profundidad. */
  positions: Record<NodeId, { x: number; y: number }>;
  /** Ancho total en unidades de hueco (para escalar nodos en el lienzo). */
  span: number;
  /** Niveles dibujados menos uno, contando los huecos `null` (no es la altura del árbol). */
  depth: number;
  /** Huecos `null` de los binarios, en su posición normalizada (toggle «Nulos»). */
  holes: { parent: NodeId; x: number; y: number }[];
}

/**
 * Layout ordenado (tidy tree). Cada nodo ocupa el intervalo de sus hijos; los `null`
 * de los binarios reservan un hueco, así la forma es fiel. Nodos multiclave ocupan
 * tantas unidades como claves. Los niveles se reparten en y uniformemente.
 */
export function layoutTree(view: TreeView): LayoutResult {
  if (view.rootId === null) return { positions: {}, span: 1, depth: 0, holes: [] };

  const widths = new Map<NodeId, number>();
  const widthOf = (id: NodeId | null): number => {
    if (id === null) return 1;
    const cached = widths.get(id);
    if (cached !== undefined) return cached;
    const node = view.nodes[id];
    const real = node.children.filter((c) => c !== null);
    const w =
      real.length === 0
        ? Math.max(1, node.keys.length)
        : node.children.reduce<number>((sum, c) => sum + widthOf(c), 0);
    widths.set(id, w);
    return w;
  };

  const raw: Record<NodeId, { center: number; depth: number }> = {};
  const rawHoles: { parent: NodeId; center: number; depth: number }[] = [];
  let maxDepth = 0;
  const place = (id: NodeId, left: number, depth: number) => {
    const w = widthOf(id);
    raw[id] = { center: left + w / 2, depth };
    maxDepth = Math.max(maxDepth, depth);
    let cursor = left;
    for (const child of view.nodes[id].children) {
      if (child === null) {
        rawHoles.push({ parent: id, center: cursor + 0.5, depth: depth + 1 });
        maxDepth = Math.max(maxDepth, depth + 1);
        cursor += 1;
      } else {
        place(child, cursor, depth + 1);
        cursor += widthOf(child);
      }
    }
  };

  const span = widthOf(view.rootId);
  place(view.rootId, 0, 0);

  const yOf = (depth: number) => (maxDepth === 0 ? 0.5 : depth / maxDepth);
  const positions: LayoutResult['positions'] = {};
  for (const id of Object.keys(raw)) {
    const r = raw[Number(id)];
    positions[Number(id)] = { x: r.center / span, y: yOf(r.depth) };
  }
  const holes = rawHoles.map((h) => ({ parent: h.parent, x: h.center / span, y: yOf(h.depth) }));
  return { positions, span, depth: maxDepth, holes };
}
