import type { fundamentalsQuestions as Es } from '../../es/quizBanks/fundamentals';
import {
  polyText,
  type AddressParams,
  type DominantParams,
  type GrowthParams,
  type LoopParams,
  type ShiftParams,
} from '../../../lib/quiz/banks/fundamentals';

const list = (values: number[]) => values.join(', ');

export const fundamentalsQuestions: typeof Es = {
  'f-01': {
    prompt: 'What does an abstract data type (ADT) describe?',
    options: [
      'The values and the allowed operations, without saying how they are stored',
      'The memory representation and the cost of each operation',
      'The programming language the structure is implemented in',
      'The exact algorithm of each operation, step by step',
    ],
    explanation:
      'The ADT is the contract: which operations exist and what they promise (a stack: `push`, `pop` and `peek` with LIFO discipline). The representation and the costs are fixed by the implementation.',
  },
  'f-02': {
    prompt: 'The same ADT can have implementations with different costs for the same operation.',
    explanation:
      'True. A dictionary on a hash table searches in `O(1)` expected and on a balanced BST in `O(log n)`: the contract is the same, the representation changes the cost.',
  },
  'f-03': {
    prompt: 'Why separate the ADT from its implementation?',
    options: [
      'Code using the ADT depends only on the contract and can switch implementations without changes',
      'Because then every operation costs `O(1)`',
      'Because the implementation does not affect performance',
      'Because each ADT allows a single correct implementation',
    ],
    explanation:
      'Client code only calls the operations of the contract. That is why the implementation can be replaced (for example, a list-based stack by an array-based one) to make the frequent operations cheaper without rewriting it.',
  },
  'f-04': {
    prompt: 'What does `f(n) = O(g(n))` state?',
    options: [
      'That from some `n₀` on, `f(n) ≤ c·g(n)` for some constant `c`',
      'That `f(n) = g(n)` for every `n`',
      'That from some `n₀` on, `f(n) ≥ c·g(n)` for some constant `c`',
      'That `f(n)` and `g(n)` match except for a constant term',
    ],
    explanation:
      '`O` is an asymptotic upper bound: from some `n₀` on, `f` does not exceed `g` times a constant. The lower bound is `Ω` and the tight one, `Θ`.',
  },
  'f-05': {
    prompt: 'If an operation costs `O(1)` amortized, every single execution costs `O(1)`.',
    explanation:
      'False. Amortized cost spreads the total of a sequence over its operations: one of them may cost `O(n)` (a `push` that grows the array) as long as the sequence of `n` operations adds up to `O(n)`.',
  },
  'f-06': {
    prompt: 'How many comparisons does searching a list of `n` elements make in the worst case?',
    options: ['`n`', '`1`', '`n / 2`', '`log₂ n`'],
    explanation:
      'In the worst case the value is absent (or last): all `n` elements are compared. `1` is the best case (it is first). The average, with the value present at an equally likely position, is `(n + 1) / 2`.',
  },
  'fp-loop': {
    prompt: (p: LoopParams) =>
      p.kind === 'rect'
        ? `With \`n = ${p.n}\` and \`m = ${p.m}\`, how many times does \`op()\` run in \`for i = 0 … n−1: for j = 0 … m−1: op()\`?`
        : `With \`n = ${p.n}\`, how many times does \`op()\` run in \`for i = 0 … n−1: for j = i+1 … n−1: op()\`?`,
    explanation: (p: LoopParams, answer: string) =>
      p.kind === 'rect'
        ? `The inner loop makes \`m = ${p.m}\` iterations for each of the \`n = ${p.n}\` of the outer one: \`${p.n} · ${p.m} = ${answer}\`.`
        : `The inner loop makes \`n − 1 − i\` iterations: \`${p.n - 1} + ${p.n - 2} + … + 0 = n(n − 1)/2 = ${answer}\`, one per pair \`i < j\`. It is still \`O(n²)\`.`,
  },
  'fp-dominant': {
    prompt: (p: DominantParams) => `What is the order of growth of \`f(n) = ${polyText(p.terms)}\`?`,
    explanation: (_p: DominantParams, answer: string) =>
      `The fastest-growing term decides, even with the smallest coefficient: coefficients are constants and the other terms fall behind for large \`n\`. \`f(n) = ${answer}\`.`,
  },
  'f-07': {
    prompt: 'Why does reading `A[i]` from an array cost `O(1)` whatever `i` is?',
    options: [
      'Memory is contiguous: the address is `base + i·s`, one addition and one product',
      'The array stores a pointer to each element',
      'The array is traversed from the start, but very fast',
      'The elements are sorted and found by bisection',
    ],
    explanation:
      'Since the elements fill a contiguous block and all of them take `s` bytes, the address of `A[i]` is computed directly; there is no need to go through the previous ones.',
  },
  'f-08': {
    prompt: 'In a static array with free capacity, inserting at the end shifts no element.',
    explanation:
      'True. It writes `A[n]` and increments `n`: `O(1)`. Only inserting in the middle forces shifting right the elements behind it.',
  },
  'fp-address': {
    prompt: (p: AddressParams) =>
      `An array starts at address ${p.base} and each element takes ${p.size} bytes. At which address is \`A[${p.index}]\`?`,
    explanation: (p: AddressParams, answer: string) =>
      `\`addr(A[i]) = base + i·s = ${p.base} + ${p.index}·${p.size} = ${answer}\`. Indices start at 0, so \`A[${p.index}]\` has ${p.index} elements before it.`,
  },
  'fp-shift': {
    prompt: (p: ShiftParams) =>
      `A static array with capacity \`m = ${p.m}\` holds \`[${list(p.values)}]\` in \`A[0 … ${p.values.length - 1}]\`. How many elements must be shifted to insert a value at position ${p.index}?`,
    explanation: (p: ShiftParams, answer: string) =>
      `A gap is opened by moving \`A[${p.index} … ${p.values.length - 1}]\` one cell to the right, starting with the last: \`n − i = ${p.values.length} − ${p.index} = ${answer}\`.`,
  },
  'f-09': {
    prompt: 'Why does a dynamic array grow by multiplying its capacity (×2) instead of adding a fixed amount (`m + 10`)?',
    options: [
      'With a fixed increment the copies add up to `O(n²)`; with ×2 they add up to less than `2n`',
      'Because allocating memory in powers of 2 is mandatory',
      'Because with ×2 elements never need copying',
      'Because a fixed increment wastes more free memory',
    ],
    explanation:
      'With ×2 and initial capacity 1, `1 + 2 + 4 + …` elements are copied, fewer than `2n` in total, and `push` costs `O(1)` amortized. Adding 10 grows every 10 pushes and each copy is longer: the total is quadratic.',
  },
  'f-10': {
    prompt: 'In a dynamic array with ×2 growth, every `push` costs `O(1)` in the worst case.',
    explanation:
      'False. The `push` that finds the array full copies all `n` elements: `O(n)`. What is `O(1)` is the amortized cost over a sequence of pushes.',
  },
  'fp-capacity': {
    prompt: (p: GrowthParams) =>
      `An empty dynamic array with initial capacity ${p.initial} doubles its capacity when it fills up. What is its capacity after ${p.n} pushes?`,
    explanation: (p: GrowthParams, answer: string) =>
      `Capacity doubles from ${p.initial} only when \`n = m\`: it is the first of the series ${p.initial}, ${p.initial * 2}, ${p.initial * 4}, … that fits ${p.n} elements, ${answer}.`,
  },
  'fp-copies': {
    prompt: (p: GrowthParams) =>
      `An empty dynamic array with initial capacity ${p.initial} doubles its capacity when it fills up. How many elements are copied in total during ${p.n} pushes?`,
    explanation: (p: GrowthParams, answer: string) =>
      `Each growth copies as many elements as the capacity that filled up (${p.initial}, ${p.initial * 2}, …). Adding the growths up to ${p.n} elements: ${answer} copies, always fewer than \`2n\`.`,
  },
  'f-11': {
    prompt: 'What happens when a `NULL` pointer is dereferenced?',
    options: [
      'It is an error: `NULL` points to no data, it must be checked first',
      'The value 0 is obtained',
      'The first element of the structure is accessed',
      'A new node is allocated automatically',
    ],
    explanation:
      '`NULL` marks the absence of data (end of a list, empty child, empty structure). Following it leads to no valid cell, so every traversal checks `p ≠ NULL` before using `*p`.',
  },
  'f-12': {
    prompt: 'In a linked structure, accessing element `i` costs `O(1)`, just like in an array.',
    explanation:
      'False. Without contiguous addresses there is no arithmetic leading to element `i`: `i` pointers must be followed from the first one, `O(i)`.',
  },
  'f-13': {
    prompt: 'What advantage does a linked structure have over an array?',
    options: [
      'With the position already located, inserting or removing only reassigns pointers, in `O(1)`',
      'Better cache locality',
      'Less memory per element',
      'Direct access to element `i`',
    ],
    explanation:
      'Linking or unlinking a node does not move the other data. In exchange, each node spends an extra pointer, access by position is `O(i)` and scattered nodes make worse use of the cache.',
  },
  'f-14': {
    prompt: 'In languages such as Java or Python, object variables are references: pointers without arithmetic.',
    explanation:
      'True. The variable stores where the object is, not the object: assigning it to another copies the reference and both see the same changes. What they do not allow is adding to the address.',
  },
};
