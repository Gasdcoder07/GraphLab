/**
 * Teoría de las lecciones (DESIGN.md XI.6). Una entrada por lección con vista
 * propia, repartidas por tema en `lessons/<tema>.ts`; las que faltan abren su
 * tema con la fila resaltada. Las claves deben existir en `data/curriculum.ts`
 * y coincidir en los dos idiomas (lo comprueba `test/curriculum.test.ts`). En
 * el texto, `código` se muestra en mono.
 */
import type { TopicId } from '../../data/curriculum';
import { fundamentals } from './lessons/fundamentals';
import { lists } from './lessons/lists';
import { stacks } from './lessons/stacks';
import { hash } from './lessons/hash';
import { trees } from './lessons/trees';
import { heaps } from './lessons/heaps';
import { graphs } from './lessons/graphs';

export interface TheoryTable {
  head: string[];
  rows: string[][];
}

export interface TheorySection {
  title: string;
  /** Párrafos. */
  body?: string[];
  /** Líneas de código o notación, en un bloque mono. */
  code?: string[];
  table?: TheoryTable;
}

export interface LessonTheory {
  /** Entradilla: qué se aprende en la lección. */
  lead: string;
  /**
   * Conexión con lo ya visto: qué idea anterior se reutiliza y qué cambia aquí.
   * Obligatoria salvo en 1.1; las lecciones enlazadas van en `data/lessonRefs`.
   */
  recall?: string;
  sections: TheorySection[];
  /** Pasos sugeridos sobre el laboratorio precargado (vacío si la lección es solo teoría). */
  tryIt: string[];
}

export type LessonTheoryMap = Partial<Record<TopicId, Record<string, LessonTheory>>>;

export const lessons: LessonTheoryMap = {
  fundamentals,
  'linked-lists': lists,
  'stacks-queues': stacks,
  'hash-maps': hash,
  trees,
  heaps,
  graphs,
};
