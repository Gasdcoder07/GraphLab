import type { LessonTheory } from '../../es/lessons';

export const heaps: Record<string, LessonTheory> = {
  'arbol-completo': {
    lead: 'A binary heap is a complete tree stored in an array without pointers: the position of each key is enough to know its parent and its children.',
    recall:
      'In 5.1 each node of a binary tree had `left` and `right` pointers, and the height was at least `⌊log₂ n⌋`. Here the shape that reaches that bound is fixed, and the pointers become array indices (1.3).',
    sections: [
      {
        title: 'Complete tree',
        body: [
          'Every level is full except the last one, which fills from left to right. Numbered level by level, the `n` keys take positions `0 … n − 1` of an array, with no gaps.',
          'With height `h` there are between `2^h` and `2^(h+1) − 1` nodes, so the height is exactly `h = ⌊log₂ n⌋` (for `n ≥ 1`).',
        ],
      },
      {
        title: 'Navigating by index',
        body: [
          'With the root at `[0]`, the relations are plain arithmetic. The root has no parent and a child exists only if its index is less than `n`.',
          'A node is a leaf if `2i + 1 ≥ n`. So the last internal node is `⌊n/2⌋ − 1`. Many books put the root at `[1]` and use `⌊i/2⌋`, `2i` and `2i + 1`.',
        ],
        code: [
          'parent(i) = ⌊(i − 1) / 2⌋   (i > 0)',
          'left(i)   = 2i + 1',
          'right(i)  = 2i + 2',
          'last internal: ⌊n/2⌋ − 1',
          'leaves: ⌊n/2⌋ … n − 1',
        ],
      },
      {
        title: 'Heap property',
        body: [
          'In a min-heap every parent is less than or equal to its children, so the minimum is always at `[0]`. In a max-heap it is the other way round. Siblings have no order at all.',
          'Order is only guaranteed along each path from the root. Searching for an arbitrary key costs `O(n)`, because it may be in any branch: a heap does not replace a BST (5.3).',
        ],
      },
    ],
    tryIt: [
      'Hover a node of the tree: its cell in the array lights up, and the other way round.',
      'Look at `Navigating the array` in `Analysis`: it computes the parent and children of the position under the cursor.',
      'Check that each key is smaller than its children, but siblings follow no order: `[1]` holds 3 and `[2]` holds 2.',
    ],
  },
  insertar: {
    lead: 'Insertion keeps the complete shape by placing the key in the first free position, and then restores the order by moving it up (sift-up).',
    recall:
      'The first free position of the complete tree (6.1) is `A[n]`, so adding the key is the `push` of a dynamic array (1.4). What is new is repairing the order with `parent(i)`.',
    sections: [
      {
        title: 'Sift-up',
        body: [
          'The new key enters at `[n]`. While it has higher priority than its parent (smaller in a min-heap, larger in a max-heap), they swap.',
        ],
        code: ['A[n] = k; i = n; n = n + 1', 'while i > 0 and A[i] < A[parent(i)]:', '    swap A[i], A[parent(i)]', '    i = parent(i)'],
      },
      {
        title: 'Why it works',
        body: [
          'The only possible violation is between the rising key and its parent. When they swap, the value that moves down was already valid for that subtree, and the rising key is also valid for the other child.',
          'When the key does not beat its parent, or reaches the root, no violation is left.',
        ],
      },
      {
        title: 'Worst case and average',
        body: [
          'Each swap goes up one level: the worst case is `Θ(log n)`, for instance when inserting a new minimum into a min-heap. If the array has to grow, the bound becomes amortised (1.4).',
          'With a random key and a random heap, the expected number of swaps stays below a constant, about 1.61 (Porter and Simon, 1975): `O(1)`. It is an assumption about the data, not a guarantee.',
        ],
      },
    ],
    tryIt: [
      'The lab has `Insert` ready with the key 0: run it and follow how it rises to the root.',
      'Insert 99: it enters at the first free position and does not move.',
      'Compare the swaps in `Analysis` with the height `h`: they never exceed it.',
    ],
  },
  'extraer-raiz': {
    lead: 'Extracting the root returns the maximum (or minimum) and repairs the heap with the last element, which sinks to its place (sift-down).',
    recall:
      'The complete shape (6.1) only allows removing the last position, not the root. That last key moves to `[0]` and is repaired as in 6.2, but downwards and choosing between two children.',
    sections: [
      {
        title: 'Sift-down',
        body: [
          'The root is saved, the last element moves to `[0]` and is compared with its two children: if either has higher priority, it swaps with the better one. This repeats until no child is better or a leaf is reached.',
          '“Better” means higher priority, and only children with an index below `n` count. With a single key, the heap ends up empty.',
        ],
        code: [
          'if n = 0: error',
          'root = A[0]; A[0] = A[n − 1]; n = n − 1',
          'i = 0',
          'while some child of i beats A[i]:',
          '    m = the better child',
          '    swap A[i], A[m]; i = m',
          'return root',
        ],
      },
      {
        title: 'Cost',
        body: [
          'Each level costs up to two comparisons and there are `⌊log₂ n⌋` levels: `O(log n)` in the worst case. The moved key came from the bottom, so it usually sinks far.',
          'It is the core operation of the priority queue and of heapsort.',
        ],
      },
    ],
    tryIt: [
      'Run `Extract root` on the prepared max-heap: 9 leaves, 1 moves to `[0]` and sinks, swapping with 8 and then with 4.',
      'Note that it always picks the larger child: with the smaller one, the other child would end up above its new parent.',
      'Extract several times in a row: the roots come out in descending order.',
    ],
  },
  heapify: {
    lead: 'Building a heap by inserting one key at a time costs `Θ(n log n)` in the worst case. Floyd’s method does it in `O(n)` by sifting the internal nodes down from the bottom up.',
    recall:
      'It reuses the sift-down of 6.3, now on every internal node. Inserting `n` times (6.2) makes the many bottom keys climb; here the many barely sink.',
    sections: [
      {
        title: 'Bottom-up heapify',
        body: [
          'The leaves, from `⌊n/2⌋` to `n − 1`, are already one-element heaps. The internal nodes are visited from `⌊n/2⌋ − 1` down to `0` and each one sinks with sift-down inside its subtree.',
          'The order matters: on reaching `i`, both its subtrees are already heaps, which is what sift-down needs.',
        ],
        code: ['for i = ⌊n/2⌋ − 1 down to 0:', '    sift-down(i)'],
      },
      {
        title: 'Why it is O(n)',
        body: [
          'A node of height `h` sinks at most `h` levels, and almost all nodes are near the bottom. With a full tree of `n = 15` keys:',
        ],
        table: {
          head: ['Height h', 'Nodes', 'Max swaps'],
          rows: [
            ['0 (leaves)', '8', '0'],
            ['1', '4', '4'],
            ['2', '2', '4'],
            ['3 (root)', '1', '3'],
          ],
        },
      },
      {
        title: 'The proof',
        body: [
          'If `n = 2^(H+1) − 1`, there are `2^(H−h)` nodes of height `h`. Adding `h` for every node gives less than `n`.',
          'It holds for any `n`: at most `n` swaps and `2n` comparisons. That is `O(n)`, even though a single sift-down costs `O(log n)`.',
          'With keys in random order, inserting one by one is also linear on average. Floyd guarantees it in the worst case.',
        ],
        code: ['Σ h · 2^(H−h)   (h = 0 … H)', '= 2^(H+1) − H − 2', '= n − H − 1  <  n'],
      },
    ],
    tryIt: [
      'The `Build` field holds ten unordered values: run it and watch the dashed ring on the root of the subtree being sifted.',
      'Count the `Sift` steps: they start at `[4]` and end at the root.',
      'Leave the field empty and build again: the array is already a heap and there are no swaps.',
    ],
  },
  'cola-prioridad': {
    lead: 'A priority queue is an ADT: insert an element with a priority and always remove the highest-priority one. The heap is its usual implementation.',
    recall:
      'A queue (3.3) serves in order of arrival; here priority rules. Both operations are already known: insert with sift-up (6.2) and extract the root (6.3).',
    sections: [
      {
        title: 'Implementations compared',
        table: {
          head: ['Implementation', 'Insert', 'Extract the minimum', 'Peek the minimum'],
          rows: [
            ['Unsorted array', 'O(1)', 'O(n)', 'O(n)'],
            ['Sorted list', 'O(n)', 'O(1)', 'O(1)'],
            ['AVL tree', 'O(log n)', 'O(log n)', 'O(log n)'],
            ['Binary heap', 'O(log n)', 'O(log n)', 'O(1)'],
          ],
        },
      },
      {
        title: 'Reading the table',
        body: [
          'These are worst-case bounds; with growing arrays, the cheap insertions and extractions are amortised (1.4). The sorted list keeps the minimum at `head`.',
          'The unsorted array pays on extraction and the sorted list pays on insertion. The heap orders just enough and spreads the cost.',
          'Among keys of equal priority, a heap does not guarantee order of arrival.',
        ],
      },
      {
        title: 'Uses',
        body: [
          'Task schedulers, event simulation ordered by time, Dijkstra’s algorithm (shortest paths in graphs) and Huffman coding rely on a priority queue.',
          'The heap matches the costs of an AVL tree (5.6) for these operations without pointers or rotations.',
        ],
      },
    ],
    tryIt: [
      'Run `Extract root` several times on the random min-heap: the values come out in increasing order.',
      'Interleave insertions and extractions: the root is always the minimum of what is left.',
      'Notice that the array is not sorted: a heap only guarantees who comes first.',
    ],
  },
  heapsort: {
    lead: 'Heapsort sorts an array in place in `O(n log n)`: it builds a max-heap and extracts the root `n − 1` times, leaving each maximum at the end.',
    recall:
      'It combines Floyd’s construction (6.4) with extraction (6.3). The position the heap frees when it shrinks is exactly where the extracted key goes.',
    sections: [
      {
        title: 'Algorithm',
        body: [
          'On each round the root (the heap maximum) swaps with the last heap element. That last slot joins the sorted zone, the heap shrinks by one and the new root sinks.',
        ],
        code: ['build max-heap', 'for end = n − 1 down to 1:', '    swap A[0], A[end]', '    size = end', '    sift-down(0)'],
      },
      {
        title: 'Properties',
        body: [
          'Building costs `O(n)` and then there are `n − 1` sift-downs of `O(log n)`: `Θ(n log n)` in the worst case. With an iterative sift-down it uses `O(1)` extra memory.',
          'With distinct keys, not even the best case goes below `Θ(n log n)`. If all keys are equal, nothing sinks and the cost is `O(n)`.',
          'It is not stable: with two equal keys `[5a, 5b]`, the first swap leaves `[5b, 5a]`. With a min-heap the result ends up in descending order.',
        ],
      },
    ],
    tryIt: [
      'Run `Heapsort`: the prepared heap is already a max-heap, so it goes straight to extracting. The sorted zone appears hatched and leaves the tree.',
      'Follow the root: on each round it gets fixed at the last free position.',
      'When it finishes, `Insert` and `Extract root` are blocked: use `Build` with an empty field to get a heap back.',
    ],
  },
};
