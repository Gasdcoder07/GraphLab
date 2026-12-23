import { build, emptyHeap, extract, fromValues, insert } from '../../heaps/ops';
import { before, parentOf, type HeapVariant } from '../../heaps/types';
import { numericDistractors, pick, randInt, shuffle, uniqueDistractors } from '../sample';
import { param, type QuizBank } from '../types';

/* Banco de la evaluación de Heaps (tema 06). Textos en `i18n/{es,en}/quizBanks/heaps.ts`. */

export type HeapRelation = 'parent' | 'left' | 'right';

/** Índice (raíz en `[0]`) y relación que se pregunta. */
export interface HeapIndexParams {
  i: number;
  rel: HeapRelation;
}

/** Heap válido en arreglo. */
export interface HeapArrayParams {
  variant: HeapVariant;
  items: number[];
}

/** Heap válido y clave nueva que sube al menos un nivel. */
export interface HeapInsertParams extends HeapArrayParams {
  key: number;
}

/** Valores sin orden de heap que se construyen con Floyd. */
export interface HeapBuildParams {
  variant: HeapVariant;
  values: number[];
}

export interface HeapSizeParams {
  n: number;
}

/** Extracciones seguidas de la raíz en la pregunta de cola de prioridad. */
export const QUEUE_EXTRACTIONS = 3;

/** Arreglo en una línea: `[1 · 3 · 5]`. */
export const heapArray = (items: readonly number[]): string => `[${items.join(' · ')}]`;

export const seq = (values: readonly number[]): string => values.join(' → ');

export function relationIndex(i: number, rel: HeapRelation): number {
  if (rel === 'parent') return parentOf(i);
  return rel === 'left' ? 2 * i + 1 : 2 * i + 2;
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

const randomVariant = (rand: () => number): HeapVariant => pick(rand, ['min', 'max'] as const);

const swapAt = (a: number[], x: number, y: number) => {
  [a[x], a[y]] = [a[y], a[x]];
};

/**
 * Sift-down sobre una copia, para los distractores. Con `worseChild`, el error
 * típico: intercambiar con el hijo menos prioritario de los dos.
 */
function siftDownArr(items: number[], start: number, n: number, variant: HeapVariant, worseChild = false): void {
  let i = start;
  for (;;) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    let best = i;
    if (l < n && before(variant, items[l], items[best])) best = l;
    if (r < n && before(variant, items[r], items[best])) best = r;
    if (best === i) return;
    let target = best;
    if (worseChild && r < n) target = best === l ? r : l;
    swapAt(items, i, target);
    i = target;
  }
}

/** Sift-up limitado a `maxSwaps` intercambios (`Infinity` = sin límite); `force` sube sin comparar. */
function siftUpArr(items: number[], start: number, variant: HeapVariant, maxSwaps: number, force = false): void {
  let i = start;
  let swaps = 0;
  while (i > 0 && swaps < maxSwaps) {
    const p = parentOf(i);
    if (!force && !before(variant, items[i], items[p])) return;
    swapAt(items, i, p);
    swaps += 1;
    i = p;
  }
}

const sortedFor = (variant: HeapVariant, items: readonly number[]): number[] =>
  [...items].sort((a, b) => (variant === 'min' ? a - b : b - a));

/** Barajados como último recurso para completar los distractores. */
const shuffles = (items: readonly number[], rand: () => number): string[] =>
  [0, 1, 2, 3].map(() => heapArray(shuffle(items, rand)));

export function insertResult(p: HeapInsertParams): number[] {
  return insert({ variant: p.variant, items: [...p.items], heapSize: p.items.length }, p.key).model.items;
}

export function extractResult(p: HeapArrayParams): number[] {
  return extract({ variant: p.variant, items: [...p.items], heapSize: p.items.length }).model.items;
}

export function buildResult(p: HeapBuildParams): number[] {
  return build(emptyHeap(p.variant), p.values).model.items;
}

/** Primera vuelta de heapsort: la raíz pasa al final y el resto se repara como en una extracción. */
export function firstSortPass(p: HeapArrayParams): number[] {
  return [...extractResult(p), p.items[0]];
}

