import { getTopic } from '../../data/curriculum';
import { mulberry32 } from '../trees/seeds';
import type { QuestionDef, QuizBank, QuizInstance, QuizItem, QuizOption } from './types';

/** Preguntas por intento. */
export const QUIZ_SIZE = 10;

/** Distractores por pregunta paramétrica (4 opciones en total). */
export const PARAM_DISTRACTORS = 3;

/** Barajado de Fisher–Yates sobre una copia. */
export function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Entero uniforme en `[lo, hi]`. */
export const randInt = (rand: () => number, lo: number, hi: number): number => lo + Math.floor(rand() * (hi - lo + 1));

/** Elemento uniforme de una lista no vacía. */
export const pick = <T>(rand: () => number, items: readonly T[]): T => items[Math.floor(rand() * items.length)];

/** Distractores distintos entre sí y de la respuesta, en el orden propuesto. */
export function uniqueDistractors(answer: string, candidates: readonly string[], n = PARAM_DISTRACTORS): string[] {
  const out: string[] = [];
  for (const c of candidates) {
    if (out.length >= n) break;
    if (c !== answer && !out.includes(c)) out.push(c);
  }
  return out;
}

/**
 * Distractores numéricos: primero los propuestos (errores típicos), después
 * valores del rango `[lo, hi]` en orden aleatorio hasta completar `n`.
 */
export function numericDistractors(
  answer: number,
  preferred: readonly number[],
  rand: () => number,
  lo: number,
  hi: number,
  n = PARAM_DISTRACTORS,
): string[] {
  const inRange = preferred.filter((v) => Number.isInteger(v) && v >= lo && v <= hi);
  const pool: number[] = [];
  for (let v = lo; v <= hi; v += 1) pool.push(v);
  return uniqueDistractors(String(answer), [...inRange, ...shuffle(pool, rand)].map(String), n);
}

function buildItem(def: QuestionDef, rand: () => number): QuizItem {
  const base = { id: def.id, lesson: def.lesson, kind: def.kind };
  switch (def.kind) {
    case 'truefalse': {
      /* Verdadero y falso siempre en el mismo orden. */
      const options: QuizOption[] = [
        { kind: 'bool', value: true },
        { kind: 'bool', value: false },
      ];
      return { ...base, options, correct: def.correct ? 0 : 1, params: null };
    }
    case 'choice': {
      const order = shuffle(
        Array.from({ length: def.options }, (_, i) => i),
        rand,
      );
      return {
        ...base,
        options: order.map((index) => ({ kind: 'text', index })),
        correct: order.indexOf(def.correct),
        params: null,
      };
    }
    case 'param': {
      const params = def.generate(rand);
      const answer = def.solve(params);
      const values = shuffle([answer, ...uniqueDistractors(answer, def.distractors(params, rand))], rand);
      return {
        ...base,
        options: values.map((text) => ({ kind: 'value', text })),
        correct: values.indexOf(answer),
        params,
      };
    }
  }
}

/**
 * Sortea un intento: reparte el cupo entre las lecciones del tema por rondas
 * (una pregunta por lección y ronda, lecciones en orden aleatorio), presenta
 * las elegidas en el orden de estudio y baraja sus opciones.
 */
export function buildQuiz(bank: QuizBank, seed: number, size = QUIZ_SIZE): QuizInstance {
  const rand = mulberry32(seed);
  const lessonOrder = getTopic(bank.topic).lessons.map((l) => l.id);
  const groups = new Map<string, QuestionDef[]>();
  for (const q of bank.questions) groups.set(q.lesson, [...(groups.get(q.lesson) ?? []), q]);
  const queues = shuffle([...groups.keys()], rand).map((lesson) => shuffle(groups.get(lesson)!, rand));

  const chosen: QuestionDef[] = [];
  const target = Math.min(size, bank.questions.length);
  while (chosen.length < target) {
    for (const queue of queues) {
      const q = queue.shift();
      if (q && chosen.length < target) chosen.push(q);
    }
  }

  const position = (q: QuestionDef) => lessonOrder.indexOf(q.lesson) * 1000 + bank.questions.indexOf(q);
  chosen.sort((a, b) => position(a) - position(b));
  return { topic: bank.topic, seed, items: chosen.map((q) => buildItem(q, rand)) };
}

/** Semilla nueva para un intento (fuera de los tests). */
export const newSeed = (): number => Math.floor(Math.random() * 2 ** 31);
