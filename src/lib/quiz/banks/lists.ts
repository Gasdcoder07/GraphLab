import { fromValues, insertAt, removeAt, removeValue, reverse, search, valuesOf } from '../../lists/ops';
import { chainOrder } from '../../lists/trace';
import type { ListModel, ListVariant } from '../../lists/types';
import { numericDistractors, pick, randInt, shuffle, uniqueDistractors } from '../sample';
import { param, type QuizBank } from '../types';

/* Banco de la evaluación de Listas enlazadas (tema 02). Textos en `i18n/{es,en}/quizBanks/lists.ts`. */

/** Valores de head a tail (distintos entre sí). */
export interface ListValuesParams {
  values: number[];
}

/** Búsqueda de `target` (puede no estar en la lista). */
export interface ListSearchParams extends ListValuesParams {
  target: number;
}

/** Inserción de `value` en la posición `index` (desde 0). */
export interface ListInsertParams extends ListValuesParams {
  index: number;
  value: number;
}

/** Eliminación por posición en una lista doble; se pregunta por `prev` del nodo `probe`. */
export interface ListPrevParams extends ListValuesParams {
  index: number;
  probe: number;
}

/** En una circular simple, `hops` saltos `curr = curr.next` desde el nodo `start`. */
export interface ListCircularParams extends ListValuesParams {
  start: number;
  hops: number;
}

/** Secuencia de valores como respuesta sin idioma. */
export const chain = (values: readonly number[]): string => values.join(' → ');

export const build = (values: number[], variant: ListVariant = 'singly'): ListModel => fromValues(variant, values);

/** Valores distintos de 1 a 99. */
function randomValues(rand: () => number, n: number): number[] {
  const values: number[] = [];
  while (values.length < n) {
    const v = randInt(rand, 1, 99);
    if (!values.includes(v)) values.push(v);
  }
  return values;
}

function freshValue(rand: () => number, values: readonly number[]): number {
  let v: number;
  do v = randInt(rand, 1, 99);
  while (values.includes(v));
  return v;
}

/** Inserción por posición sin comprobar rango (para construir distractores). */
const spliceIn = (values: readonly number[], index: number, value: number): number[] => {
  const out = values.slice();
  out.splice(Math.max(0, Math.min(index, out.length)), 0, value);
  return out;
};

const spliceOut = (values: readonly number[], index: number): number[] => values.filter((_, i) => i !== index);

/** Saltos `curr = curr.next` de `search` hasta el valor (su posición, desde 0). */
export const hopsTo = (p: ListSearchParams): number => search(build(p.values), p.target).stats.hops;

/** Nodos comparados por `search` (encontrado o no). */
export const comparisons = (p: ListSearchParams): number => search(build(p.values), p.target).stats.comparisons;

/** Valor al que apunta `prev` del nodo `probe` tras `removeAt(index)` en una lista doble. */
export function prevAfterRemove(p: ListPrevParams): number {
  const model = removeAt(build(p.values, 'doubly'), p.index).model;
  const id = chainOrder(model).find((nid) => model.nodes[nid].value === p.probe)!;
  return model.nodes[model.nodes[id].prev!].value;
}

/** Valor en el que termina `curr` tras `hops` saltos por `next` en una circular simple. */
export function circularLanding(p: ListCircularParams): number {
  const model = build(p.values, 'circular');
  let id = chainOrder(model).find((nid) => model.nodes[nid].value === p.start)!;
  for (let k = 0; k < p.hops; k += 1) id = model.nodes[id].next!;
  return model.nodes[id].value;
}

