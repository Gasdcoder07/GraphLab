import type { TopicId } from '../../data/curriculum';

/**
 * Temas con evaluación. Lista aparte de `registry.ts` para que el router y los
 * paginadores no arrastren los bancos de preguntas a la carga inicial; un test
 * comprueba que coincide con `QUIZ_BANKS`.
 */
export const QUIZ_TOPICS: readonly TopicId[] = [
  'fundamentals',
  'linked-lists',
  'stacks-queues',
  'heaps',
  'graphs',
  'hash-maps',
  'trees',
];

export const hasQuiz = (topic: TopicId): boolean => QUIZ_TOPICS.includes(topic);
