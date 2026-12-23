import type { heapsQuestions as Es } from '../../es/quizBanks/heaps';
import {
  heapArray,
  QUEUE_EXTRACTIONS,
  type HeapArrayParams,
  type HeapBuildParams,
  type HeapIndexParams,
  type HeapInsertParams,
  type HeapRelation,
  type HeapSizeParams,
} from '../../../lib/quiz/banks/heaps';
import type { HeapVariant } from '../../../lib/heaps/types';

const REL: Record<HeapRelation, string> = {
  parent: 'the parent',
  left: 'the left child',
  right: 'the right child',
};

const FORMULA: Record<HeapRelation, (i: number) => string> = {
  parent: (i) => `⌊(i − 1) / 2⌋ = ⌊(${i} − 1) / 2⌋`,
  left: (i) => `2i + 1 = 2 · ${i} + 1`,
  right: (i) => `2i + 2 = 2 · ${i} + 2`,
};

const better = (v: HeapVariant) => (v === 'min' ? 'smaller' : 'larger');
const extreme = (v: HeapVariant) => (v === 'min' ? 'minimum' : 'maximum');

export const heapsQuestions: typeof Es = {
  'p-01': {
    prompt: 'What is the height of a binary heap with `n` keys?',
    options: ['`⌊log₂ n⌋`', '`n − 1`', '`⌈n / 2⌉`', 'It depends on the insertion order'],
    explanation:
      'It is a complete tree: every level is full except the last, which fills from left to right. So the height is always `⌊log₂ n⌋`, whatever the order of the keys.',
  },
  'p-02': {
    prompt: 'In a min-heap, the left child of every node is less than or equal to the right child.',
    explanation:
      'False. The heap property only relates each parent to its children; there is no order between siblings.',
  },
  'pp-index': {
    prompt: (p: HeapIndexParams) =>
      `In a heap stored in an array with the root at \`[0]\`, what is the index of ${REL[p.rel]} of position ${p.i}?`,
    explanation: (p: HeapIndexParams, answer: string) =>
      `\`${FORMULA[p.rel](p.i)} = ${answer}\`. The formulas \`⌊i/2⌋\`, \`2i\` and \`2i + 1\` belong to the root at \`[1]\`.`,
  },
  'p-03': {
    prompt: 'Where is the new key of an insertion placed before sift-up?',
    options: [
      'In the first free position of the array, `[n]`',
      'At the root, `[0]`, shifting the rest',
      'In the position its order calls for',
      'As a child of the highest-priority leaf',
    ],
    explanation:
      'Taking `[n]` keeps the complete shape with no gaps; afterwards the order can only break on the path from that leaf to the root, and sift-up repairs it.',
  },
  'p-04': {
    prompt: 'A sift-up never makes more swaps than the height of the heap.',
    explanation: 'True. Each swap moves the key up one level and it stops at the root at the latest: `O(log n)`.',
  },
  'pp-insert': {
    prompt: (p: HeapInsertParams) =>
      `In the ${p.variant}-heap ${heapArray(p.items)}, what does the array look like after inserting ${p.key}?`,
    explanation: (p: HeapInsertParams, answer: string) =>
      `${p.key} goes into \`[${p.items.length}]\` and sifts up while it is ${better(p.variant)} than its parent: ${answer}.`,
  },
  'p-05': {
    prompt: 'During the sift-down of a max-heap, which node is the element swapped with?',
    options: [
      'The larger of its children, if it is larger than the element',
      'The left child, whenever it is larger than the element',
      'The smaller of its children',
      'Its parent',
    ],
    explanation:
      'The larger child has to move up: with the smaller one, the other child would end up above its new parent and the heap property would break.',
  },
  'p-06': {
    prompt: 'Sift-down makes at most two comparisons per level.',
    explanation:
      'True. At each level it compares the element with its two children and moves down one; with height `⌊log₂ n⌋`, extracting the root costs `O(log n)`.',
  },
  'pp-extract': {
    prompt: (p: HeapArrayParams) =>
      `The root of the ${p.variant}-heap ${heapArray(p.items)} is extracted. What does the array look like?`,
    explanation: (p: HeapArrayParams, answer: string) =>
      `The last element, ${p.items[p.items.length - 1]}, moves to \`[0]\` and sinks, swapping with the ${better(
        p.variant,
      )} child while that child has higher priority: ${answer}.`,
  },
  'p-07': {
    prompt: "What is the tightest bound for building a heap of `n` keys with Floyd's method?",
    options: ['`O(n)`', '`O(n log n)`', '`O(log n)`', '`O(n²)`'],
    explanation:
      'Half of the nodes are leaves and do no work, a quarter sink at most one level, an eighth two… The sum `Σ h · n/2^(h+1)` is bounded by `n`.',
  },
  'p-08': {
    prompt: "Floyd's method sinks the internal nodes from the root downwards, from `0` to `⌊n/2⌋ − 1`.",
    explanation:
      'False. They are visited the other way round, from `⌊n/2⌋ − 1` down to `0`: that way, when a node sinks, both its subtrees are already heaps.',
  },
  'pp-first': {
    prompt: (p: HeapSizeParams) =>
      `Floyd's method builds a heap of ${p.n} keys. What is the index of the first node it sinks?`,
    explanation: (p: HeapSizeParams, answer: string) =>
      `The leaves take \`⌊n/2⌋ = ${p.n >> 1}\` to \`n − 1 = ${p.n - 1}\` and are already heaps; the last internal node, and the first one to sink, is \`⌊n/2⌋ − 1 = ${answer}\`.`,
  },
  'pp-build': {
    prompt: (p: HeapBuildParams) =>
      `A ${p.variant}-heap is built with Floyd's method from ${heapArray(p.values)}. What array results?`,
    explanation: (p: HeapBuildParams, answer: string) =>
      `The internal nodes sink from \`[${(p.values.length >> 1) - 1}]\` to \`[0]\`, and each sift-down leaves a heap in its subtree: ${answer}. Inserting the keys one by one may give a different valid heap.`,
  },
  'p-09': {
    prompt: 'Which priority queue implementation both inserts and extracts the minimum in `O(log n)`?',
    options: ['A binary heap', 'An unsorted array', 'A sorted list', 'A stack'],
    explanation:
      'The unsorted array inserts in `O(1)` but extracts in `O(n)`; the sorted list, the other way round. The heap balances both costs at `O(log n)`.',
  },
  'p-10': {
    prompt: 'Peeking at the minimum of a min-heap costs `O(1)`.',
    explanation: 'True. The heap property guarantees that the minimum is always at `[0]`.',
  },
  'p-11': {
    prompt: 'Which of these algorithms relies on a priority queue?',
    options: [
      "Dijkstra's algorithm",
      'Binary search',
      'The inorder traversal of a BST',
      'Breadth-first search (BFS)',
    ],
    explanation:
      'At each step Dijkstra takes the vertex with the smallest tentative distance: exactly extracting the minimum. BFS uses a FIFO queue, not a priority one.',
  },
  'pp-queue': {
    prompt: (p: HeapArrayParams) =>
      `On the ${p.variant}-heap ${heapArray(p.items)} the root is extracted ${QUEUE_EXTRACTIONS} times in a row. In what order do the keys come out?`,
    explanation: (p: HeapArrayParams, answer: string) =>
      `Each extraction returns the root, the ${extreme(p.variant)} of what is left: ${answer}. The array is not sorted; it only guarantees which key comes first.`,
  },
  'p-12': {
    prompt: 'What is the tightest bound on the extra memory heapsort needs?',
    options: ['`O(1)`', '`O(n)`', '`O(log n)`', '`O(n log n)`'],
    explanation:
      'It sorts in place: the sorted zone grows at the end of the same array while the heap shrinks, so only a few variables are needed.',
  },
  'p-13': {
    prompt: 'Heapsort is a stable sorting algorithm.',
    explanation:
      'False. Swaps between the root and the end move keys far apart, so two equal keys may change their relative order.',
  },
  'p-14': {
    prompt: 'In what order does heapsort leave the array when run on a min-heap?',
    options: ['Descending', 'Ascending', 'Unsorted: it only works with a max-heap', 'By tree levels'],
    explanation:
      'Each pass leaves the root, the minimum of what is left, in the last free position: the array ends up from largest to smallest.',
  },
  'pp-sort': {
    prompt: (p: HeapArrayParams) =>
      `Heapsort runs on the max-heap ${heapArray(p.items)}. What does the array look like after the first pass (swap and sift-down)?`,
    explanation: (p: HeapArrayParams, answer: string) =>
      `The root ${p.items[0]} is swapped with \`[${p.items.length - 1}]\` and stays fixed in the sorted zone; the new root sinks within the remaining ${
        p.items.length - 1
      } positions: ${answer}.`,
  },
};
