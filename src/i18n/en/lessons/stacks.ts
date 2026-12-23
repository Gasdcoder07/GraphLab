import type { LessonTheory } from '../../es/lessons';

export const stacks: Record<string, LessonTheory> = {
  pila: {
    lead: 'A stack is an ADT accessed through a single end, the top (`top`): the last element in is the first one out (LIFO).',
    recall: 'In lists (2.2 and 2.3), inserting and deleting at `head` costs `O(1)`. A stack turns that end into a contract: you may only work there.',
    sections: [
      {
        title: 'Operations',
        body: [
          'Like any ADT (1.1), a stack fixes what each operation does, not how. In this topic’s implementations they cost `O(1)`; on a dynamic array, `push` is amortized `O(1)` (3.2).',
          'Popping or peeking an empty stack is an underflow error.',
        ],
        code: [
          'push(v): adds v on top',
          'pop():   removes and returns the top',
          'peek():  returns the top, keeping it',
        ],
      },
      {
        title: 'On a singly linked list',
        body: [
          'The top is `head`: pushing inserts at the head and popping deletes the first node. Neither walks the list, so the cost does not depend on the size.',
          'The `tail` end does not work as a top: deleting the last node means finding the second to last (2.3).',
        ],
        code: [
          'push(v):',
          '    new.next = top; top = new',
          'pop():',
          '    if top = NULL: empty stack',
          '    v = top.value; top = top.next',
          '    return v',
        ],
      },
    ],
    tryIt: [
      'The lab has `Push` ready with the value 30: run it and see the new node become `top`.',
      'Run `Pop` twice: 30 and 3 come out, the last ones in, in reverse order.',
      'Look at `hops 0` for the last operation in `Analysis`: no operation walks the list.',
    ],
  },
  'pila-arreglo': {
    lead: 'A stack on an array keeps its elements in contiguous positions and uses an index as the top. It spends no pointer per element, but the array has a capacity.',
    recall: 'The dynamic array (1.4) already appended at the end in amortized `O(1)`. Here that end is the top of the stack (3.1) and it is the only end touched.',
    sections: [
      {
        title: 'Top as an index',
        body: [
          'With capacity `m`, the elements take `A[0 … top]`: there are `top + 1` of them and the empty stack has `top = −1`.',
          'Pushing writes to `A[top + 1]` and popping moves the index: `O(1)` and no per-element allocation.',
          'Other texts define `top` as the first free slot. Here, as in the lab, it is the slot of the last element.',
        ],
        code: [
          'push(v):',
          '    if top = m − 1: full',
          '    top = top + 1; A[top] = v',
          'pop():',
          '    if top = −1: empty',
          '    v = A[top]; top = top − 1',
          '    return v',
        ],
      },
      {
        title: 'Overflow and growth',
        body: [
          'If the array is full, a fixed implementation fails (overflow). A dynamic one allocates another twice as large and copies the `n` elements: that push costs `O(n)`.',
          'Since the previous doubling at least `n/2` elements have been pushed. Spread over them, the copy adds a constant cost to each: `push` is amortized `O(1)` (1.2).',
          'In the lab the capacity grows 4 → 8 → 16 and stops there. Popping does not shrink it.',
        ],
      },
    ],
    tryIt: [
      'The sample array is full (4/4): run `Push` with 30 and follow the grow, copy and write steps.',
      'Push another value: now it is a single write, with no copies.',
      'Compare `writes` and `copies` in `Analysis` between the two operations.',
    ],
  },
  cola: {
    lead: 'A queue serves in order of arrival: elements enter at the back and leave from the front (FIFO).',
    recall: 'The stack (3.1) uses one end of the list. The queue uses both: it enters at `tail` (2.2) and leaves at `head` (2.3).',
    sections: [
      {
        title: 'Operations',
        code: [
          'enqueue(v): adds v at the back',
          'dequeue():  removes and returns the front',
          'peek():     returns the front, keeping it',
        ],
      },
      {
        title: 'On a list with head and tail',
        body: [
          'The front is `head` and the back is `tail`; the lab labels them `front` and `rear`. Enqueuing and dequeuing are `O(1)` because both ends are known.',
          'The other way round would not work: removing at `tail` of a singly linked list requires walking it to find the second to last node.',
          'The empty queue is the special case: the first node is both `head` and `tail`, and removing the last one sends both back to `NULL`.',
        ],
        code: [
          'enqueue(v):',
          '    if head = NULL: head = new',
          '    else: tail.next = new',
          '    tail = new',
          'dequeue():',
          '    if head = NULL: empty queue',
          '    v = head.value; head = head.next',
          '    if head = NULL: tail = NULL',
          '    return v',
        ],
      },
    ],
    tryIt: [
      'Run `Enqueue` with the prepared 30: it enters at `rear`.',
      'Run `Dequeue`: 12 leaves, the first one in.',
      'Look at `Order out` in `Analysis`: it is the order of arrival.',
    ],
  },
  'cola-circular': {
    lead: 'On an array, advancing the front leaves free slots behind, and shifting the elements to reclaim them costs `O(n)`. The circular queue reuses them by walking the array in a circle.',
    recall: 'The queue (3.3) removed at the front and added at the back in `O(1)`. On a contiguous array (1.3) there are no pointers: both ends are indices that wrap around.',
    sections: [
      {
        title: 'front, size and rear',
        body: [
          '`m` is the capacity and `x mod m` the remainder of dividing `x` by `m`: after slot `m − 1` comes slot 0 again.',
          '`front` and `size` are stored. Here `rear` is the next free slot, not the last element as in the list queue, and it is computed:',
        ],
        code: [
          'rear = (front + size) mod m',
          'enqueue(v):',
          '    if size = m: full',
          '    A[rear] = v; size = size + 1',
          'dequeue():',
          '    if size = 0: empty',
          '    v = A[front]',
          '    front = (front + 1) mod m',
          '    size = size − 1; return v',
        ],
      },
      {
        title: 'Full versus empty',
        body: [
          'If only `front` and `rear` are stored, a full and an empty queue both have `front = rear`: there are `m + 1` possible sizes and only `m` distances between the two indices.',
          'Two solutions: store `size`, as the lab does, or always leave one slot free and hold at most `m − 1` elements.',
        ],
      },
    ],
    tryIt: [
      'The sample starts at `front = 5` and already wraps around: the elements take `[5]`, `[6]`, `[7]` and `[0]`.',
      'Run `Enqueue` with 30: the first step computes `rear` with the formula and places it at `[1]`.',
      'Enqueue until it is full and watch `Enqueue` get disabled: `size = m`.',
    ],
  },
  deque: {
    lead: 'A deque (double-ended queue) lets you add and remove at both ends. It generalizes both the stack and the queue.',
    recall: 'The stack (3.1) uses one end and the queue (3.3) splits input and output. The deque allows everything at both, and for that the list needs `prev` (2.5).',
    sections: [
      {
        title: 'On a doubly linked list',
        body: [
          'With `prev` links, popping the back reaches the second to last node through `tail.prev` without walking. That makes all four operations `O(1)`.',
          'It is not the only option: a circular array (3.4) also works, moving `front` backwards with `mod m`. Java’s `ArrayDeque` uses an array, not nodes.',
        ],
        code: [
          'pushFront(v): insert before head',
          'pushBack(v):  insert after tail',
          'popFront():   delete head',
          'popBack():    delete tail',
        ],
      },
      {
        title: 'Uses',
        body: [
          'Used from one end only it is a stack; entering at one end and leaving at the other, a queue.',
          'It serves sliding windows (the new item enters, the oldest leaves) and bounded histories.',
          'In work stealing, each processor pushes and pops its tasks at one end of its deque, and an idle one steals from the other.',
        ],
      },
    ],
    tryIt: [
      'Run `Push front` with the prepared 4: it becomes `front`.',
      'Run `Pop back` and look at the first step: it reaches `prev` through `curr.prev`, with no walk.',
      'Compare with lesson 2.3: in a singly linked list, removing the last node does walk.',
    ],
  },
  aplicaciones: {
    lead: 'Stacks and queues show up whenever a problem has to remember «what is pending» in reverse order or in order of arrival.',
    recall: 'The stack (3.1) returns the latest item first and the queue (3.3) the oldest. Here that difference decides which structure solves each problem.',
    sections: [
      {
        title: 'Balanced brackets',
        body: [
          'The last bracket opened is the first that must close: a LIFO order. Each opening bracket is pushed and each closing one must match the top.',
          'It fails if a closing bracket does not match, if it arrives with the stack empty or if openings remain at the end. It costs `O(n)`: each character is processed once.',
        ],
        code: [
          'for c in text:',
          '    if c opens: push(c)',
          '    if c closes:',
          '        if empty: error',
          '        if pop() does not match: error',
          'valid if the stack ends empty',
        ],
      },
      {
        title: 'Postfix notation',
        body: [
          'The operator follows its operands. Each number is pushed; each operator pops `b` first (the right one), then `a`, and pushes `a op b`.',
          'The order matters for subtraction and division. No brackets or precedence are needed. In each `[ ]`, the top is on the right.',
        ],
        code: ['3 4 + 2 ×', '  →  [3] [3 4] [7] [7 2] [14]', '9 4 −', '  →  [9] [9 4] [5]'],
      },
      {
        title: 'Preview: breadth-first search',
        body: [
          'A graph is a set of vertices joined by edges (7.1). BFS visits it level by level: discovered neighbours wait in a queue, in order of arrival (7.4).',
          'With a stack, and marking each vertex when it is taken out rather than put in, the walk becomes depth-first (7.5).',
        ],
      },
    ],
    tryIt: [
      'Press `Clear` and evaluate `3 4 + 2 ×`: push 3 and 4, pop both, push 7, push 2, pop both and push 14.',
      'Press `Clear` and check `( [ ] )` with `(` = 1 and `[` = 2: push 1 and 2; closing `]` pops 2 and closing `)` pops 1. The stack ends empty.',
      'Check `( [ ) ]`: push 1 and 2; on reading `)`, `Peek` shows 2 on top, which does not match.',
    ],
  },
};
