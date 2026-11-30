import type { InvariantReport, NodeId, OpResult, TreeAlgorithm, TreeKey, TreeParams, TreeView } from './types';
import { StepRecorder } from './trace';

/* Trie de palabras en minúsculas. Hijos ordenados alfabéticamente. */

export const WORD_PATTERN = /^[a-z]{1,12}$/;

export interface TrieNodeT {
  id: NodeId;
  /** Hijos por carácter, en orden alfabético de inserción posterior. */
  children: Record<string, NodeId>;
  terminal: boolean;
}

export interface TrieModel {
  root: NodeId;
  nodes: Record<NodeId, TrieNodeT>;
  nextId: number;
}

export function emptyTrie(): TrieModel {
  return { root: 1, nodes: { 1: { id: 1, children: {}, terminal: false } }, nextId: 2 };
}

function cloneTrie(m: TrieModel): TrieModel {
  const nodes: Record<NodeId, TrieNodeT> = {};
  for (const id of Object.keys(m.nodes)) {
    const n = m.nodes[Number(id)];
    nodes[Number(id)] = { id: n.id, children: { ...n.children }, terminal: n.terminal };
  }
  return { root: m.root, nodes, nextId: m.nextId };
}

function toView(m: TrieModel): TreeView {
  const nodes: TreeView['nodes'] = {};
  for (const id of Object.keys(m.nodes)) {
    const n = m.nodes[Number(id)];
    const labels = Object.keys(n.children).sort();
    nodes[n.id] = {
      id: n.id,
      keys: [],
      children: labels.map((c) => n.children[c]),
      edgeLabels: labels,
      ...(n.terminal ? { mark: 'terminal' as const } : {}),
    };
  }
  return { rootId: m.root, nodes };
}

export function validateWord(word: string): string {
  if (!WORD_PATTERN.test(word)) {
    throw new Error('Palabra inválida: usa de 1 a 12 letras minúsculas sin acentos.');
  }
  return word;
}

function wordKey(key: TreeKey): string {
  if (typeof key !== 'string') throw new Error('El trie opera con palabras, no con números.');
  return validateWord(key);
}

function insertTrie(model: TrieModel, word: string): OpResult<TrieModel> {
  const rec = new StepRecorder<TrieModel>(toView);
  const d = cloneTrie(model);
  let cur = d.root;
  const path: NodeId[] = [cur];
  for (const ch of word) {
    rec.stats.comparisons += 1;
    const next = d.nodes[cur].children[ch];
    if (next !== undefined) {
      rec.push('descend', `Avanzar por la arista «${ch}»`, d, [next], path);
      cur = next;
    } else {
      const id = d.nextId;
      d.nextId += 1;
      d.nodes[id] = { id, children: {}, terminal: false };
      d.nodes[cur].children[ch] = id;
      rec.push('place', `Crear arista «${ch}» desde el nodo actual`, d, [id], [...path, id]);
      cur = id;
    }
    path.push(cur);
  }
  if (d.nodes[cur].terminal) {
    rec.push('found', `«${word}» ya existe; el trie no cambia`, model, [cur], path);
    rec.push('done', 'Operación terminada', model, [cur], path);
    return rec.result(model);
  }
  d.nodes[cur].terminal = true;
  rec.push('place', `Marcar el nodo final como terminal: «${word}»`, d, [cur], path);
  rec.push('done', 'Operación terminada', d, [cur], path);
  return rec.result(d);
}

/** Recorre la palabra; devuelve el último nodo alcanzado y si la ruta existe completa. */
function walk(m: TrieModel, word: string, rec: StepRecorder<TrieModel>): { node: NodeId | null; path: NodeId[] } {
  let cur = m.root;
  const path: NodeId[] = [cur];
  for (const ch of word) {
    rec.stats.comparisons += 1;
    const next = m.nodes[cur].children[ch];
    if (next === undefined) return { node: null, path };
    rec.push('descend', `Avanzar por «${ch}»`, m, [next], [...path, next]);
    path.push(next);
    cur = next;
  }
  return { node: cur, path };
}

function searchTrie(model: TrieModel, word: string): OpResult<TrieModel> {
  const rec = new StepRecorder<TrieModel>(toView);
  const { node, path } = walk(model, word, rec);
  const hit = node !== null && model.nodes[node].terminal;
  if (hit) rec.push('found', `«${word}» está en el trie`, model, [node as NodeId], path);
  else rec.push('notFound', `«${word}» no está en el trie`, model, [], path);
  rec.push('done', 'Búsqueda terminada', model, hit ? [node as NodeId] : [], path);
  return rec.result(model);
}

function removeTrie(model: TrieModel, word: string): OpResult<TrieModel> {
  const rec = new StepRecorder<TrieModel>(toView);
  const { node, path } = walk(model, word, rec);
  if (node === null || !model.nodes[node].terminal) {
    rec.push('notFound', `«${word}» no está en el trie; nada que eliminar`, model, [], path);
    rec.push('done', 'Operación terminada', model, [], path);
    return rec.result(model);
  }
  const d = cloneTrie(model);
  d.nodes[node].terminal = false;
  rec.push('remove', `Desmarcar terminal en «${word}»`, d, [node], path);
  // Poda: quitar hacia arriba los nodos sin hijos y sin palabra que terminen allí.
  for (let i = path.length - 1; i > 0; i -= 1) {
    const id = path[i];
    const n = d.nodes[id];
    if (n.terminal || Object.keys(n.children).length > 0) break;
    const parentId = path[i - 1];
    const ch = Object.keys(d.nodes[parentId].children).find((c) => d.nodes[parentId].children[c] === id) as string;
    delete d.nodes[parentId].children[ch];
    delete d.nodes[id];
    rec.push('remove', `Podar la rama «${ch}»`, d, [parentId], path.slice(0, i));
  }
  rec.push('done', 'Operación terminada', d, [], path.slice(0, 1));
  return rec.result(d);
}

/** Palabras almacenadas, en orden lexicográfico (recorrido en profundidad). */
export function trieWords(m: TrieModel): string[] {
  const out: string[] = [];
  const dfs = (id: NodeId, prefix: string) => {
    const n = m.nodes[id];
    if (n.terminal && prefix.length > 0) out.push(prefix);
    for (const ch of Object.keys(n.children).sort()) dfs(n.children[ch], prefix + ch);
  };
  dfs(m.root, '');
  return out;
}

export function checkTrie(m: TrieModel): InvariantReport {
  const words = trieWords(m);
  let leavesTerminal = true;
  for (const id of Object.keys(m.nodes)) {
    const n = m.nodes[Number(id)];
    if (Number(id) !== m.root && Object.keys(n.children).length === 0 && !n.terminal) leavesTerminal = false;
  }
  const checks = [
    { id: 'leaves', label: 'Hojas terminales', ok: leavesTerminal, value: leavesTerminal ? 'sí' : 'no' },
    { id: 'words', label: 'Palabras almacenadas', ok: true, value: String(words.length) },
  ];
  return { ok: leavesTerminal, checks };
}

export const trieAlgorithm: TreeAlgorithm<TrieModel> = {
  variant: 'trie',
  empty(_params: TreeParams) {
    return emptyTrie();
  },
  insert(model, key) {
    return insertTrie(model, wordKey(key));
  },
  remove(model, key) {
    return removeTrie(model, wordKey(key));
  },
  search(model, key) {
    return searchTrie(model, wordKey(key));
  },
  toView,
  check: checkTrie,
};
