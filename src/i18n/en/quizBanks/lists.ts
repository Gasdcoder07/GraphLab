import type {
  ListCircularParams,
  ListInsertParams,
  ListPrevParams,
  ListSearchParams,
  ListValuesParams,
} from '../../../lib/quiz/banks/lists';
import type { listsQuestions as Es } from '../../es/quizBanks/lists';

const singly = (values: number[]) => `head → ${values.join(' → ')} → NULL`;
const doubly = (values: number[]) => `NULL ← ${values.join(' ⇄ ')} → NULL`;

export const listsQuestions: typeof Es = {
  'l-01': {
    prompt: 'Why does reading the value at position i of a singly linked list cost `O(n)`?',
    options: [
      'There is no direct access: you must follow i `next` links from `head`',
      'Nodes are kept sorted and the value has to be searched for',
      'The list must be copied into an array before indexing',
      'Each node stores its index and it must be compared with i',
    ],
    explanation:
      'The list only knows `head`; each node’s address is stored in the previous node’s `next`. Reaching node i takes i hops, and in the worst case i is on the order of n.',
  },
  'l-02': {
    prompt: 'The nodes of a linked list occupy consecutive memory locations.',
    explanation:
      'False. Each node is allocated separately and can live at any address: the order is given by the `next` pointers, not by memory positions.',
  },
  'lp-hops': {
    prompt: (p: ListSearchParams) =>
      `In the list \`${singly(p.values)}\`, how many \`curr = curr.next\` hops does \`curr\` make from \`head\` to reach the node with value ${p.target}?`,
    explanation: (p: ListSearchParams, answer: string) =>
      `${p.target} is at position ${answer} counting from 0; \`curr\` starts at \`head\` (position 0) and each hop moves one position: ${answer} hops.`,
  },
  'l-03': {
    prompt: 'To insert `new` after `curr` in a singly linked list, in what order are the pointers reassigned?',
    options: [
      'First `new.next = curr.next`, then `curr.next = new`',
      'First `curr.next = new`, then `new.next = curr.next`',
      'Only `curr.next = new`; `new.next` stays `NULL`',
      'First `head = new`, then `new.next = curr`',
    ],
    explanation:
      'If `curr.next` is overwritten first, the successor’s address is lost and `new.next` would end up pointing to itself: the rest of the list would become unreachable. The link must be copied before it is replaced.',
  },
  'l-04': {
    prompt: 'Without a `tail` pointer, inserting at the end of a singly linked list costs `O(n)`.',
    explanation:
      'True. Without `tail` the last node’s location is unknown: the whole list must be traversed from `head` to find it. With `tail`, it takes two reassignments in `O(1)`.',
  },
  'lp-insert': {
    prompt: (p: ListInsertParams) =>
      `The value ${p.value} is inserted at position ${p.index} (counting from 0) of the list \`${singly(p.values)}\`. What does the list look like from \`head\` to \`tail\`?`,
    explanation: (p: ListInsertParams, answer: string) =>
      `\`curr\` advances to position ${p.index - 1} (the ${p.values[p.index - 1]}); the new node points to ${p.values[p.index]} and \`curr.next\` is set to the new node, which takes position ${p.index}: \`${answer}\`.`,
  },
  'l-05': {
    prompt: 'Why does removing the last node of a singly linked list cost `O(n)` even with a `tail` pointer?',
    options: [
      'The second-to-last node must be found to link it to `NULL` and set `tail = prev`',
      'The other nodes must be shifted one position',
      'The list must be traversed to free the node’s memory',
      'It must be checked that the value is not repeated',
    ],
    explanation:
      'The last node does not know its predecessor. For the second-to-last node to become `tail`, it has to be reached from `head` by traversing the list.',
  },
  'l-06': {
    prompt: 'When removing by value in a singly linked list, the traversal keeps two pointers: `prev` and `curr`.',
    explanation:
      'True. Once the node is found in `curr`, `prev.next = curr.next` is needed, and in a singly linked list a node does not know its predecessor: the traversal itself carries `prev` along.',
  },
  'lp-search': {
    prompt: (p: ListSearchParams) =>
      `In the list \`${singly(p.values)}\`, how many nodes does a linear search for the value ${p.target} compare?`,
    explanation: (p: ListSearchParams, answer: string) =>
      p.values.includes(p.target)
        ? `Each node is compared from \`head\` until ${p.target} is found at position ${p.values.indexOf(p.target)}: ${answer} comparisons, counting the matching one.`
        : `${p.target} is not in the list: all ${answer} nodes are compared and the traversal ends at \`NULL\`.`,
  },
  'lp-remove': {
    prompt: (p: ListSearchParams) =>
      `The value ${p.target} is removed from the list \`${singly(p.values)}\`. What does the list look like from \`head\` to \`tail\`?`,
    explanation: (p: ListSearchParams, answer: string) => {
      const k = p.values.indexOf(p.target);
      const how =
        k === 0
          ? `is \`head\`, so \`head\` moves to ${p.values[1]}`
          : k === p.values.length - 1
            ? `is \`tail\`: \`prev\` (the ${p.values[k - 1]}) points to \`NULL\` and becomes \`tail\``
            : `is bypassed: \`prev\` (the ${p.values[k - 1]}) now points to ${p.values[k + 1]}`;
      return `${p.target} ${how}. The rest of the order is unchanged: \`${answer}\`.`;
    },
  },
  'l-07': {
    prompt: 'When reversing a singly linked list, why is `next = curr.next` saved before `curr.next = prev`?',
    options: [
      'Reassigning `curr.next` would lose access to the rest of the list',
      'To be able to undo the reversal if it fails',
      'Because `prev` is not initialized yet',
      'To count the nodes left to reverse',
    ],
    explanation:
      '`curr.next` is the only path to the remaining nodes. If it is replaced by `prev` without copying it first, `curr` could not advance and the rest of the list would become unreachable.',
  },
  'l-08': {
    prompt: 'Reversing a list in place needs `O(n)` extra memory.',
    explanation:
      'False. Only three auxiliary pointers are used (`prev`, `curr` and `next`): `O(1)` extra memory. Time is `O(n)`, because each node is visited once.',
  },
  'lp-reverse': {
    prompt: (p: ListValuesParams) =>
      `The singly linked list \`${singly(p.values)}\` is reversed in place. How many pointer reassignments are made in total, counting those of \`head\` and \`tail\`?`,
    explanation: (p: ListValuesParams, answer: string) =>
      `Each of the ${p.values.length} nodes changes its \`next\` once, and at the end \`head\` and \`tail\` are swapped: ${p.values.length} + 2 = ${answer}.`,
  },
  'l-09': {
    prompt: 'What does the `prev` link allow when removing the last node of a doubly linked list?',
    options: [
      'Reaching the second-to-last node through `tail.prev` without traversing: `O(1)`',
      'Searching for the last node in `O(log n)`',
      'Not having to update `tail`',
      'Freeing the node without reassigning any pointer',
    ],
    explanation:
      'The second-to-last node is `tail.prev`: set its `next` to `NULL` and move `tail` to it. In a singly linked list it would have to be found by traversal.',
  },
  'l-10': {
    prompt: 'In a doubly linked list, removing the node at position i costs `O(1)`.',
    explanation:
      'False. Unlinking takes two reassignments, but node i must first be reached by traversing from one end: `O(n)`. It is `O(1)` only with a reference to the node.',
  },
  'lp-prev': {
    prompt: (p: ListPrevParams) =>
      `In the doubly linked list \`${doubly(p.values)}\` the node at position ${p.index} (counting from 0) is removed. Afterwards, which value does \`prev\` of node ${p.probe} point to?`,
    explanation: (p: ListPrevParams, answer: string) =>
      `When ${p.values[p.index]} is unlinked, its predecessor and successor point to each other: \`curr.next.prev = curr.prev\`, so the \`prev\` of ${p.probe} becomes ${answer}.`,
  },
  'l-11': {
    prompt: 'When does a full traversal of a circular list that starts at `head` end?',
    options: [
      'When `curr` is `head` again',
      'When `curr` reaches `NULL`',
      'When `curr.next` is `NULL`',
      'After 2n hops',
    ],
    explanation:
      'In a circular list no `next` is `NULL`: `tail.next = head`. The traversal stops on returning to its starting point.',
  },
  'l-12': {
    prompt: 'In a circular singly linked list with a single node, that node’s `next` points to itself.',
    explanation:
      'True. The node is both `head` and `tail`, and the closing link requires `tail.next = head`: the node points to itself.',
  },
  'lp-circular': {
    prompt: (p: ListCircularParams) =>
      `In the circular singly linked list \`head → ${p.values.join(' → ')}\` (with \`tail.next = head\`), \`curr\` starts at node ${p.start} and makes ${p.hops} \`curr = curr.next\` hops. Which value does it end on?`,
    explanation: (p: ListCircularParams, answer: string) =>
      `${p.start} is at position ${p.values.indexOf(p.start)} and, after \`tail\`, the next hop goes back to \`head\`: the final position is \`(${p.values.indexOf(p.start)} + ${p.hops}) mod ${p.values.length} = ${(p.values.indexOf(p.start) + p.hops) % p.values.length}\`, the ${answer}.`,
  },
  'l-13': {
    prompt: 'Which operation is `O(1)` in a dynamic array but `O(n)` in a linked list?',
    options: ['Access by index', 'Insert at the front', 'Search for a value', 'Insert at a middle position'],
    explanation:
      'The array computes the address of element i directly; the list has to follow i links. Inserting at the front is the other way round, and searching or inserting in the middle is `O(n)` in both.',
  },
  'l-14': {
    prompt: 'With the same `O(n)`, why is traversing an array usually faster than traversing a list?',
    options: [
      'Its memory is contiguous and the cache brings in neighbouring elements',
      'The array makes fewer comparisons per element',
      'The list has to allocate memory on every hop',
      'The array is traversed two elements at a time',
    ],
    explanation:
      'Reading an array element also loads the following ones into the cache. List nodes can be scattered and each `curr = curr.next` hop may miss the cache.',
  },
  'l-15': {
    prompt: 'Inserting at the front costs `O(1)` in both a dynamic array and a singly linked list.',
    explanation:
      'False. In the list `new.next = head; head = new` is enough, but in the array all n elements must be shifted one position: `O(n)`.',
  },
  'l-16': {
    prompt: 'A doubly linked list needs two extra pointers per element, versus one for a singly linked list.',
    explanation:
      'True. Each node stores `next` and `prev`. That is the price of traversing in both directions and of removing in `O(1)` given a reference to the node.',
  },
};
