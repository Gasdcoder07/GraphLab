import type { LessonTheoryMap } from '../es/lessons';
import { fundamentals } from './lessons/fundamentals';
import { lists } from './lessons/lists';
import { stacks } from './lessons/stacks';
import { hash } from './lessons/hash';
import { trees } from './lessons/trees';
import { heaps } from './lessons/heaps';
import { graphs } from './lessons/graphs';

export const lessons: LessonTheoryMap = {
  fundamentals,
  'linked-lists': lists,
  'stacks-queues': stacks,
  'hash-maps': hash,
  trees,
  heaps,
  graphs,
};
