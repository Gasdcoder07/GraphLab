import { bstAlgorithm } from '../../trees/bst';
import { emptyBinary, minimumOf, type BinaryModel } from '../../trees/binary';
import type { NodeId } from '../../trees/types';
import { numericDistractors, pick, randInt, shuffle, uniqueDistractors } from '../sample';
import { param, type QuizBank } from '../types';

/* Banco de la evaluación de Árboles (tema 05). Textos en `i18n/{es,en}/quiz.ts`. */

export type TraversalKind = 'pre' | 'in' | 'post' | 'level';

/** Claves insertadas en ese orden en un BST vacío. */
export interface BstKeysParams {
  keys: number[];
}

export interface TraversalParams extends BstKeysParams {
  order: Exclude<TraversalKind, 'in'>;
}

export interface BstSearchParams extends BstKeysParams {
  target: number;
}

export interface BstRemoveParams extends BstKeysParams {
  /** Clave con dos hijos que se elimina. */
  target: number;
}

export type AvlCase = 'LL' | 'RR' | 'LR' | 'RL';

export interface AvlCaseParams {
  /** Tres claves insertadas en ese orden en un AVL vacío. */
  keys: [number, number, number];
}

export interface MinHeightParams {
  n: number;
}

export function buildBst(keys: readonly number[]): BinaryModel {
  let model = emptyBinary();
  for (const key of keys) model = bstAlgorithm.insert(model, key).model;
  return model;
}

export function traversal(model: BinaryModel, kind: TraversalKind): number[] {
  const out: number[] = [];
  if (kind === 'level') {
    const queue: NodeId[] = model.root === null ? [] : [model.root];
    while (queue.length > 0) {
      const node = model.nodes[queue.shift()!];
      out.push(node.key);
      if (node.left !== null) queue.push(node.left);
      if (node.right !== null) queue.push(node.right);
    }
    return out;
  }
  const walk = (id: NodeId | null) => {
    if (id === null) return;
    const node = model.nodes[id];
    if (kind === 'pre') out.push(node.key);
    walk(node.left);
    if (kind === 'in') out.push(node.key);
    walk(node.right);
    if (kind === 'post') out.push(node.key);
  };
  walk(model.root);
  return out;
}

/** Altura en aristas (−1 para el árbol vacío). */
export function heightEdges(model: BinaryModel, id: NodeId | null = model.root): number {
  if (id === null) return -1;
  const node = model.nodes[id];
  return 1 + Math.max(heightEdges(model, node.left), heightEdges(model, node.right));
}

/** Nodos que compara una búsqueda (hasta encontrarla o llegar a un hueco). */
export function searchComparisons(model: BinaryModel, target: number): number {
  let count = 0;
  let id = model.root;
  while (id !== null) {
    count += 1;
    const node = model.nodes[id];
    if (target === node.key) break;
    id = target < node.key ? node.left : node.right;
  }
  return count;
}

const findId = (model: BinaryModel, key: number): NodeId =>
  Number(Object.keys(model.nodes).find((id) => model.nodes[Number(id)].key === key));

/** Sucesor inorden de un nodo con hijo derecho. */
export function successorKey(model: BinaryModel, key: number): number {
  const node = model.nodes[findId(model, key)];
  return model.nodes[minimumOf(model, node.right!)].key;
}

function maximumKey(model: BinaryModel, id: NodeId): number {
  let cur = id;
  while (model.nodes[cur].right !== null) cur = model.nodes[cur].right!;
  return model.nodes[cur].key;
}

/** Claves distintas de 1 a 99. */
function randomKeys(rand: () => number, n: number): number[] {
  const keys: number[] = [];
  while (keys.length < n) {
    const k = randInt(rand, 1, 99);
    if (!keys.includes(k)) keys.push(k);
  }
  return keys;
}

const line = (keys: number[]): string => keys.join(' ');

/** Caso de rotación según el orden de inserción de tres claves (la del medio acaba en la raíz). */
export function avlCase(keys: readonly [number, number, number]): AvlCase {
  const [a, b] = keys;
  if (b < a) return keys[2] < b ? 'LL' : 'LR';
  return keys[2] > b ? 'RR' : 'RL';
}

