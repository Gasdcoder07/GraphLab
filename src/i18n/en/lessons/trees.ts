import type { LessonTheory } from '../../es/lessons';

export const trees: Record<string, LessonTheory> = {
  terminologia: {
    lead: 'A tree is a hierarchical structure: it is empty, or it has a root node with subtrees hanging from it that share no nodes. It organizes data when order or hierarchy matters.',
    recall:
      'As in a singly linked list (2.1), each element is a node joined to others by pointers. The difference: a node can point to several children, so the structure branches.',
    sections: [
      {
        title: 'Vocabulary',
        table: {
          head: ['Term', 'Meaning'],
          rows: [
            ['root', 'the only node without a parent'],
            ['leaf', 'a node without children'],
            ['parent / child', 'nodes joined by an edge; the parent is higher up'],
            ['depth', 'edges from the root down to the node'],
            ['height h', 'edges on the longest path from the root to a leaf'],
            ['subtree', 'a node together with all its descendants'],
          ],
        },
      },
      {
        title: 'Binary tree',
        body: [
          'Each node has at most two children, left and right, and they are not interchangeable.',
          'Level `d` holds at most `2^d` nodes. Adding levels 0 to `h` gives `2^(h+1) − 1`; put the other way, with `n ≥ 1` nodes the height is at least `⌊log₂ n⌋`.',
        ],
        code: ['node { key, left, right }', 'n ≤ 2^(h+1) − 1   ⇔   h ≥ ⌊log₂ n⌋'],
      },
      {
        title: 'Why height matters',
        body: [
          'In search trees, operations walk down from the root along one path, so their cost depends on `h`. Much of this topic is about keeping `h` at `O(log n)`.',
          'A single-node tree has height 0. For the empty tree the convention is `h = −1`.',
        ],
      },
    ],
    tryIt: [
      'Hover over the nodes: the status bar shows each node’s key and height.',
      'Turn on `Height` and `Nulls`. The lab labels each node with its height in edges: a leaf is `h0` and the root is `h2`.',
      'Look at `Analysis`: 7 keys, 4 leaves and `h = 2 = ⌊log₂ 7⌋`: the tree is perfect, with every level full.',
    ],
  },
  recorridos: {
    lead: 'Traversing a tree means visiting every node exactly once. Depth-first there are three classic orders, depending on when a node is visited relative to its children; breadth-first, nodes are visited level by level.',
    recall:
      'A list has a single next node; here there are two branches (5.1) and the pending one must be remembered. A stack (3.1) or a queue (3.3) does it.',
    sections: [
      {
        title: 'Depth-first',
        body: [
          'All three are recursive: they apply themselves to each subtree and do nothing on an empty one.',
          'They cost `O(n)`, one visit per node. The call stack, which holds the pending work, takes `O(h)`.',
        ],
        code: [
          'inorder:    left → visit → right',
          'preorder:   visit → left → right',
          'postorder:  left → right → visit',
        ],
      },
      {
        title: 'What each one gives',
        table: {
          head: ['Traversal', 'Example tree', 'Use'],
          rows: [
            ['in-order', '20 30 40 50 60 70 80', 'sorted keys in a BST'],
            ['pre-order', '50 30 20 40 70 60 80', 'copying or serializing the tree'],
            ['post-order', '20 40 30 60 80 70 50', 'freeing nodes, evaluating expressions'],
            ['level order', '50 30 70 20 40 60 80', 'seeing the tree layer by layer'],
          ],
        },
      },
      {
        title: 'Level order',
        body: [
          'It uses a queue: enqueue the root and, while nodes remain, dequeue one, visit it and enqueue its children. It costs `O(n)` and the queue may hold a whole level.',
          'The same scheme returns in graphs under the name BFS (7.4).',
        ],
      },
    ],
    tryIt: [
      'Open `Representations`: the `Traversals` tab is already selected and shows all four orders.',
      'Check that the in-order comes out sorted: it does because this tree is a BST (5.3).',
      'Insert 45 and see where it shows up in each traversal.',
    ],
  },
  bst: {
    lead: 'A binary search tree (BST) keeps the order of its keys in the shape of the tree: searching means deciding, at each node, whether to go left or right.',
    recall:
      'Searching a list (2.3) walks the nodes one by one. Here the binary tree (5.1) orders the keys so that each comparison discards a whole subtree.',
    sections: [
      {
        title: 'Invariant',
        body: [
          'It is a condition every BST always satisfies. It holds for whole subtrees, not just for the direct children. Keys are not repeated here.',
          'As a consequence, the in-order traversal (5.2) yields the keys in increasing order.',
        ],
        code: ['∀x: keys(left(x)) < key(x)', '    key(x) < keys(right(x))'],
      },
      {
        title: 'Search and insert',
        body: [
          'Search walks down from the root comparing: if the key is smaller, go left; if larger, go right; if equal, found; if a gap is reached, it is not there.',
          'Insert runs the same search and links the new key as a leaf in the gap where it ended. If the key already exists, nothing changes.',
          'Both walk a single path, with constant work at each node: they cost `O(h)`.',
        ],
        code: [
          'search(x, k):',
          '  if x = NULL or k = key(x): return x',
          '  if k < key(x):',
          '    return search(left(x), k)',
          '  return search(right(x), k)',
        ],
      },
    ],
    tryIt: [
      'Run `Insert` with key 45: it is compared with 50, 30 and 40 and becomes 40’s right child.',
      'Click a node to load its key and run `Search`; count the comparisons in `Analysis`.',
      'Search for a missing key such as 65: the search ends at a gap after three comparisons.',
    ],
  },
  'eliminar-bst': {
    lead: 'Deleting has to remove the key without breaking the order invariant. There are three cases, depending on how many children the node has.',
    recall:
      'With a single child the node is bypassed, as when deleting from a list (2.3). With two children a key must be chosen to fill the gap without breaking the BST order (5.3).',
    sections: [
      {
        title: 'Three cases',
        table: {
          head: ['Case', 'What happens'],
          rows: [
            ['leaf', 'the node is removed'],
            ['one child', 'the child takes its place'],
            ['two children', 'the successor is copied into the node and the successor is deleted'],
          ],
        },
      },
      {
        title: 'The successor',
        body: [
          'The in-order successor is the key that follows `x` in order. If `x` has a right child, it is the smallest key of that subtree: one step right and then all the way left.',
          'Being the next one, it can take the node’s place without breaking the invariant. And since it has no left child, deleting it falls into one of the two easy cases.',
          'The lab uses the successor; using the predecessor (the largest on the left) would be valid too.',
        ],
        code: ['successor(x):   // x has a right child', '  y = right(x)', '  while left(y) ≠ NULL: y = left(y)', '  return y'],
      },
      {
        title: 'Cost',
        body: ['Finding the node and then its successor walks a single path downwards: `O(h)`.'],
      },
    ],
    tryIt: [
      'Run `Delete` with key 50: the root has two children, so its successor, 60, replaces it.',
      'Delete a leaf such as 20: it disappears with no other changes.',
      'Now delete 70: since 60 moved up, it only has child 80 left, which takes its place.',
    ],
  },
  degeneracion: {
    lead: 'A BST does not control its shape: insertion order decides it. If keys arrive sorted, each goes to the right of the previous one and the tree degenerates into a list.',
    recall:
      'Search and insert in a BST cost `O(h)` (5.3). Here you see how large `h` can be: anywhere from `log₂ n` to `n − 1`, as in a list (2.1).',
    sections: [
      {
        title: 'The worst case',
        body: [
          'Inserting 5, 10, 15… in that order builds a chain: every node has only a right child and the height is `h = n − 1`. Search and insert still cost `O(h)`, which is now `O(n)`.',
          'With insertions in random order (all permutations equally likely) the expected height grows like `2.99 · log₂ n` when `n` is large. It is an average, not a guarantee.',
        ],
        code: ['sorted:  h = n − 1          → O(n)', 'random:  h ≈ 2.99 · log₂ n  (expected)', 'minimum: h = ⌊log₂ n⌋'],
      },
      {
        title: 'The fix',
        body: [
          'Self-balancing trees (AVL, red-black, B-tree) reorganize the structure on insertion or deletion to guarantee `h = O(log n)` whatever the arrival order.',
        ],
      },
    ],
    tryIt: [
      'Look at the tree’s shape: 7 sorted keys, each the right child of the previous one. The chain has 6 edges: `h = 6`.',
      'Run `Search` with key 35: it needs 7 comparisons, one per node.',
      'In `Analysis`, look at `Height bound`: its lower end, 2, is the height that would be enough for 7 keys.',
    ],
  },
  avl: {
    lead: 'An AVL tree is a BST that rebalances after every change: at every node, the heights of the two subtrees differ by at most 1. That guarantees `h = O(log n)`.',
    recall:
      'A BST can degenerate into a chain costing `O(n)` (5.5). The AVL keeps the operations of 5.3 and 5.4 and adds a repair on the way back to the root.',
    sections: [
      {
        title: 'Balance factor',
        body: [
          'The balance factor `bf` subtracts the heights (5.1) of the two subtrees; an empty one counts as −1. Some texts subtract the other way round (right minus left).',
          'After an insertion or deletion, heights are recomputed going up from the point of change. A node with `|bf| = 2` is fixed with rotations.',
        ],
        code: ['h(empty) = −1', 'bf(x) = h(left(x)) − h(right(x))', 'AVL:  bf(x) ∈ {−1, 0, +1}'],
      },
      {
        title: 'Why h is logarithmic',
        body: [
          'The AVL tree of height `h` with the fewest nodes has one subtree of height `h − 1` and another of `h − 2`. Those minimums grow like the Fibonacci sequence, that is, exponentially in `h`.',
        ],
        code: ['N(h) = 1 + N(h−1) + N(h−2)', 'h < 1.44 · log₂(n + 2)'],
      },
      {
        title: 'Rotations',
        body: [
          'A rotation lifts a child and lowers its parent without changing the in-order.',
        ],
        table: {
          head: ['Case', 'Imbalance', 'Fix'],
          rows: [
            ['LL', 'left of the left child', 'single right rotation'],
            ['RR', 'right of the right child', 'single left rotation'],
            ['LR', 'right of the left child', 'left on the child, then right on the node'],
            ['RL', 'left of the right child', 'right on the child, then left on the node'],
          ],
        },
      },
      {
        title: 'Cost',
        body: [
          'A rotation changes a fixed number of links: `O(1)`.',
          'An insertion needs at most one repair (single or double), because the subtree gets its previous height back. A deletion may need one per level. Everything stays `O(log n)`.',
          'When deleting, the taller child may have `bf = 0`: a single rotation is enough.',
        ],
      },
    ],
    tryIt: [
      'Run `Insert` with key 60: it goes under 50, node 40 ends up with `bf = −2` and a left rotation fixes it (RR case).',
      'Turn on `Height` (a leaf is `h0`) and follow each node’s `bf` through the steps.',
      'Insert 55 and then 57: the second imbalance is a zigzag (LR case) and needs two rotations.',
    ],
  },
  'rojo-negro': {
    lead: 'A red-black tree is a BST that colors every node red or black and maintains five rules. Its balance is looser than an AVL’s, but it guarantees `h ≤ 2 · log₂(n + 1)`.',
    recall:
      'The AVL (5.6) balances by measuring heights. The red-black tree uses the same rotations, but stores one color per node and often repairs by recoloring only.',
    sections: [
      {
        title: 'Five properties',
        body: [
          'Empty gaps are treated as black leaves called NIL. The black height of a node is the number of black nodes on a path down to a NIL, not counting the node itself.',
        ],
        code: [
          '1. Every node is red or black.',
          '2. The root is black.',
          '3. NIL leaves are black.',
          '4. A red node has no red children.',
          '5. From a node to any of its NILs',
          '   there are equally many black nodes.',
        ],
      },
      {
        title: 'Why it bounds the height',
        body: [
          'Rules 4 and 5 keep any path to a NIL from being more than twice as long as another: the shortest can be all black and the longest alternates red and black.',
          'With black height `b` there are at least `2^b − 1` keys and `h ≤ 2b`, which gives `h ≤ 2 · log₂(n + 1)`. Here `h` counts edges down to a NIL.',
        ],
      },
      {
        title: 'Insert',
        body: [
          'The new key enters as a red leaf, which does not change the black height. If its parent is black, there is nothing to do.',
          'If the parent is red, look at the uncle (the parent’s sibling). Red uncle: parent and uncle turn black, the grandparent red, and the check moves two levels up.',
          'Black uncle: rotate (once in a straight line, twice in a zigzag), recolor and stop. If the root ends up red, paint it black.',
        ],
      },
      {
        title: 'Cost',
        body: [
          'An insertion does at most two rotations and `O(log n)` recolorings; a deletion, at most three rotations, fewer than an AVL in the worst case.',
          'Some ordered dictionaries in standard libraries are built on it, such as Java’s `TreeMap`.',
        ],
      },
    ],
    tryIt: [
      'Run `Insert` with key 28: its parent 25 is red and the uncle is a black NIL in a zigzag, so two rotations are needed.',
      'Insert 26: now the uncle is red and recoloring is enough.',
      'Turn on `Nulls` to see the black NIL leaves and count the black height of two different paths.',
    ],
  },
  'b-tree': {
    lead: 'A B-tree is a multiway search tree: each node holds several sorted keys and, if internal, has one more child than keys. All leaves sit at the same depth.',
    recall:
      'It generalizes the BST (5.3): instead of one key and two branches, each node separates several ranges. It balances by splitting nodes, not by rotating like the AVL (5.6).',
    sections: [
      {
        title: 'Minimum degree t',
        body: [
          'The minimum degree `t ≥ 2` sets how many keys fit in a node. With `t = 2` that is 1 to 3 (the 2-3-4 tree).',
          'Other texts define the “order” as the maximum number of children per node, which here is `2t`.',
        ],
        code: ['root:       1 ≤ #keys ≤ 2t − 1', 'non-root: t−1 ≤ #keys ≤ 2t − 1', 'internal:   #children = #keys + 1', 'h ≤ log_t((n + 1) / 2)'],
      },
      {
        title: 'Insert by splitting',
        body: [
          'Walk down to a leaf and insert in order. To avoid going back up, any full node (`2t − 1` keys) met on the way down is split: its middle key moves up to the parent and the rest is shared between two nodes.',
          'If the root splits, the tree grows at the top; that is the only way its height increases.',
        ],
      },
      {
        title: 'Delete',
        body: [
          'Deleting does the opposite: a node that would run short borrows a key through the parent or merges with a sibling. It still costs one walk down the height.',
        ],
      },
      {
        title: 'Why on disk',
        body: [
          'Reading a disk block costs far more than comparing the keys inside it. With a large `t` (hundreds of keys per node) the height is tiny and a search reads very few blocks.',
          'That is why databases and file systems use B-trees and their variants.',
        ],
      },
    ],
    tryIt: [
      'Run `Insert` with key 11: leaf [9 10] has room and becomes [9 10 11], now full.',
      'Insert 12: on the way down it meets the full leaf, splits it and 10 moves up to the parent.',
      'Check each operation’s splits in `Analysis`: the height only grows when the root splits.',
    ],
  },
  trie: {
    lead: 'A trie stores words letter by letter: each edge carries a character and the path from the root spells a prefix. Words with a common prefix share nodes.',
    recall:
      'A hash table (4.1) uses the whole word to compute a slot. A trie is a tree (5.1) that consumes it letter by letter, so it can answer questions about prefixes.',
    sections: [
      {
        title: 'Structure',
        body: [
          'A terminal node means the prefix on its path is a complete word: `sol` is terminal even though `solo` continues below it.',
        ],
        code: ['node { children: char → node, terminal }', 'root = ε (empty string)', 'word(v) = letters from the root to v,', '          if v is terminal'],
      },
      {
        title: 'Cost O(|w|)',
        body: [
          'Searching or inserting a word `w` walks at most `|w|` edges, no matter how many words are stored. It is `O(|w|)` if picking the child costs `O(1)`.',
          'With one array per node, as large as the alphabet `R`, picking is direct, but each node spends `R` links and creating it costs `O(R)`.',
          'A map stores only the used children: it saves memory and each step costs whatever a map lookup costs. The lab does this and accepts `a` to `z`, up to 12 letters.',
          'Tries also support prefix queries: every word starting with `so` hangs from node `so`.',
        ],
      },
    ],
    tryIt: [
      'Run `Insert` with the word `sola`: it reuses `s`, `o` and `l` and only creates the node for `a`.',
      'Search for `so`: the path exists, but the node is not terminal, so it is not a stored word.',
      'Delete `solo` and watch the branch used only by that word get pruned.',
    ],
  },
};
