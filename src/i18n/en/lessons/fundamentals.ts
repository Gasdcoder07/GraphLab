import type { LessonTheory } from '../../es/lessons';

export const fundamentals: Record<string, LessonTheory> = {
  'que-es': {
    lead: 'A data structure is a way of organising data in memory so that certain operations are cheap. First you fix which operations are needed (the contract); then, how they are implemented.',
    sections: [
      {
        title: 'ADT: the contract',
        body: [
          'An abstract data type (ADT) describes a set of values and the operations allowed on them, without saying how they are stored. A stack, for example, promises `push`, `pop` and `peek` with LIFO discipline: last in, first out.',
          'Code that uses the ADT only depends on the contract: the implementation can change without touching it.',
        ],
        code: ['ADT Stack', '  push(v)  adds v on top', '  pop()    removes and returns the top', '  peek()   returns the top, keeps it', '  empty()  are there no elements?'],
      },
      {
        title: 'Implementation: the cost',
        body: [
          'The implementation picks the memory representation (an array, linked nodes, a table) and with it the cost of each operation. The same ADT can have implementations with different costs.',
          'No need to understand the table yet: `O` notation is defined in 1.2, and stacks (3.1), hash tables (4.1) and binary search trees or BSTs (5.3) come later.',
          'A dictionary stores values and finds them by key. “Expected” is an average that assumes the hash function spreads the keys well (4.1).',
        ],
        table: {
          head: ['ADT', 'Implementation', 'Key operation', 'Cost'],
          rows: [
            ['Stack', 'linked list', 'push / pop', 'O(1)'],
            ['Stack', 'dynamic array', 'push', 'O(1) amortized'],
            ['Dictionary', 'hash table', 'search', 'O(1) expected'],
            ['Dictionary', 'balanced BST', 'search', 'O(log n)'],
          ],
        },
      },
      {
        title: 'How to choose',
        body: [
          'Start from the most frequent operations and their requirements (order, lookup by key, access by position) and pick the implementation that makes them cheap. No structure is best at everything: each one trades one cost for another.',
        ],
      },
    ],
    tryIt: [],
  },
  'coste-asintotico': {
    lead: 'Asymptotic cost describes how the work of an algorithm grows as the input grows, ignoring constants and machine details. It lets you compare structures without timing them.',
    recall: 'In 1.1, each implementation of an ADT fixed the cost of its operations, such as `O(1)` or `O(log n)`. Here you define what that notation claims and over which inputs it is measured.',
    sections: [
      {
        title: 'O, Ω and Θ',
        body: [
          '`f(n) = O(g(n))` if, from some `n₀` on, `f(n) ≤ c·g(n)` for some constant `c > 0`: an upper bound. `Ω` is the lower bound and `Θ` the tight one (both at once). Here `f(n)` is a cost: never negative.',
          '`O` only promises a ceiling: `3n = O(n²)` is also true. When the exact order is known, `Θ` states it unambiguously.',
          'That is why `3n² + 5n + 7 = Θ(n²)`: the dominant term decides and the constants vanish.',
        ],
        code: ['O(g):  f(n) ≤ c·g(n)    for n ≥ n₀', 'Ω(g):  f(n) ≥ c·g(n)    for n ≥ n₀', 'Θ(g):  O(g) and Ω(g) at once'],
      },
      {
        title: 'Common orders',
        table: {
          head: ['Order', 'Name', 'Example'],
          rows: [
            ['O(1)', 'constant', 'read A[i] in an array (1.3)'],
            ['O(log n)', 'logarithmic', 'search a balanced BST (5.6)'],
            ['O(n)', 'linear', 'walk a list (2.1)'],
            ['O(n log n)', 'linearithmic', 'sort with heapsort (6.6)'],
            ['O(n²)', 'quadratic', 'compare every pair'],
          ],
        },
      },
      {
        title: 'Best, worst and average case',
        body: [
          'The cost may depend on the actual input, not just on its size `n`. Looking for a value by comparing elements one by one takes `1` comparison if it is first (best case) and `n` if it is last or missing (worst case).',
          'If the value is present and every position is equally likely, the average is `(1 + 2 + … + n) / n = (n + 1) / 2` comparisons. With other inputs, the average changes.',
          'The case (best, worst, average) says which inputs are measured; `O`, `Ω` and `Θ` bound the resulting cost. They are different axes: `O` does not mean worst case.',
          'In this search, the best case is `Θ(1)` and the worst `Θ(n)`. Unless stated otherwise, a bound refers to the worst case.',
        ],
      },
      {
        title: 'Amortized cost',
        body: [
          'Some operations are almost always cheap and occasionally expensive. Amortized cost spreads the total of a sequence of `n` operations over the `n`: if they add up to `O(n)`, each costs `O(1)` amortized even if one of them costs `O(n)`. That is the case of `push` on a dynamic array (1.4).',
          'The guarantee holds for the whole sequence, with no probabilities: it is not the same as the average case.',
        ],
      },
    ],
    tryIt: [],
  },
  'arreglos-estaticos': {
    lead: 'An array reserves one contiguous block of memory for m elements of the same size. That contiguity gives direct access by index, but forces elements to shift when inserting in the middle.',
    recall: 'The `O(1)` and `O(n)` bounds of 1.2 now show up on the first concrete representation: reading by index is constant and inserting is linear in the worst case.',
    sections: [
      {
        title: 'Contiguous memory',
        body: [
          'If the array starts at address `base` and each element takes `s` bytes, element `i` lives at `base + i·s`. Computing that address is one addition and one multiplication: reading or writing `A[i]` costs `O(1)` whatever `i` is.',
          'An address is the number that identifies a position in memory (1.5). Accessing any address is assumed to cost the same.',
        ],
        code: ['addr(A[i]) = base + i · s', 'A = [12|7|25|3|18|_|_|_]   m = 8, n = 5'],
      },
      {
        title: 'Insert and delete · O(n)',
        body: [
          'To insert at position `i` you must open a gap: move elements `A[i … n−1]` one slot to the right, starting from the last so nothing is overwritten: that is `n − i` moves.',
          'Deleting at `i` shifts `A[i+1 … n−1]` to the left: `n − i − 1` moves. The worst case is `i = 0`, with `n` to insert and `n − 1` to delete.',
          'Inserting at the end (with free capacity) or deleting the last element shifts nothing: `O(1)`.',
        ],
        code: ['// requires n < m  and  0 ≤ i ≤ n', 'for j = n − 1 down to i:', '    A[j + 1] = A[j]', 'A[i] = v', 'n = n + 1'],
      },
      {
        title: 'Fixed capacity',
        body: [
          'A static array has a capacity `m` decided when it is created. If `n = m`, nothing else fits: the insertion must be rejected (overflow) or you switch to a dynamic array (1.4).',
        ],
      },
    ],
    tryIt: [],
  },
  'arreglos-dinamicos': {
    lead: 'A dynamic array seems to have no limit: when it fills up, it reserves one twice as large and copies the elements. That copy is expensive, but it happens so rarely that push still costs O(1) amortized.',
    recall: 'The array of 1.3 rejected the insertion when `n = m`. Here it is replaced by a larger one, and the amortized cost of 1.2 explains why that pays off.',
    sections: [
      {
        title: 'Geometric growth ×2',
        body: [
          'It keeps `n` (elements) and `m` (capacity). While `n < m`, `push` writes to `A[n]`. If `n = m`, it reserves an array of `2m`, copies the `n` elements and frees the old one. It starts with `m ≥ 1`.',
        ],
        code: ['push(v):', '    if n = m:', '        B = new array of 2m', '        copy A[0 … n−1] into B', '        A = B;  m = 2m', '    A[n] = v;  n = n + 1'],
      },
      {
        title: 'Why O(1) amortized',
        body: [
          'Starting from capacity 1, the copies are `1 + 2 + 4 + …` up to the largest power of 2 below `n`: fewer than `2n` in total.',
          'Adding the `n` writes, `n` pushes cost less than `3n`: `O(1)` amortized each.',
          'Growing by a fixed amount (`m + 10`) does not work: the copies add up to `Θ(n²)`. Any constant factor greater than 1 works: what matters is multiplying.',
        ],
        table: {
          head: ['Push no.', 'Capacity before', 'Copies'],
          rows: [
            ['1', '1', '0'],
            ['2', '1', '1'],
            ['3', '2', '2'],
            ['5', '4', '4'],
            ['9', '8', '8'],
          ],
        },
      },
      {
        title: 'In the lab',
        body: [
          'The array stack in STACK/LAB is a dynamic array: `Push` is `push`. It starts with capacity 4 and full, so the first insertion shows the whole growth.',
          'A stack (3.1) always adds at the end of the array. The lab caps it at 16 slots; the algorithm has no such cap.',
        ],
      },
    ],
    tryIt: [
      'The array is full (4/4): run `Push` with 30 and follow with `→` the steps that grow it to 8, copy and write.',
      'Push three more values: each one is a single write, with no copies.',
      'Compare `copies` in `Analysis` between the first insertion and the next ones.',
    ],
  },
  'memoria-punteros': {
    lead: 'A pointer is a variable that holds the address of another piece of data. With pointers, the elements of a structure can live scattered in memory and still be connected: it is the basis of lists, trees and graphs.',
    recall: 'In 1.3, `base + i·s` computed where each element was because they were contiguous. Without contiguity there is nothing to compute: the address has to be stored.',
    sections: [
      {
        title: 'Addresses and references',
        body: [
          'Memory is a sequence of numbered cells; that number is the address. A pointer `p` holds an address and `*p` reaches the data stored there; if it is a record, `p.field` reads one field (in C, `p->field`). In languages like Java or Python, object variables are references: pointers without arithmetic.',
          'All pointers on a machine usually take the same space, whatever they point to: 8 bytes on 64-bit and 4 on 32-bit.',
        ],
        code: ['x = 42            // x lives at 0x1A0', 'p = &x            // p holds 0x1A0', '*p = 7            // now x = 7'],
      },
      {
        title: 'NULL',
        body: [
          '`NULL` is a special value that points nowhere. It marks the end of a list, a missing child in a tree or an empty structure. Dereferencing `NULL` is an error: before following a pointer, check that it is not `NULL`.',
        ],
      },
      {
        title: 'Contiguous versus linked',
        body: [
          'An array finds element `i` with address arithmetic; a linked structure has to follow `i` pointers. In exchange, linking or unlinking a node only reassigns pointers, without moving any other data.',
          'The cache brings memory in blocks: reading neighbouring data (locality) is usually much faster than jumping between scattered nodes.',
        ],
        table: {
          head: ['', 'Array', 'Linked'],
          rows: [
            ['Access the i-th', 'O(1)', 'O(i)'],
            ['Insert after a located element', 'O(n)', 'O(1)'],
            ['Extra memory', 'free capacity', 'one pointer per node'],
            ['Cache locality', 'high', 'low'],
          ],
        },
      },
    ],
    tryIt: [],
  },
};