export const treesBank: QuizBank = {
  topic: 'trees',
  questions: [
    { kind: 'choice', id: 't-01', lesson: 'terminologia', options: 4, correct: 0 },
    { kind: 'truefalse', id: 't-02', lesson: 'terminologia', correct: true },
    param<MinHeightParams>({
      id: 'tp-minheight',
      lesson: 'terminologia',
      generate: (rand) => ({ n: randInt(rand, 5, 120) }),
      solve: (p) => String(Math.floor(Math.log2(p.n))),
      distractors: (p, rand) => {
        const h = Math.floor(Math.log2(p.n));
        return numericDistractors(h, [h + 1, h - 1, Math.ceil(p.n / 2), p.n - 1], rand, 1, p.n - 1);
      },
    }),
    { kind: 'choice', id: 't-03', lesson: 'recorridos', options: 4, correct: 0 },
    { kind: 'choice', id: 't-04', lesson: 'recorridos', options: 4, correct: 0 },
    param<TraversalParams>({
      id: 'tp-traversal',
      lesson: 'recorridos',
      generate: (rand) => ({ keys: randomKeys(rand, randInt(rand, 5, 7)), order: pick(rand, ['pre', 'post', 'level'] as const) }),
      solve: (p) => line(traversal(buildBst(p.keys), p.order)),
      distractors: (p, rand) => {
        const model = buildBst(p.keys);
        const answer = traversal(model, p.order);
        const others = (['pre', 'in', 'post', 'level'] as const).filter((k) => k !== p.order).map((k) => line(traversal(model, k)));
        return uniqueDistractors(line(answer), [
          ...shuffle(others, rand),
          line(p.keys),
          line([...answer].reverse()),
          line(shuffle(answer, rand)),
          line(shuffle(answer, rand)),
        ]);
      },
    }),
    { kind: 'choice', id: 't-05', lesson: 'bst', options: 4, correct: 0 },
    { kind: 'truefalse', id: 't-06', lesson: 'bst', correct: false },
    param<BstKeysParams>({
      id: 'tp-height',
      lesson: 'bst',
      generate: (rand) => ({ keys: randomKeys(rand, randInt(rand, 6, 8)) }),
      solve: (p) => String(heightEdges(buildBst(p.keys))),
      distractors: (p, rand) => {
        const h = heightEdges(buildBst(p.keys));
        return numericDistractors(h, [h + 1, h - 1, Math.floor(Math.log2(p.keys.length))], rand, 1, p.keys.length - 1);
      },
    }),
    param<BstSearchParams>({
      id: 'tp-search',
      lesson: 'bst',
      generate: (rand) => {
        const keys = randomKeys(rand, randInt(rand, 6, 8));
        /* La mitad de las veces la clave está; si no, cae en un hueco. */
        let target = pick(rand, keys);
        if (rand() < 0.5) {
          do target = randInt(rand, 1, 99);
          while (keys.includes(target));
        }
        return { keys, target };
      },
      solve: (p) => String(searchComparisons(buildBst(p.keys), p.target)),
      distractors: (p, rand) => {
        const c = searchComparisons(buildBst(p.keys), p.target);
        return numericDistractors(c, [c + 1, c - 1, p.keys.length], rand, 1, p.keys.length);
      },
    }),
    { kind: 'choice', id: 't-07', lesson: 'eliminar-bst', options: 4, correct: 0 },
    { kind: 'truefalse', id: 't-08', lesson: 'eliminar-bst', correct: true },
    param<BstRemoveParams>({
      id: 'tp-remove',
      lesson: 'eliminar-bst',
      generate: (rand) => {
        for (;;) {
          const keys = randomKeys(rand, randInt(rand, 7, 9));
          const model = buildBst(keys);
          const twoChildren = Object.values(model.nodes).filter((n) => n.left !== null && n.right !== null);
          if (twoChildren.length > 0) return { keys, target: pick(rand, twoChildren).key };
        }
      },
      solve: (p) => String(successorKey(buildBst(p.keys), p.target)),
      distractors: (p, rand) => {
        const model = buildBst(p.keys);
        const node = model.nodes[findId(model, p.target)];
        const answer = successorKey(model, p.target);
        /* Errores típicos: predecesor, hijo derecho o izquierdo, máximo; después, otras claves del árbol. */
        const typical = [maximumKey(model, node.left!), model.nodes[node.right!].key, model.nodes[node.left!].key, Math.max(...p.keys)];
        const others = shuffle(
          p.keys.filter((k) => k !== p.target),
          rand,
        );
        return uniqueDistractors(String(answer), [...typical, ...others].filter((k) => k !== p.target).map(String));
      },
    }),
    { kind: 'choice', id: 't-09', lesson: 'degeneracion', options: 4, correct: 0 },
    { kind: 'choice', id: 't-10', lesson: 'avl', options: 4, correct: 0 },
    { kind: 'truefalse', id: 't-11', lesson: 'avl', correct: true },
    param<AvlCaseParams>({
      id: 'tp-avl',
      lesson: 'avl',
      generate: (rand) => {
        const [a, b, c] = randomKeys(rand, 3).sort((x, y) => x - y);
        const orders: [number, number, number][] = [
          [c, b, a],
          [a, b, c],
          [c, a, b],
          [a, c, b],
        ];
        return { keys: pick(rand, orders) };
      },
      solve: (p) => avlCase(p.keys),
      distractors: (p, rand) => shuffle(['LL', 'RR', 'LR', 'RL'].filter((c) => c !== avlCase(p.keys)), rand),
    }),
    { kind: 'choice', id: 't-12', lesson: 'rojo-negro', options: 4, correct: 0 },
    { kind: 'truefalse', id: 't-13', lesson: 'rojo-negro', correct: false },
    { kind: 'choice', id: 't-14', lesson: 'b-tree', options: 4, correct: 0 },
    { kind: 'truefalse', id: 't-15', lesson: 'b-tree', correct: true },
    { kind: 'choice', id: 't-16', lesson: 'trie', options: 4, correct: 0 },
    { kind: 'truefalse', id: 't-17', lesson: 'trie', correct: false },
  ],
};
