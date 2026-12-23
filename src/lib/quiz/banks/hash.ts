import { h1, h2, mod, nextPrime, probeAt, secondaryPrime } from '../../hash/hashing';
import { fromKeys, silentInsert } from '../../hash/ops';
import { numericDistractors, pick, randInt, shuffle, uniqueDistractors } from '../sample';
import { param, type QuizBank } from '../types';

/* Banco de la evaluación de Tablas hash (tema 04). Textos en `i18n/{es,en}/quiz.ts`. */

const CAPACITIES = [7, 11, 13, 17, 19, 23];

export interface HashKeyParams {
  key: number;
  m: number;
}

/** Tabla de sondeo lineal ya cargada y clave nueva cuyo `h(k)` está ocupado. */
export interface HashTableParams {
  m: number;
  /** Contenido de cada casilla; `null` = vacía. */
  slots: (number | null)[];
  key: number;
}

/** Doble hash: `r` es el primo `R < m` de `h₂`. */
export interface HashH2Params extends HashKeyParams {
  r: number;
}

export interface HashResizeParams {
  m: number;
}

export const seq = (values: number[]): string => values.join(' → ');

function linearTable(rand: () => number): HashTableParams {
  const m = pick(rand, [7, 11, 13]);
  const count = randInt(rand, 3, Math.min(6, m - 3));
  /* Claves que colisionan a propósito: varias con el mismo resto forman un clúster. */
  const base = randInt(rand, 0, m - 1);
  const keys: number[] = [];
  while (keys.length < count) {
    const k = rand() < 0.6 ? base + m * randInt(rand, 1, 8) : randInt(rand, 10, 99);
    if (!keys.includes(k)) keys.push(k);
  }
  const model = fromKeys('linear', m, keys);
  const slots = model.slots.map((s) => (s.kind === 'key' ? s.key : null));
  const occupied = slots.flatMap((s, i) => (s === null ? [] : [i]));
  let key = 0;
  do {
    key = pick(rand, occupied) + m * randInt(rand, 1, 9);
  } while (slots.includes(key));
  return { m, slots, key };
}

function linearInsert(p: HashTableParams): number[] {
  const model = fromKeys(
    'linear',
    p.m,
    p.slots.flatMap((s) => (s === null ? [] : [s])),
  );
  return silentInsert(model, p.key).probes;
}

const probeSeq = (variant: 'linear' | 'quadratic' | 'double', p: HashKeyParams, from = 0): number[] =>
  [0, 1, 2, 3].map((i) => probeAt(variant, p.key, i + from, p.m));

export const hashBank: QuizBank = {
  topic: 'hash-maps',
  questions: [
    { kind: 'choice', id: 'h-01', lesson: 'funcion-hash', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'h-02', lesson: 'funcion-hash', correct: false },
    param<HashKeyParams>({
      id: 'hp-slot',
      lesson: 'funcion-hash',
      generate: (rand) => ({ m: pick(rand, CAPACITIES), key: randInt(rand, 20, 199) }),
      solve: (p) => String(h1(p.key, p.m)),
      distractors: (p, rand) =>
        numericDistractors(
          h1(p.key, p.m),
          [mod(p.key + 1, p.m), Math.floor(p.key / p.m), mod(p.key, p.m - 1), mod(p.key, 10)],
          rand,
          0,
          p.m - 1,
        ),
    }),
    { kind: 'choice', id: 'h-03', lesson: 'encadenamiento', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'h-04', lesson: 'encadenamiento', correct: true },
    { kind: 'choice', id: 'h-05', lesson: 'sondeo-lineal', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'h-06', lesson: 'sondeo-lineal', correct: true },
    param<HashTableParams>({
      id: 'hp-linear',
      lesson: 'sondeo-lineal',
      generate: linearTable,
      solve: (p) => String(linearInsert(p).at(-1)),
      distractors: (p, rand) => {
        const probes = linearInsert(p);
        const last = probes.at(-1)!;
        return numericDistractors(
          last,
          [h1(p.key, p.m), mod(last + 1, p.m), probeAt('quadratic', p.key, probes.length - 1, p.m), mod(last - 1, p.m)],
          rand,
          0,
          p.m - 1,
        );
      },
    }),
    param<HashTableParams>({
      id: 'hp-probes',
      lesson: 'sondeo-lineal',
      generate: linearTable,
      solve: (p) => String(linearInsert(p).length),
      distractors: (p, rand) => {
        const n = linearInsert(p).length;
        const occupied = p.slots.filter((s) => s !== null).length;
        return numericDistractors(n, [n - 1, n + 1, occupied, 1], rand, 1, p.m);
      },
    }),
    { kind: 'choice', id: 'h-07', lesson: 'sondeo-cuadratico', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'h-08', lesson: 'sondeo-cuadratico', correct: false },
    param<HashKeyParams>({
      id: 'hp-quad',
      lesson: 'sondeo-cuadratico',
      generate: (rand) => ({ m: pick(rand, [11, 13, 17, 19]), key: randInt(rand, 20, 199) }),
      solve: (p) => seq(probeSeq('quadratic', p)),
      distractors: (p, rand) => {
        const answer = seq(probeSeq('quadratic', p));
        const h = h1(p.key, p.m);
        const doubled = [0, 1, 2, 3].map((i) => mod(h + 2 * i, p.m));
        const cubed = [0, 1, 2, 3].map((i) => mod(h + i * i * i, p.m));
        const unwrapped = [0, 1, 2, 3].map((i) => h + i * i);
        return uniqueDistractors(
          answer,
          [
            seq(probeSeq('linear', p)),
            seq(probeSeq('quadratic', p, 1)),
            ...shuffle([seq(probeSeq('double', p)), seq(doubled), seq(cubed), seq(unwrapped)], rand),
          ],
        );
      },
    }),
    { kind: 'choice', id: 'h-09', lesson: 'doble-hash', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'h-10', lesson: 'doble-hash', correct: true },
    param<HashH2Params>({
      id: 'hp-h2',
      lesson: 'doble-hash',
      generate: (rand) => {
        const m = pick(rand, [11, 13, 17, 19, 23]);
        return { m, key: randInt(rand, 20, 199), r: secondaryPrime(m) };
      },
      solve: (p) => String(h2(p.key, p.m)),
      distractors: (p, rand) => {
        const r = p.r;
        return numericDistractors(
          h2(p.key, p.m),
          [mod(p.key, r), r - h1(p.key, p.m), h1(p.key, p.m), r - mod(p.key, r) + 1],
          rand,
          0,
          p.m - 1,
        );
      },
    }),
    { kind: 'choice', id: 'h-11', lesson: 'borrado-lapidas', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'h-12', lesson: 'borrado-lapidas', correct: false },
    { kind: 'choice', id: 'h-13', lesson: 'factor-carga', options: 4, correct: 0 },
    { kind: 'truefalse', id: 'h-14', lesson: 'factor-carga', correct: false },
    { kind: 'choice', id: 'h-15', lesson: 'factor-carga', options: 4, correct: 0 },
    param<HashResizeParams>({
      id: 'hp-resize',
      lesson: 'factor-carga',
      generate: (rand) => ({ m: pick(rand, CAPACITIES) }),
      solve: (p) => String(nextPrime(2 * p.m)),
      distractors: (p, rand) =>
        numericDistractors(
          nextPrime(2 * p.m),
          [2 * p.m, nextPrime(p.m + 1), 2 * p.m + 1, nextPrime(2 * p.m + 1)],
          rand,
          2 * p.m - 2,
          2 * p.m + 12,
        ),
    }),
  ],
};
