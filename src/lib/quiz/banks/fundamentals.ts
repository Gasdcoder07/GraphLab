import { numericDistractors, pick, randInt, shuffle, uniqueDistractors } from '../sample';
import { param, type QuizBank } from '../types';

/* Banco de la evaluación de Fundamentos (tema 01). Textos en `i18n/{es,en}/quizBanks/fundamentals.ts`. */

/** Órdenes de crecimiento, de menor a mayor. */
export const GROWTH = ['1', 'log n', 'n', 'n log n', 'n²', 'n³', '2ⁿ'] as const;
export type Growth = (typeof GROWTH)[number];

export const bigO = (g: Growth): string => `O(${g})`;

export interface CostTerm {
  coef: number;
  growth: Growth;
}

/** `f(n)` como suma de términos; el dominante tiene el coeficiente más pequeño. */
export interface DominantParams {
  terms: CostTerm[];
}

const termText = ({ coef, growth }: CostTerm): string => {
  if (growth === '1') return String(coef);
  if (growth === 'log n') return `${coef} log n`;
  if (growth === '2ⁿ') return `${coef}·2ⁿ`;
  return `${coef}${growth}`;
};

/** `f(n)` en una línea: `3n² + 400n log n + 9000`. */
export const polyText = (terms: readonly CostTerm[]): string => terms.map(termText).join(' + ');

const rank = (g: Growth): number => GROWTH.indexOf(g);

export function dominantGrowth(terms: readonly CostTerm[]): Growth {
  return terms.reduce((best, t) => (rank(t.growth) > rank(best) ? t.growth : best), terms[0].growth);
}

/**
 * Doble bucle: `rect` recorre `j` en `0 … m−1` para cada `i`; `tri` empieza
 * en `j = i + 1` (todos los pares `i < j`).
 */
export interface LoopParams {
  kind: 'rect' | 'tri';
  n: number;
  m: number;
}

export const loopCount = (p: LoopParams): number => (p.kind === 'rect' ? p.n * p.m : (p.n * (p.n - 1)) / 2);

/** Dirección de `A[i]` con `dir(A[i]) = base + i·s`. */
export interface AddressParams {
  base: number;
  size: number;
  index: number;
}

export const address = (p: AddressParams): number => p.base + p.index * p.size;

/** Arreglo estático con `values` en `A[0 … n−1]`, capacidad `m`, inserción en `index`. */
export interface ShiftParams {
  values: number[];
  m: number;
  index: number;
}

/** Arreglo dinámico vacío con capacidad inicial `initial`, tras `n` pushes con crecimiento ×2. */
export interface GrowthParams {
  initial: number;
  n: number;
}

export interface GrowthResult {
  capacity: number;
  /** Elementos copiados en total al crecer. */
  copies: number;
  /** Elementos copiados en el último crecimiento. */
  lastCopy: number;
}

/** Simula `n` pushes sobre un arreglo dinámico (mismo algoritmo que `arrayPush` de `lib/stacks`). */
export function dynamicPushes(initial: number, n: number): GrowthResult {
  let capacity = initial;
  let size = 0;
  let copies = 0;
  let lastCopy = 0;
  for (let k = 0; k < n; k += 1) {
    if (size === capacity) {
      copies += size;
      lastCopy = size;
      capacity *= 2;
    }
    size += 1;
  }
  return { capacity, copies, lastCopy };
}

const growthParams = (rand: () => number): GrowthParams => {
  const initial = pick(rand, [1, 2, 4]);
  return { initial, n: randInt(rand, initial + 2, 40) };
};

