import type { Messages } from './es';
import { common } from './en/common';
import { curriculum } from './en/curriculum';
import { graph } from './en/graph';
import { guide } from './en/guide';
import { hash } from './en/hash';
import { heap } from './en/heap';
import { home } from './en/home';
import { lessons } from './en/lessons';
import { lib } from './en/lib';
import { quiz } from './en/quiz';
import { list } from './en/list';
import { stack } from './en/stack';
import { topic } from './en/topic';
import { steps, tree } from './en/tree';

export const en: Messages = {
  ...common,
  home,
  graph,
  guide,
  steps,
  tree,
  list,
  hash,
  heap,
  stack,
  lib,
  curriculum,
  topic,
  lessons,
  quiz,
};
