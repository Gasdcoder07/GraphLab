import type {
  BracketParams,
  PostfixParams,
  RingOpsParams,
  RingParams,
  SeqOp,
  StackGrowParams,
  StackSeqParams,
} from '../../../lib/quiz/banks/stacks';
import { opsText, type stacksQuestions as Es } from '../../es/quizBanks/stacks';

const dequeues = (ops: SeqOp[]): number => ops.filter((o) => o.op === 'dequeue').length;

export const stacksQuestions: typeof Es = {
  's-01': {
    prompt: 'In a stack implemented on a singly linked list, where is the top?',
    options: [
      'At `head`: push inserts at the front and pop removes the first node',
      'At `tail`: push links after the last node and pop removes the last one',
      'At the middle node, to balance traversals',
      'Either one: both positions cost `O(1)` in a singly linked list',
    ],
    explanation:
      'Inserting and removing at `head` never traverses the list, so `push` and `pop` are `O(1)`. At `tail`, removing the last node forces a traversal of the singly list to find the second-to-last.',
  },
  's-02': {
    prompt: 'After `push(1) · push(2) · push(3)`, `pop()` returns 1 because it was the first in.',
    explanation:
      'False. A stack is LIFO: the last one in comes out first, the 3. Returning the first one in is how a queue (FIFO) behaves.',
  },
  'sp-top': {
    prompt: (p: StackSeqParams) => `On an empty stack we run \`${opsText(p.ops)}\`. What does \`peek()\` return afterwards?`,
    explanation: (_p: StackSeqParams, answer: string) =>
      `Each \`pop()\` removes the last one in (LIFO); the final top is the last pushed value that has not been popped: ${answer}.`,
  },
  's-03': {
    prompt: 'In an array-based stack that doubles its capacity when full, what is the amortized cost of `push`?',
    options: ['`O(1)`', '`O(n)`', '`O(log n)`', '`O(n²)`'],
    explanation:
      'The push that doubles copies `n` elements, but at least `n/2` elements have been pushed since the previous doubling, and the copy is spread over them: the amortized cost of `push` stays `O(1)`.',
  },
  's-04': {
    prompt: 'In a dynamic array-based stack, the `push` that finds the array full costs `O(n)`.',
    explanation:
      'True. It must allocate an array twice as large and copy the `n` elements before writing the new one. The amortized cost, not that particular `push`, is `O(1)`.',
  },
  'sp-capacity': {
    prompt: (p: StackGrowParams) =>
      `An array-based stack starts empty with capacity 4 and doubles its capacity when full. What is its capacity after ${p.n} \`push\` operations?`,
    explanation: (p: StackGrowParams, answer: string) =>
      `It only grows when a \`push\` finds the array full: 4 → 8 → 16. The smallest capacity in that sequence that holds ${p.n} elements is ${answer}.`,
  },
  'sp-copies': {
    prompt: (p: StackGrowParams) =>
      `An array-based stack starts empty with capacity 4 and doubles its capacity when full, copying the elements into the new array. How many elements are copied in total during ${p.n} \`push\` operations?`,
    explanation: (p: StackGrowParams, answer: string) =>
      `Each growth copies the elements that filled the previous array: 4 when going to 8 and, if needed, 8 more when going to 16. For ${p.n} \`push\` operations they add up to ${answer}.`,
  },
  's-05': {
    prompt: 'In a queue on a singly linked list with `head` and `tail`, why enqueue at `tail` and dequeue at `head`?',
    options: [
      'Because removing `tail` from a singly list requires a traversal to find the second-to-last node',
      'Because inserting at `head` of a singly list costs `O(n)`',
      'Because that way the queue behaves like a stack',
      'Because `tail` cannot point to a node that will be removed',
    ],
    explanation:
      'Inserting after `tail` and removing `head` are `O(1)`. The other way round, removing at `tail` needs the second-to-last node, which a singly list only reaches by traversing it.',
  },
  's-06': {
    prompt: 'In a queue on a singly linked list, dequeuing at `tail` costs `O(1)`, just like at `head`.',
    explanation:
      'False. Removing `tail` means updating the second-to-last node’s `next`, and a singly list only finds it by traversing: `O(n)`. That is why the front is `head`.',
  },
  'sp-front': {
    prompt: (p: StackSeqParams) => `On an empty queue we run \`${opsText(p.ops)}\`. What does \`peek()\` return afterwards?`,
    explanation: (p: StackSeqParams, answer: string) =>
      `A queue is FIFO: the ${dequeues(p.ops)} \`dequeue()\` calls remove the earliest arrivals, so the front is the next one in arrival order: ${answer}.`,
  },
  's-07': {
    prompt: 'In a circular queue, why store `size` in addition to `front`?',
    options: [
      'Because with only `front` and `rear`, the full and the empty queue both have `front = rear`',
      'Because without `size` you cannot compute `front mod m`',
      'Because dequeuing needs to shift `size` elements',
      'Because `size` holds the maximum capacity of the array',
    ],
    explanation:
      'Full and empty both leave `front = rear`, so those two indices cannot tell them apart. Storing `size` (or always keeping one slot free) removes the ambiguity.',
  },
  's-08': {
    prompt: 'In the circular queue, `rear` is not stored: it is computed as `(front + size) mod m`.',
    explanation:
      'True. With `front` and `size` the next free slot is determined; the `mod m` wraps it around at the end of the array.',
  },
  'sp-rear': {
    prompt: (p: RingParams) =>
      `A circular queue with capacity \`m = ${p.m}\` (slots 0…${p.m - 1}) has \`front = ${p.front}\` and \`size = ${p.size}\`. In which slot does the next \`enqueue\` write?`,
    explanation: (p: RingParams, answer: string) =>
      `\`rear = (front + size) mod m = (${p.front} + ${p.size}) mod ${p.m} = ${answer}\`: the slot after the last element, wrapping around if needed.`,
  },
  'sp-ring': {
    prompt: (p: RingOpsParams) =>
      `A circular queue with capacity \`m = ${p.m}\` has \`front = ${p.front}\` and \`size = ${p.size}\`. We run \`${opsText(p.ops)}\`. In which slot does the last enqueued value end up?`,
    explanation: (p: RingOpsParams, answer: string) =>
      `Each \`enqueue\` writes at \`(front + size) mod ${p.m}\`. A \`dequeue\` moves \`front\` forward one slot and subtracts 1 from \`size\`, so it does not move \`rear\`: only the \`enqueue\` calls count, and the last one lands in slot ${answer}.`,
  },
  's-09': {
    prompt: 'In a deque on a linked list, which operation needs the list to be doubly linked to cost `O(1)`?',
    options: ['`popBack`', '`pushFront`', '`popFront`', '`pushBack`'],
    explanation:
      'Removing the last node means reaching the second-to-last: with `prev` it is `tail.prev`, no traversal. A singly list only reaches it by traversing, `O(n)`. The other three are already `O(1)` with `head` and `tail`.',
  },
  's-10': {
    prompt: 'A deque used only with `pushFront` and `popFront` behaves like a stack.',
    explanation:
      'True. Entering and leaving through the same end, the last one in is the first one out (LIFO). Entering at one end and leaving at the other would be a queue.',
  },
  'sp-deque': {
    prompt: (p: StackSeqParams) =>
      `On an empty deque we run \`${opsText(p.ops)}\`. What does it contain at the end, from front to back?`,
    explanation: (_p: StackSeqParams, answer: string) =>
      `\`pushFront\` and \`popFront\` act on the front; \`pushBack\` and \`popBack\`, on the back. Applying each operation at its own end leaves ${answer}.`,
  },
  's-11': {
    prompt: 'When evaluating a postfix expression with a stack, what happens on reading a binary operator?',
    options: [
      'Pop two operands, apply the operator and push the result',
      'Push the operator until the next number is read',
      'Pop one operand and combine it with the next number read',
      'Empty the stack and combine all of its elements',
    ],
    explanation:
      'In postfix the operands are already on the stack when the operator arrives: the last two are popped, the operator is applied and the result goes back on the stack. No parentheses or precedence rules are needed.',
  },
  's-12': {
    prompt: 'If BFS uses a stack instead of a queue, it still visits the graph level by level.',
    explanation:
      'False. The queue makes discovered vertices wait in arrival order, level by level. With a stack the most recently discovered one is served first and the level order is lost.',
  },
  's-13': {
    prompt: 'When checking `( [ ) ]` with a stack, why is it wrong?',
    options: [
      'On reading `)` the top is `[`, which does not match it',
      'Because the stack is not empty at the end',
      'Because there are more closers than openers',
      'Because `[` cannot go inside `(`',
    ],
    explanation:
      '`(` and `[` are pushed. The closer `)` must match the top, which is `[`: it does not, so the check fails even though there are as many openers as closers.',
  },
  'sp-postfix': {
    prompt: (p: PostfixParams) => `What is the value of the postfix expression \`${p.tokens.join(' ')}\`?`,
    explanation: (_p: PostfixParams, answer: string) =>
      `Numbers are pushed; each operator pops \`b\` (the top) and then \`a\`, and pushes \`a op b\`. Order matters for subtraction. At the end the stack holds ${answer}.`,
  },
  'sp-depth': {
    prompt: (p: BracketParams) =>
      `\`${p.text}\` is checked with a stack: each opener is pushed and each closer pops. What is the maximum number of elements the stack holds?`,
    explanation: (_p: BracketParams, answer: string) =>
      `The stack height is the number of openers not yet closed; its maximum is the deepest nesting in the expression: ${answer}. It is not the total number of openers, because closers pop.`,
  },
};
