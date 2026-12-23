import type { TopicId } from '../../data/curriculum';
import { fundamentalsBank } from './banks/fundamentals';
import { listsBank } from './banks/lists';
import { stacksBank } from './banks/stacks';
import { heapsBank } from './banks/heaps';
import { graphsBank } from './banks/graphs';
import { hashBank } from './banks/hash';
import { treesBank } from './banks/trees';
import type { QuizBank } from './types';

/** Bancos de evaluación teórica por tema; un tema sin banco todavía no tiene evaluación. */
export const QUIZ_BANKS: Partial<Record<TopicId, QuizBank>> = {
  fundamentals: fundamentalsBank,
  'linked-lists': listsBank,
  'stacks-queues': stacksBank,
  heaps: heapsBank,
  graphs: graphsBank,
  'hash-maps': hashBank,
  trees: treesBank,
};

export function getQuizBank(topic: TopicId): QuizBank | null {
  return QUIZ_BANKS[topic] ?? null;
}
