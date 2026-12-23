import type { TopicId } from '../../data/curriculum';

/*
 * Evaluación teórica por tema (ROADMAP Fase 7, DESIGN.md Parte XIV). Lógica
 * pura y sin idioma: el banco solo fija la estructura y la respuesta correcta;
 * enunciados, opciones y explicaciones viven en `i18n/{es,en}/quiz.ts`,
 * indexados por tema e id de pregunta.
 */

/** Opción múltiple: las opciones son textos del diccionario; `correct` es su índice original. */
export interface ChoiceDef {
  kind: 'choice';
  id: string;
  /** Lección que repasar si se falla (id de ruta de `data/curriculum.ts`). */
  lesson: string;
  /** Número de opciones que tiene el diccionario (lo comprueba el test). */
  options: number;
  correct: number;
}

export interface TrueFalseDef {
  kind: 'truefalse';
  id: string;
  lesson: string;
  correct: boolean;
}

/**
 * Pregunta paramétrica: datos aleatorios resueltos con la lógica de `lib/`.
 * Las respuestas son textos sin idioma (números, secuencias de claves).
 * `distractors` devuelve candidatos en orden de preferencia (errores típicos);
 * el muestreo descarta repetidos y los que coinciden con la respuesta.
 */
export interface ParamDef<P = unknown> {
  kind: 'param';
  id: string;
  lesson: string;
  generate(rand: () => number): P;
  solve(params: P): string;
  distractors(params: P, rand: () => number): string[];
}

export type QuestionDef = ChoiceDef | TrueFalseDef | ParamDef;

/** Declara una paramétrica conservando el tipo de sus parámetros dentro de la definición. */
export function param<P>(def: Omit<ParamDef<P>, 'kind'>): ParamDef {
  return { kind: 'param', ...def } as unknown as ParamDef;
}

export interface QuizBank {
  topic: TopicId;
  questions: QuestionDef[];
}

/** Opción mostrada: texto del diccionario, verdadero/falso o valor calculado. */
export type QuizOption =
  | { kind: 'text'; index: number }
  | { kind: 'bool'; value: boolean }
  | { kind: 'value'; text: string };

export interface QuizItem {
  id: string;
  lesson: string;
  kind: QuestionDef['kind'];
  options: QuizOption[];
  /** Índice de la opción correcta en `options` (ya barajadas). */
  correct: number;
  /** Parámetros generados (solo en las paramétricas). */
  params: unknown;
}

/** Un intento: todo se deriva de `seed`, así que es reproducible. */
export interface QuizInstance {
  topic: TopicId;
  seed: number;
  items: QuizItem[];
}

/** Opción elegida por pregunta (índice en `options`), o `null` sin responder. */
export type QuizAnswers = (number | null)[];

export interface QuizResult {
  score: number;
  total: number;
  /** Porcentaje entero (0–100). */
  percent: number;
  passed: boolean;
  /** Acierto por pregunta. */
  correct: boolean[];
}
