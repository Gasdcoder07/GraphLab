/**
 * Referencias de cada lección (DESIGN.md XI.7): lecciones previas en las que se
 * apoya y fuentes con las que se contrastó la teoría. Una entrada por lección.
 */
import type { TopicId } from '../curriculum';
import type { LessonRefs } from './types';
import { fundamentals } from './fundamentals';
import { lists } from './lists';
import { stacks } from './stacks';
import { hash } from './hash';
import { trees } from './trees';
import { heaps } from './heaps';
import { graphs } from './graphs';

export type { LessonRefs, LessonSource } from './types';

export const LESSON_REFS: Record<TopicId, Record<string, LessonRefs>> = {
  fundamentals,
  'linked-lists': lists,
  'stacks-queues': stacks,
  'hash-maps': hash,
  trees,
  heaps,
  graphs,
};
