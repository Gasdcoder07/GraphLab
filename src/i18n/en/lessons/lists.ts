import type { LessonTheory } from '../../es/lessons';

export const lists: Record<string, LessonTheory> = {
  'lista-simple': {
    lead: 'A linked list stores each value in its own node and joins the nodes with pointers. It needs no contiguous memory: the order comes from the links, not from positions.',
    recall: 'In 1.5 a pointer held the address of another value. Here each node uses one to point to the next, instead of the contiguous position of an array (1.3).',
    sections: [
      {
        title: 'Node and head',
        body: [
          'Each node has two fields: the `value` and `next`, the address of the following node. The list only knows its first node, `head`; the last one points to `NULL`.',
          'Many implementations also keep `tail`, the last node, so they can insert at the end without walking the list.',
        ],
        code: ['struct Node { int value; Node* next; }', 'head → 12 → 7 → 25 → 3 → 18 → NULL'],
      },
      {
        title: 'Traversal',
        body: [
          'To visit the nodes you follow the chain from `head` with an auxiliary pointer `curr` until you reach `NULL`. Reaching position i (counting from 0) takes i hops: there is no direct access by index. Reading that position is `O(i)`, `O(n)` in the worst case.',
        ],
        code: ['curr = head', 'while curr ≠ NULL:', '    visit(curr.value)', '    curr = curr.next'],
      },
    ],
    tryIt: [
      'Turn on `Addresses` in the header and run `Insert · At head` with 4: the new node comes first although its address, `0x160`, is the highest. The pointers give the order.',
      'Run `Search` with the value 3 and follow with `→` how `curr` moves node by node.',
      'Open `Representations` › `Memory` and check that each `next` matches the address of the following node.',
    ],
  },
  insertar: {
    lead: 'Inserting means creating a node and reassigning pointers in exactly the right order: overwrite a link before copying it and the rest of the list is lost.',
    recall: 'In an array, inserting in the middle forces elements to shift (1.3). In the list from 2.1 no data moves: links are reassigned, although you must first get to the spot.',
    sections: [
      {
        title: 'At the head · O(1)',
        body: [
          'The new node points to the old first node and becomes `head`. It does not depend on the length.',
          'If the list was empty, the new node is also the last one: `tail` must point to it.',
        ],
        code: [
          'new.next = head',
          'head = new',
          'if tail = NULL: tail = new',
        ],
      },
      {
        title: 'At the tail · O(1) with tail',
        body: [
          'With a `tail` pointer it is enough to link the last node to the new one. Without `tail` you must walk the whole list to find the last node: `O(n)`.',
          'The new node starts with `next = NULL`. An empty list has no last node to link: `head` and `tail` point to the new one.',
        ],
        code: [
          'if tail = NULL:',
          '    head = new',
          'else:',
          '    tail.next = new',
          'tail = new',
        ],
      },
      {
        title: 'At position i · O(i)',
        body: [
          'Advance `curr` with i − 1 hops to position i − 1 and link the new node between `curr` and its successor. Order matters: first `new.next`, then `curr.next`.',
          'This holds for 0 < i ≤ n. Position 0 is inserting at the head. If i = n, the new node is the last one and `tail` must move.',
        ],
        code: [
          'new.next = curr.next',
          'curr.next = new',
          'if curr = tail: tail = new',
        ],
      },
    ],
    tryIt: [
      'The lab has `Insert · At tail` ready with the value 30: run it and count the relinks in `Analysis`.',
      'Switch to `At head` with another value: again 2 relinks and 0 hops. The head never needs a walk; the tail avoids it only because `tail` exists.',
      'Try `At position` 3: `curr` makes 2 hops before linking, and later positions take more.',
    ],
  },
  'buscar-eliminar': {
    lead: 'Searching a list is linear: there is no order or index to jump with. Removing is finding the node and bypassing it from its predecessor.',
    recall: 'The `curr` walk from 2.1 is used to search, with best and worst cases as in 1.2. Removing adds a second pointer, because the previous link must change, as when inserting (2.2).',
    sections: [
      {
        title: 'Linear search · O(n)',
        body: [
          'Each node is compared with the target starting at `head`, until it is found or `NULL` is reached. In the worst case (missing value or at the end) all n nodes are compared.',
        ],
      },
      {
        title: 'Remove by value or by position',
        body: [
          'In a singly linked list a node does not know its predecessor, so the walk carries two pointers: `prev` and `curr`. When the node is found, `prev` skips over it.',
          'If the node is `head` there is no `prev`: move `head` to the next node. If it is `tail`, set `tail = prev`. If it was the only one, `head` and `tail` end up `NULL`.',
          'Removing the last node is still `O(n)` even with `tail`: the list must be walked to find the second-to-last node. Removing by value deletes only the first occurrence.',
        ],
        code: [
          'if curr = head:',
          '    head = curr.next',
          'else:',
          '    prev.next = curr.next',
          'if curr = tail: tail = prev',
        ],
      },
    ],
    tryIt: [
      'Run `Delete · By value` with the prepared 25 and watch the `prev` / `curr` pair at each step.',
      'Delete 12 (`head`) and then 18 (`tail`): in `Analysis`, the first takes no hops and the second walks to the second-to-last node.',
      'Search for a value that is not there: the walk ends at `NULL` after n comparisons.',
    ],
  },
  invertir: {
    lead: 'Reversing a list in place is the classic pointer exercise: every `next` is turned around in a single pass, without creating nodes.',
    recall: 'It reuses the `prev` / `curr` pair from 2.3 and the rule from 2.2: copy a link before overwriting it. Here every link changes, not just one.',
    sections: [
      {
        title: 'Three pointers',
        body: [
          'At each step the next node is saved before breaking the link, the current node is pointed backwards and both pointers advance. At the end, `prev` is the new head.',
        ],
        code: [
          'prev = NULL; curr = head',
          'while curr ≠ NULL:',
          '    next = curr.next',
          '    curr.next = prev',
          '    prev = curr; curr = next',
          'tail = head; head = prev',
        ],
      },
      {
        title: 'Cost',
        body: ['`O(n)` time, because each node is visited once, and `O(1)` extra memory, because only three auxiliary pointers are used.',
          'The same code works for the empty list and the one-node list: the result is the list itself.'],
      },
    ],
    tryIt: [
      'Run `Reverse` and step with `→`: watch how `prev`, `curr` and `next` move along.',
      'Note that `next` is saved before `curr.next = prev`; without it the rest of the list would be lost.',
      'Reverse again: the list returns to its original order.',
    ],
  },
  'lista-doble': {
    lead: 'A doubly linked list adds a `prev` link to the previous node. It costs one more pointer per node, but it can be walked both ways and a node can be unlinked without searching for its predecessor.',
    recall: 'In 2.3 removal required carrying `prev` along the walk. A doubly linked list stores that information inside each node, at the price of more memory.',
    sections: [
      {
        title: 'Prev links',
        body: ['The invariant is that links are symmetric: if `a.next = b`, then `b.prev = a`. `head.prev` and `tail.next` are `NULL`.'],
        code: ['NULL ← 12 ⇄ 7 ⇄ 25 ⇄ 3 ⇄ 18 → NULL'],
      },
      {
        title: 'O(1) removal with a reference',
        body: [
          'Given a reference to the node, removing it is two reassignments: its previous and next nodes point at each other. If one of them is missing, `head` or `tail` moves instead.',
          'Removing the last node becomes `O(1)`: the second-to-last one is `tail.prev`.',
          'Removing by position or by value still costs `O(n)`: the node has to be found first. For a position you can start from the nearer end; the lab always starts at `head`.',
        ],
        code: [
          'if curr = head:',
          '    head = curr.next',
          'else:',
          '    curr.prev.next = curr.next',
          'if curr = tail:',
          '    tail = curr.prev',
          'else:',
          '    curr.next.prev = curr.prev',
        ],
      },
      {
        title: 'Insert: four links',
        body: [
          'Inserting between `curr` and its successor writes four links. `curr.next` changes last: until then it is the path from `curr` to the successor.',
          'At the ends one neighbour is missing: skip its link and update `head` or `tail`.',
        ],
        code: [
          'new.prev = curr',
          'new.next = curr.next',
          'curr.next.prev = new',
          'curr.next = new',
        ],
      },
    ],
    tryIt: [
      'Run `Delete · By position` with the prepared position 2: after 2 hops, unlinking takes 2 relinks, one per neighbour.',
      'Open `Representations` › `Traversals`: a doubly linked list can be read backwards.',
      'Then delete position 3, now the last one: the new `tail` comes from `curr.prev`. The lab still hops from `head`; starting at `tail`, the removal would be `O(1)`.',
    ],
  },
  circulares: {
    lead: 'In a circular list the last node does not point to `NULL` but to `head`. There is no natural end, so traversals stop when they get back to the starting point.',
    recall: 'The traversals from 2.1 ended at `NULL`. Closing the cycle changes the stop condition and the insertions at the ends from 2.2.',
    sections: [
      {
        title: 'Closure instead of NULL',
        body: [
          'In the circular singly linked list (CSLL) `tail.next = head` holds; in the doubly linked one (CDLL), also `head.prev = tail`. A one-node list points to itself.',
        ],
        code: [
          'if head = NULL: stop',
          'curr = head',
          'repeat:',
          '    visit(curr.value)',
          '    curr = curr.next',
          'until curr = head',
        ],
      },
      {
        title: 'Insert and remove at the head',
        body: [
          'Besides linking the new node to the old `head`, the closure must be updated: `tail.next` has to point to the new first node. With `tail` it is `O(1)`; without it you would walk the cycle to find the last node.',
          'Removing `head` is similar: `tail.next` moves to the second node. If it was the only one, `head` and `tail` end up `NULL`. A CDLL also updates the `prev` links.',
          'It is useful for traversals that loop, such as round-robin turns.',
        ],
        code: [
          'if head = NULL:',
          '    new.next = new',
          '    head = tail = new',
          'else:',
          '    new.next = head',
          '    tail.next = new',
          '    head = new',
        ],
      },
    ],
    tryIt: [
      'Run `Insert · At head` with the prepared value 4: look for the step that reassigns `tail.next`.',
      'Search for a missing value: the walk stops when it gets back to `head`, not at `NULL`.',
      'Open `Representations` › `Notation` to see the closure written out.',
    ],
  },
  'lista-vs-arreglo': {
    lead: 'Lists and arrays both store a sequence, but with opposite cost contracts. Choosing well depends on which operation dominates: access by index, or insertion and removal at the ends.',
    recall: 'It brings together the costs of static and dynamic arrays (1.3, 1.4) with those of the singly and doubly linked lists in this topic.',
    sections: [
      {
        title: 'Costs compared',
        body: [
          'Both lists keep `head` and `tail`. Costs are worst case, except the amortized one (1.4).',
          'Inserting at a position costs `O(n)` in a list because of the walk: with the previous node already located, linking is `O(1)`.',
        ],
        table: {
          head: ['Operation', 'Dynamic array', 'Singly linked (with tail)', 'Doubly linked'],
          rows: [
            ['Access by index', 'O(1)', 'O(n)', 'O(n)'],
            ['Insert at head', 'O(n)', 'O(1)', 'O(1)'],
            ['Remove the first element', 'O(n)', 'O(1)', 'O(1)'],
            ['Insert at tail', 'O(1) amortized', 'O(1)', 'O(1)'],
            ['Insert at position', 'O(n)', 'O(n)', 'O(n)'],
            ['Remove the last element', 'O(1)', 'O(n)', 'O(1)'],
            ['Remove given a node reference', '—', 'O(n)', 'O(1)'],
            ['Search for a value', 'O(n)', 'O(n)', 'O(n)'],
            ['Extra memory', 'spare capacity', '1 pointer per node', '2 pointers per node'],
          ],
        },
      },
      {
        title: 'Memory locality',
        body: [
          'The cache is a small, fast memory next to the processor. It does not fetch single values but contiguous blocks (cache lines): reading one array element brings its neighbours too.',
          'List nodes may be scattered, and every hop `curr = curr.next` may miss the cache. That is why, with the same `O(n)`, walking an array is usually faster.',
          'The gap depends on where the nodes ended up and on the size: a short list fits entirely in the cache.',
        ],
      },
      {
        title: 'When to choose each',
        body: [
          'Array: random access, frequent traversals, known size or growth at the end.',
          'List: frequent insertions and removals at the ends or next to an already located node, and when copying everything on growth is not acceptable. It can implement stacks and queues (topic 03) and chaining in hash tables (4.2).',
        ],
      },
    ],
    tryIt: [],
  },
};