export const listsBank: QuizBank = {
  topic: 'linked-lists',
  questions: [
    { kind: 'choice', id: 'l-01', lesson: 'lista-simple', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'l-02', lesson: 'lista-simple', correct: false },
    param<ListSearchParams>({
      id: 'lp-hops',
      lesson: 'lista-simple',
      generate: (rand) => {
        const values = randomValues(rand, randInt(rand, 5, 8));
        return { values, target: values[randInt(rand, 1, values.length - 1)] };
      },
      solve: (p) => String(hopsTo(p)),
      distractors: (p, rand) => {
        const h = hopsTo(p);
        return numericDistractors(h, [h + 1, h - 1, p.values.length - 1 - h, p.values.length], rand, 0, p.values.length);
      },
    }),
    { kind: 'choice', id: 'l-03', lesson: 'insertar', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'l-04', lesson: 'insertar', correct: true },
    param<ListInsertParams>({
      id: 'lp-insert',
      lesson: 'insertar',
      generate: (rand) => {
        const values = randomValues(rand, randInt(rand, 5, 7));
        return { values, index: randInt(rand, 1, values.length - 1), value: freshValue(rand, values) };
      },
      solve: (p) => chain(valuesOf(insertAt(build(p.values), p.index, p.value).model)),
      distractors: (p, rand) => {
        const answer = chain(valuesOf(insertAt(build(p.values), p.index, p.value).model));
        /* Errores típicos: insertar detrás del nodo i, delante del i − 1, no enlazar, irse a un extremo. */
        return uniqueDistractors(answer, [
          chain(spliceIn(p.values, p.index + 1, p.value)),
          chain(spliceIn(p.values, p.index - 1, p.value)),
          ...shuffle([chain(p.values), chain([...p.values, p.value]), chain([p.value, ...p.values])], rand),
        ]);
      },
    }),
    { kind: 'choice', id: 'l-05', lesson: 'buscar-eliminar', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'l-06', lesson: 'buscar-eliminar', correct: true },
    param<ListSearchParams>({
      id: 'lp-search',
      lesson: 'buscar-eliminar',
      generate: (rand) => {
        const values = randomValues(rand, randInt(rand, 5, 8));
        /* Un tercio de las veces el valor no está: se recorre la lista entera. */
        const target = rand() < 1 / 3 ? freshValue(rand, values) : pick(rand, values);
        return { values, target };
      },
      solve: (p) => String(comparisons(p)),
      distractors: (p, rand) => {
        const c = comparisons(p);
        return numericDistractors(c, [c - 1, c + 1, p.values.length], rand, 1, p.values.length + 1);
      },
    }),
    param<ListSearchParams>({
      id: 'lp-remove',
      lesson: 'buscar-eliminar',
      generate: (rand) => {
        const values = randomValues(rand, randInt(rand, 5, 7));
        return { values, target: pick(rand, values) };
      },
      solve: (p) => chain(valuesOf(removeValue(build(p.values), p.target).model)),
      distractors: (p, rand) => {
        const answer = chain(valuesOf(removeValue(build(p.values), p.target).model));
        const k = p.values.indexOf(p.target);
        /* Errores típicos: puentear el siguiente o el anterior, no reenlazar, borrar un extremo. */
        const typical: string[] = [];
        if (k + 1 < p.values.length) typical.push(chain(spliceOut(p.values, k + 1)));
        if (k > 0) typical.push(chain(spliceOut(p.values, k - 1)));
        typical.push(chain(p.values));
        return uniqueDistractors(answer, [
          ...typical,
          ...shuffle([chain(spliceOut(p.values, 0)), chain(spliceOut(p.values, p.values.length - 1))], rand),
        ]);
      },
    }),
    { kind: 'choice', id: 'l-07', lesson: 'invertir', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'l-08', lesson: 'invertir', correct: false },
    param<ListValuesParams>({
      id: 'lp-reverse',
      lesson: 'invertir',
      generate: (rand) => ({ values: randomValues(rand, randInt(rand, 4, 9)) }),
      solve: (p) => String(reverse(build(p.values)).stats.relinks),
      distractors: (p, rand) => {
        const n = p.values.length;
        const r = reverse(build(p.values)).stats.relinks;
        /* Errores típicos: olvidar head y tail, olvidar uno de los dos, contar dos punteros por nodo. */
        return numericDistractors(r, [n, n + 1, 2 * n, 2 * n + 2], rand, 2, 2 * n + 2);
      },
    }),
    { kind: 'choice', id: 'l-09', lesson: 'lista-doble', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'l-10', lesson: 'lista-doble', correct: false },
    param<ListPrevParams>({
      id: 'lp-prev',
      lesson: 'lista-doble',
      generate: (rand) => {
        const values = randomValues(rand, randInt(rand, 5, 7));
        const index = randInt(rand, 1, values.length - 2);
        return { values, index, probe: values[index + 1] };
      },
      solve: (p) => String(prevAfterRemove(p)),
      distractors: (p, rand) => {
        const answer = prevAfterRemove(p);
        const i = p.index;
        /* Errores típicos: no actualizar `prev` (sigue en el borrado), confundir con `next`, saltar dos. */
        const typical = [p.values[i], p.values[i + 2], p.values[i - 2]].filter((v) => v !== undefined);
        const others = shuffle(p.values.filter((v) => v !== p.probe), rand);
        return uniqueDistractors(String(answer), [...typical, ...others].map(String));
      },
    }),
    { kind: 'choice', id: 'l-11', lesson: 'circulares', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'l-12', lesson: 'circulares', correct: true },
    param<ListCircularParams>({
      id: 'lp-circular',
      lesson: 'circulares',
      generate: (rand) => {
        const values = randomValues(rand, randInt(rand, 4, 6));
        return { values, start: pick(rand, values), hops: randInt(rand, values.length, 2 * values.length + 2) };
      },
      solve: (p) => String(circularLanding(p)),
      distractors: (p, rand) => {
        const n = p.values.length;
        const s = p.values.indexOf(p.start);
        const at = (i: number) => p.values[((i % n) + n) % n];
        /* Errores típicos: uno de más o de menos, detenerse en tail, contar desde head. */
        const typical = [at(s + p.hops - 1), at(s + p.hops + 1), p.values[n - 1], at(p.hops)];
        return uniqueDistractors(String(circularLanding(p)), [...typical, ...shuffle(p.values, rand)].map(String));
      },
    }),
    { kind: 'choice', id: 'l-13', lesson: 'lista-vs-arreglo', options: 4, correct: 0 },
    { kind: 'choice', id: 'l-14', lesson: 'lista-vs-arreglo', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'l-15', lesson: 'lista-vs-arreglo', correct: false },
    { kind: 'truefalse', id: 'l-16', lesson: 'lista-vs-arreglo', correct: true },
  ],
};