export const fundamentalsBank: QuizBank = {
  topic: 'fundamentals',
  questions: [
    { kind: 'choice', id: 'f-01', lesson: 'que-es', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'f-02', lesson: 'que-es', correct: true },
    { kind: 'choice', id: 'f-03', lesson: 'que-es', options: 4, correct: 0 },
    { kind: 'choice', id: 'f-04', lesson: 'coste-asintotico', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'f-05', lesson: 'coste-asintotico', correct: false },
    { kind: 'choice', id: 'f-06', lesson: 'coste-asintotico', options: 4, correct: 0 },
    param<LoopParams>({
      id: 'fp-loop',
      lesson: 'coste-asintotico',
      generate: (rand) => {
        const kind = pick(rand, ['rect', 'tri'] as const);
        return kind === 'rect'
          ? { kind, n: randInt(rand, 3, 9), m: randInt(rand, 3, 9) }
          : { kind, n: randInt(rand, 4, 12), m: 0 };
      },
      solve: (p) => String(loopCount(p)),
      distractors: (p, rand) => {
        const { n, m } = p;
        const count = loopCount(p);
        return p.kind === 'rect'
          ? numericDistractors(count, [n + m, n * (m - 1), (n + 1) * (m + 1), (n - 1) * (m - 1)], rand, 1, (n + 1) * (m + 1))
          : numericDistractors(count, [n * n, (n * (n + 1)) / 2, n * (n - 1), ((n - 1) * (n - 2)) / 2], rand, 1, n * n);
      },
    }),
    param<DominantParams>({
      id: 'fp-dominant',
      lesson: 'coste-asintotico',
      generate: (rand) => {
        /* Tres órdenes distintos; el dominante lleva el coeficiente más pequeño (la trampa). */
        const chosen = shuffle(GROWTH, rand)
          .slice(0, 3)
          .sort((a, b) => rank(b) - rank(a));
        const terms: CostTerm[] = chosen.map((growth, i) => ({
          growth,
          coef: i === 0 ? randInt(rand, 1, 5) : randInt(rand, 2, 9) * pick(rand, [10, 100]),
        }));
        return { terms: shuffle(terms, rand) };
      },
      solve: (p) => bigO(dominantGrowth(p.terms)),
      distractors: (p, rand) => {
        const answer = bigO(dominantGrowth(p.terms));
        /* Errores típicos: quedarse con el coeficiente mayor o con otro término presente. */
        const byCoef = [...p.terms].sort((a, b) => b.coef - a.coef).map((t) => bigO(t.growth));
        return uniqueDistractors(answer, [...byCoef, ...shuffle(GROWTH, rand).map(bigO)]);
      },
    }),
    { kind: 'choice', id: 'f-07', lesson: 'arreglos-estaticos', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'f-08', lesson: 'arreglos-estaticos', correct: true },
    param<AddressParams>({
      id: 'fp-address',
      lesson: 'arreglos-estaticos',
      generate: (rand) => ({
        base: 16 * randInt(rand, 64, 125),
        size: pick(rand, [2, 4, 8]),
        index: randInt(rand, 2, 9),
      }),
      solve: (p) => String(address(p)),
      distractors: (p, rand) => {
        const { base, size, index } = p;
        /* Desfase de uno, olvidar el tamaño `s` u olvidar la base. */
        return numericDistractors(
          address(p),
          [base + (index - 1) * size, base + index, base + (index + 1) * size, index * size],
          rand,
          0,
          base + 12 * size,
        );
      },
    }),
    param<ShiftParams>({
      id: 'fp-shift',
      lesson: 'arreglos-estaticos',
      generate: (rand) => {
        const n = randInt(rand, 5, 9);
        const values: number[] = [];
        while (values.length < n) {
          const v = randInt(rand, 1, 99);
          if (!values.includes(v)) values.push(v);
        }
        return { values, m: n + randInt(rand, 1, 3), index: randInt(rand, 0, n - 1) };
      },
      solve: (p) => String(p.values.length - p.index),
      distractors: (p, rand) => {
        const n = p.values.length;
        const moves = n - p.index;
        return numericDistractors(moves, [moves - 1, moves + 1, p.index, n], rand, 0, n);
      },
    }),
    { kind: 'choice', id: 'f-09', lesson: 'arreglos-dinamicos', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'f-10', lesson: 'arreglos-dinamicos', correct: false },
    param<GrowthParams>({
      id: 'fp-capacity',
      lesson: 'arreglos-dinamicos',
      generate: growthParams,
      solve: (p) => String(dynamicPushes(p.initial, p.n).capacity),
      distractors: (p, rand) => {
        const { capacity } = dynamicPushes(p.initial, p.n);
        /* Crecer de uno en uno deja `m = n`; desfase de un crecimiento por cada lado. */
        return numericDistractors(capacity, [p.n, capacity / 2, capacity * 2, p.n + 1], rand, 1, capacity * 4);
      },
    }),
    param<GrowthParams>({
      id: 'fp-copies',
      lesson: 'arreglos-dinamicos',
      generate: growthParams,
      solve: (p) => String(dynamicPushes(p.initial, p.n).copies),
      distractors: (p, rand) => {
        const { capacity, copies, lastCopy } = dynamicPushes(p.initial, p.n);
        /* Olvidar el último crecimiento, contar uno de más, o contar escrituras en vez de copias. */
        return numericDistractors(copies, [copies - lastCopy, copies + capacity, p.n, p.n - 1], rand, 0, 2 * p.n + capacity);
      },
    }),
    { kind: 'choice', id: 'f-11', lesson: 'memoria-punteros', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'f-12', lesson: 'memoria-punteros', correct: false },
    { kind: 'choice', id: 'f-13', lesson: 'memoria-punteros', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'f-14', lesson: 'memoria-punteros', correct: true },
  ],
};
