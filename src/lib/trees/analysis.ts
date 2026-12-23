import type { NodeId, TreeVariant, TreeView } from './types';

export interface Visit {
  id: NodeId;
  text: string;
}

export interface TreeAnalysis {
  /** |V|: nodos. En binarios coincide con las claves. */
  nodeCount: number;
  /** n: elementos almacenados (claves; palabras en el trie). */
  n: number;
  /** h: altura en aristas (0 con un solo nodo o árbol vacío). */
  height: number;
  leaves: number;
  internal: number;
  levels: number;
  /** Cota ⌊log₂ n⌋ ≤ h ≤ n − 1 para árboles binarios; null si no aplica. */
  bound: { low: number; high: number } | null;
  inorder: Visit[];
  preorder: Visit[];
  postorder: Visit[];
  levelOrder: Visit[];
  /** Palabras (trie) en orden lexicográfico. */
  words: string[];
}

const BINARY: TreeVariant[] = ['bst', 'avl', 'rb'];

function visitsOf(view: TreeView, order: 'in' | 'pre' | 'post'): Visit[] {
  const out: Visit[] = [];
  const walk = (id: NodeId | null) => {
    if (id === null) return;
    const node = view.nodes[id];
    const kids = node.children;
    if (order === 'pre') node.keys.forEach((k) => out.push({ id, text: k }));
    if (order === 'in') {
      // Recorrido inorden generalizado: hijo_0, clave_0, hijo_1, clave_1, …
      node.keys.forEach((k, i) => {
        walk(kids[i] ?? null);
        out.push({ id, text: k });
      });
      walk(kids[node.keys.length] ?? null);
      return;
    }
    if (order === 'pre') {
      kids.forEach((c) => walk(c));
      return;
    }
    kids.forEach((c) => walk(c));
    node.keys.forEach((k) => out.push({ id, text: k }));
  };
  walk(view.rootId);
  return out;
}

function levelVisits(view: TreeView): Visit[] {
  const out: Visit[] = [];
  let frontier: NodeId[] = view.rootId === null ? [] : [view.rootId];
  while (frontier.length > 0) {
    const next: NodeId[] = [];
    for (const id of frontier) {
      const node = view.nodes[id];
      node.keys.forEach((k) => out.push({ id, text: k }));
      for (const c of node.children) if (c !== null) next.push(c);
    }
    frontier = next;
  }
  return out;
}

function wordsOf(view: TreeView): string[] {
  const out: string[] = [];
  const dfs = (id: NodeId, prefix: string) => {
    const node = view.nodes[id];
    if (node.mark === 'terminal') out.push(prefix);
    (node.edgeLabels ?? []).forEach((ch, i) => dfs(node.children[i] as NodeId, prefix + ch));
  };
  if (view.rootId !== null) dfs(view.rootId, '');
  return out.sort();
}

/** Altura en aristas, solo con nodos reales: `layout.depth` cuenta además los huecos `null`. */
function heightOf(view: TreeView, id: NodeId | null): number {
  if (id === null) return -1;
  return 1 + Math.max(-1, ...view.nodes[id].children.map((child) => heightOf(view, child)));
}

export function analyzeTree(view: TreeView, variant: TreeVariant): TreeAnalysis {
  const ids = Object.keys(view.nodes).map(Number);
  const nodeCount = ids.length;
  const isTrie = variant === 'trie';
  const n = isTrie
    ? ids.filter((id) => view.nodes[id].mark === 'terminal').length
    : ids.reduce((sum, id) => sum + view.nodes[id].keys.length, 0);
  const leaves = ids.filter((id) => view.nodes[id].children.every((c) => c === null)).length;
  const height = nodeCount === 0 ? 0 : heightOf(view, view.rootId);
  const bound =
    BINARY.includes(variant) && n > 0
      ? { low: Math.floor(Math.log2(n)), high: n - 1 }
      : null;
  return {
    nodeCount,
    n,
    height,
    leaves,
    internal: nodeCount - leaves,
    levels: nodeCount === 0 ? 0 : height + 1,
    bound,
    inorder: isTrie ? [] : visitsOf(view, 'in'),
    preorder: isTrie ? [] : visitsOf(view, 'pre'),
    postorder: isTrie ? [] : visitsOf(view, 'post'),
    levelOrder: isTrie ? [] : levelVisits(view),
    words: isTrie ? wordsOf(view) : [],
  };
}