/** Claves que salen al extraer la raíz `QUEUE_EXTRACTIONS` veces. */
export function extractionOrder(p: HeapArrayParams): number[] {
  let model = { variant: p.variant, items: [...p.items], heapSize: p.items.length };
  const out: number[] = [];
  for (let k = 0; k < QUEUE_EXTRACTIONS; k += 1) {
    out.push(model.items[0]);
    model = extract(model).model;
  }
  return out;
}

const randomHeap = (rand: () => number, variant: HeapVariant, lo: number, hi: number): number[] =>
  fromValues(variant, randomKeys(rand, randInt(rand, lo, hi))).items;

export const heapsBank: QuizBank = {
  topic: 'heaps',
  questions: [
    { kind: 'choice', id: 'p-01', lesson: 'arbol-completo', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'p-02', lesson: 'arbol-completo', correct: false },
    param<HeapIndexParams>({
      id: 'pp-index',
      lesson: 'arbol-completo',
      generate: (rand) => ({ i: randInt(rand, 2, 20), rel: pick(rand, ['parent', 'left', 'right'] as const) }),
      solve: (p) => String(relationIndex(p.i, p.rel)),
      distractors: (p, rand) => {
        const { i } = p;
        /* Errores típicos: fórmulas de la convención con raíz en [1] y la relación vecina. */
        const typical: Record<HeapRelation, number[]> = {
          parent: [i >> 1, i - 1, Math.ceil(i / 2), 2 * i + 1],
          left: [2 * i, 2 * i + 2, parentOf(i), 2 * i - 1],
          right: [2 * i + 1, 2 * i, 2 * i + 3, parentOf(i)],
        };
        return numericDistractors(relationIndex(i, p.rel), typical[p.rel], rand, 0, 2 * i + 3);
      },
    }),
    { kind: 'choice', id: 'p-03', lesson: 'insertar', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'p-04', lesson: 'insertar', correct: true },
    param<HeapInsertParams>({
      id: 'pp-insert',
      lesson: 'insertar',
      generate: (rand) => {
        for (;;) {
          const variant = randomVariant(rand);
          const items = randomHeap(rand, variant, 6, 9);
          const key = randInt(rand, 1, 99);
          if (items.includes(key)) continue;
          const p = { variant, items, key };
          /* Solo claves que suben al menos un nivel. */
          if (insertResult(p)[items.length] !== key) return p;
        }
      },
      solve: (p) => heapArray(insertResult(p)),
      distractors: (p, rand) => {
        const appended = [...p.items, p.key];
        const last = appended.length - 1;
        const answer = insertResult(p);
        const swaps = (() => {
          let s = 0;
          for (let i = last; i > 0 && answer[i] !== p.key; i = parentOf(i)) s += 1;
          return s;
        })();
        const short = [...appended];
        siftUpArr(short, last, p.variant, swaps - 1);
        const toRoot = [...appended];
        siftUpArr(toRoot, last, p.variant, Infinity, true);
        const flipped = [...appended];
        siftUpArr(flipped, last, p.variant === 'min' ? 'max' : 'min', Infinity);
        return uniqueDistractors(heapArray(answer), [
          heapArray(appended),
          heapArray(short),
          heapArray(toRoot),
          heapArray([p.key, ...p.items]),
          heapArray(flipped),
          heapArray(sortedFor(p.variant, appended)),
          ...shuffles(appended, rand),
        ]);
      },
    }),
    { kind: 'choice', id: 'p-05', lesson: 'extraer-raiz', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'p-06', lesson: 'extraer-raiz', correct: true },
    param<HeapArrayParams>({
      id: 'pp-extract',
      lesson: 'extraer-raiz',
      generate: (rand) => {
        const variant = randomVariant(rand);
        return { variant, items: randomHeap(rand, variant, 6, 10) };
      },
      solve: (p) => heapArray(extractResult(p)),
      distractors: (p, rand) => {
        const n = p.items.length - 1;
        const moved = [p.items[n], ...p.items.slice(1, n)];
        const worse = [...moved];
        siftDownArr(worse, 0, n, p.variant, true);
        const rest = p.items.slice(1);
        return uniqueDistractors(heapArray(extractResult(p)), [
          heapArray(worse),
          heapArray(moved),
          heapArray(rest),
          heapArray(sortedFor(p.variant, rest)),
          ...shuffles(rest, rand),
        ]);
      },
    }),
    { kind: 'choice', id: 'p-07', lesson: 'heapify', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'p-08', lesson: 'heapify', correct: false },
    param<HeapSizeParams>({
      id: 'pp-first',
      lesson: 'heapify',
      generate: (rand) => ({ n: randInt(rand, 5, 15) }),
      solve: (p) => String((p.n >> 1) - 1),
      distractors: (p, rand) => {
        const h = p.n >> 1;
        return numericDistractors(h - 1, [h, p.n - 1, Math.ceil(p.n / 2), h - 2], rand, 0, p.n - 1);
      },
    }),
    param<HeapBuildParams>({
      id: 'pp-build',
      lesson: 'heapify',
      generate: (rand) => {
        for (;;) {
          const variant = randomVariant(rand);
          const values = randomKeys(rand, randInt(rand, 7, 9));
          const p = { variant, values };
          /* Que la construcción mueva algo: los valores no deben ser ya un heap. */
          if (heapArray(buildResult(p)) !== heapArray(values)) return p;
        }
      },
      solve: (p) => heapArray(buildResult(p)),
      distractors: (p, rand) => {
        const n = p.values.length;
        /* Error típico: recorrer los nodos internos de arriba abajo. */
        const topDown = [...p.values];
        for (let i = 0; i < n >> 1; i += 1) siftDownArr(topDown, i, n, p.variant);
        return uniqueDistractors(heapArray(buildResult(p)), [
          heapArray(fromValues(p.variant, p.values).items),
          heapArray(topDown),
          heapArray(sortedFor(p.variant, p.values)),
          heapArray(p.values),
          ...shuffles(p.values, rand),
        ]);
      },
    }),
    { kind: 'choice', id: 'p-09', lesson: 'cola-prioridad', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'p-10', lesson: 'cola-prioridad', correct: true },
    { kind: 'choice', id: 'p-11', lesson: 'cola-prioridad', options: 4, correct: 0 },
    param<HeapArrayParams>({
      id: 'pp-queue',
      lesson: 'cola-prioridad',
      generate: (rand) => {
        const variant = randomVariant(rand);
        return { variant, items: randomHeap(rand, variant, 7, 10) };
      },
      solve: (p) => seq(extractionOrder(p)),
      distractors: (p, rand) => {
        const k = QUEUE_EXTRACTIONS;
        const answer = extractionOrder(p);
        const opposite = sortedFor(p.variant === 'min' ? 'max' : 'min', p.items).slice(0, k);
        const others = Array.from({ length: 4 }, () => [p.items[0], ...shuffle(p.items.slice(1), rand).slice(0, k - 1)]);
        return uniqueDistractors(seq(answer), [
          seq(p.items.slice(0, k)),
          seq([p.items[0], p.items[2], p.items[1]]),
          seq(opposite),
          seq([...answer].reverse()),
          ...others.map(seq),
        ]);
      },
    }),
    { kind: 'choice', id: 'p-12', lesson: 'heapsort', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'p-13', lesson: 'heapsort', correct: false },
    { kind: 'choice', id: 'p-14', lesson: 'heapsort', options: 4, correct: 0 },
    param<HeapArrayParams>({
      id: 'pp-sort',
      lesson: 'heapsort',
      generate: (rand) => ({ variant: 'max', items: randomHeap(rand, 'max', 6, 9) }),
      solve: (p) => heapArray(firstSortPass(p)),
      distractors: (p, rand) => {
        const n = p.items.length;
        const swapped = [...p.items];
        swapAt(swapped, 0, n - 1);
        const worse = [...swapped];
        siftDownArr(worse, 0, n - 1, p.variant, true);
        return uniqueDistractors(heapArray(firstSortPass(p)), [
          heapArray(swapped),
          heapArray(worse),
          heapArray([...p.items.slice(1), p.items[0]]),
          heapArray(sortedFor('min', p.items)),
          ...shuffles(p.items, rand),
        ]);
      },
    }),
  ],
};
