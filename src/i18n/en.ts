import type { Messages } from './es';
import { common } from './en/common';
import { graph } from './en/graph';
import { hash } from './en/hash';
import { home } from './en/home';
import { lib } from './en/lib';
import { list } from './en/list';
import { steps, tree } from './en/tree';

export const en: Messages = {
  ...common,
  home,
  graph,
  steps,
  tree,
  list,
  hash,
  lib,
};
