import type { TreeAlgorithm, TreeVariant } from './types';
import { bstAlgorithm } from './bst';
import { avlAlgorithm } from './avl';
import { heapAlgorithm } from './heap';
import { redBlackAlgorithm } from './redBlack';
import { bTreeAlgorithm } from './bTree';
import { trieAlgorithm } from './trie';

/* Los modelos son de forma distinta por variante; la UI los maneja como `unknown`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const TREE_ALGORITHMS: Record<TreeVariant, TreeAlgorithm<any>> = {
  bst: bstAlgorithm,
  avl: avlAlgorithm,
  heap: heapAlgorithm,
  rb: redBlackAlgorithm,
  btree: bTreeAlgorithm,
  trie: trieAlgorithm,
};

export const TREE_VARIANTS: TreeVariant[] = ['bst', 'avl', 'heap', 'rb', 'btree', 'trie'];
