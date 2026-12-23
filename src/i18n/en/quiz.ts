import { fundamentalsQuestions } from './quizBanks/fundamentals';
import { listsQuestions } from './quizBanks/lists';
import { stacksQuestions } from './quizBanks/stacks';
import { heapsQuestions } from './quizBanks/heaps';
import { graphsQuestions } from './quizBanks/graphs';
import type { HashH2Params, HashKeyParams, HashResizeParams, HashTableParams } from '../../lib/quiz/banks/hash';
import type {
  AvlCaseParams,
  BstKeysParams,
  BstRemoveParams,
  BstSearchParams,
  MinHeightParams,
  TraversalKind,
  TraversalParams,
} from '../../lib/quiz/banks/trees';
import type { Messages } from '../es';

const table = (slots: (number | null)[]) => `[${slots.map((s) => (s === null ? '—' : s)).join(' · ')}]`;
const keys = (list: number[]) => list.join(', ');

const ORDER: Record<TraversalKind, string> = {
  pre: 'preorder',
  in: 'inorder',
  post: 'postorder',
  level: 'level-order',
};

export const quiz: Messages['quiz'] = {
  page: {
    main: (topic: string) => `Theory assessment: ${topic}`,
    wordmark: 'EVAL',
    kicker: (index: string) => `TOPIC ${index} · THEORY ASSESSMENT`,
    title: 'Theory assessment',
    intro: (n: number, pass: number) =>
      `${n} questions drawn from the lessons of the topic. They are graded on submission; the pass mark is ${pass} %.`,
    note: 'Self-assessment: the result is stored only in this browser.',
    statsKicker: 'History',
    best: (pct: number) => `Best score: ${pct} %`,
    attempts: (n: number) => (n === 1 ? '1 attempt' : `${n} attempts`),
    noAttempts: 'No attempts yet',
    passedPill: 'PASSED',
    pendingPill: 'PENDING',
    questionKicker: (i: number, total: number) => `QUESTION ${i} / ${total}`,
    lessonRef: (index: string) => `LESSON ${index}`,
    true: 'True',
    false: 'False',
    answered: (done: number, total: number) => `${done} / ${total} answered`,
    submit: 'Submit',
    submitMissing: (n: number) => (n === 1 ? '1 question left to answer' : `${n} questions left to answer`),
    resultKicker: 'Result',
    score: (score: number, total: number) => `${score} / ${total}`,
    percent: (pct: number) => `${pct} %`,
    passed: 'Passed',
    failed: 'Not passed',
    passedNote: (pass: number) => `Above ${pass} %. Retake the assessment to practise with other questions.`,
    failedNote: (pass: number) =>
      `${pass} % is required. Review the lessons of the missed questions and retake the assessment.`,
    correct: 'CORRECT',
    wrong: 'WRONG',
    yourAnswer: 'Your answer',
    rightAnswer: 'Correct answer',
    review: (index: string) => `Review lesson ${index}`,
    retry: 'Retake with other questions',
    toTopic: 'Back to topic',
    lockedKicker: 'Assessment locked',
    lockedTitle: 'Lessons first',
    lockedBody: (missing: number, total: number) =>
      `The assessment unlocks once all ${total} lessons of the topic have been viewed. ${missing} left:`,
    lockedNote: 'A lesson counts as viewed once it is opened in this browser.',
    lockedFirst: (index: string) => `Go to lesson ${index}`,
    startKicker: 'Before you start',
    startTitle: 'How the assessment works',
    startQuestions: (n: number, lessons: string) => `${n} questions drawn from lessons ${lessons}.`,
    startTypes: 'Multiple choice, true or false and calculation questions with random data.',
    startAll: 'Every question must be answered before submitting. There is no time limit.',
    startGrading: (pass: number) => `Graded on submission; the pass mark is ${pass} %.`,
    startStorage: 'The result is stored only in this browser. Retaking draws other questions.',
    startContinue: 'Continue',
    dock: 'Assessment actions',
  },
  entry: {
    index: 'EV',
    title: 'Theory assessment',
    summary: (n: number) => `${n} questions on the whole topic, graded at the end.`,
    open: 'Open the theory assessment of the topic',
    pagerLabel: 'Assessment',
    lockedPill: 'LOCKED',
    lockedSummary: (indexes: string[]) => `Unlocks once every lesson has been viewed. Missing: ${indexes.join(' · ')}.`,
  },
  questions: {
    fundamentals: fundamentalsQuestions,
    'linked-lists': listsQuestions,
    'stacks-queues': stacksQuestions,
    heaps: heapsQuestions,
    graphs: graphsQuestions,
    'hash-maps': {
      'h-01': {
        prompt: 'With `h(k) = k mod m`, why should `m` be prime?',
        options: [
          'It breaks patterns of keys that share divisors with `m`',
          'It guarantees there are no collisions',
          'It makes computing `h(k)` faster',
          'It lets `α` exceed 1 without losing performance',
        ],
        explanation:
          'With `k mod m` only the remainder matters: if `m` shares divisors with a frequent key pattern, those keys pile up in a few slots. A prime breaks such patterns, but does not prevent collisions.',
      },
      'h-02': {
        prompt: 'A well-chosen hash function avoids every collision even if there are more possible keys than slots.',
        explanation:
          'False. By the pigeonhole principle, with more possible keys than slots at least two share a slot: every table needs a collision strategy.',
      },
      'hp-slot': {
        prompt: (p: HashKeyParams) => `With \`h(k) = k mod m\` and \`m = ${p.m}\`, which slot does key ${p.key} map to?`,
        explanation: (p: HashKeyParams, answer: string) =>
          `\`${p.key} mod ${p.m} = ${answer}\`: the remainder of dividing the key by the capacity.`,
      },
      'h-03': {
        prompt: 'With chaining and a hash that spreads keys well, what does a search cost on average?',
        options: ['`O(1 + α)`', '`O(log n)`', '`O(α²)`', '`O(m)`'],
        explanation:
          'The average chain is `α = n/m` long: computing `h(k)` (the 1) plus walking, on average, part of the chain (the `α`).',
      },
      'h-04': {
        prompt: 'With chaining, the load factor `α` can be greater than 1.',
        explanation:
          'True. Chains grow without bound, so there can be more keys than buckets: the table never fills up, it only gets slower.',
      },
      'h-05': {
        prompt: 'What is primary clustering in linear probing?',
        options: [
          'Runs of contiguous occupied slots that grow every time a key lands in them',
          'Keys with the same `h(k)` following the same jump sequence',
          'The table filling up before reaching `α = 1`',
          'Tombstones making searches longer',
        ],
        explanation:
          'A key landing inside a cluster walks to its end and extends it by one slot: large clusters grow faster. The same jump sequence for the same `h(k)` is secondary clustering.',
      },
      'h-06': {
        prompt: 'A linear-probing search stops when it finds the key or an empty slot.',
        explanation:
          'True. Had the key been further along, its insertion would have stopped at that empty slot; so the empty slot proves it is absent.',
      },
      'hp-linear': {
        prompt: (p: HashTableParams) =>
          `Linear-probing table, \`m = ${p.m}\`, slots 0…${p.m - 1} = \`${table(p.slots)}\` (— = empty). Which slot does key ${p.key} end up in when inserted?`,
        explanation: (p: HashTableParams, answer: string) =>
          `\`h(${p.key}) = ${p.key % p.m}\` is taken; linear probing moves one slot at a time, wrapping around, to the first empty one: slot ${answer}.`,
      },
      'hp-probes': {
        prompt: (p: HashTableParams) =>
          `Linear-probing table, \`m = ${p.m}\`, slots 0…${p.m - 1} = \`${table(p.slots)}\` (— = empty). How many probes does inserting ${p.key} take, counting the one at \`h(k)\`?`,
        explanation: (p: HashTableParams, answer: string) =>
          `From \`h(${p.key}) = ${p.key % p.m}\` consecutive slots are visited up to the first empty one: ${answer} probes in total.`,
      },
      'h-07': {
        prompt: 'With prime `m`, how many distinct slots does the sequence `(h(k) + i²) mod m` visit?',
        options: ['`⌈m/2⌉`', '`m`', '`m − 1`', '`⌊√m⌋`'],
        explanation:
          'Squares modulo a prime take only `⌈m/2⌉` distinct values. That is why quadratic probing only guarantees a free slot with `α ≤ 0.5`.',
      },
      'h-08': {
        prompt: 'Quadratic probing removes secondary clustering.',
        explanation:
          'False. It removes primary clustering, but two keys with the same `h(k)` still follow the same jumps. Only a key-dependent step (double hashing) removes it.',
      },
      'hp-quad': {
        prompt: (p: HashKeyParams) =>
          `Quadratic probing with \`m = ${p.m}\`: which slots do probes \`i = 0…3\` of key ${p.key} visit?`,
        explanation: (p: HashKeyParams, answer: string) =>
          `\`h(${p.key}) = ${p.key % p.m}\` and the jumps are \`0, 1, 4, 9\` modulo ${p.m}: ${answer}.`,
      },
      'h-09': {
        prompt: 'In double hashing, why can `h₂(k)` never be 0?',
        options: [
          'Because the probe sequence would never move past `h(k)`',
          'Because `0` is not a valid table index',
          'Because it would make `h(k)` and `h₂(k)` equal',
          'Because it would force a resize',
        ],
        explanation: 'With step 0, `h(k) + i · 0` is always the same slot: probing would get stuck.',
      },
      'h-10': {
        prompt:
          'With prime `m` and `1 ≤ h₂(k) ≤ m − 1`, the double-hashing sequence visits every slot before repeating.',
        explanation: 'True. Any step between 1 and `m − 1` is coprime with a prime `m`, so it covers all `m` slots.',
      },
      'hp-h2': {
        prompt: (p: HashH2Params) =>
          `Double hashing with \`m = ${p.m}\` and \`h₂(k) = R − (k mod R)\`, where \`R\` is the largest prime below \`m\`. What is \`h₂(${p.key})\`?`,
        explanation: (p: HashH2Params, answer: string) =>
          `The largest prime below ${p.m} is \`R = ${p.r}\`; \`h₂(${p.key}) = ${p.r} − (${p.key} mod ${p.r}) = ${answer}\`.`,
      },
      'h-11': {
        prompt: 'In open addressing, what happens if deleting a key just empties its slot?',
        options: [
          'Searches for keys that passed through that slot when inserted can fail',
          'The table loses capacity until it is resized',
          'The load factor is no longer valid',
          'Nothing: it is the standard way to delete',
        ],
        explanation:
          'A search stops at the first empty slot. A key that got further by passing through that slot would no longer be found. That is why a tombstone is left.',
      },
      'h-12': {
        prompt: 'Tombstones do not make searches longer because they are not keys.',
        explanation:
          'False. They do not count as keys, but a search must skip them and keep probing: they lengthen probes just like a key.',
      },
      'h-13': {
        prompt: 'Which `α` threshold does quadratic probing use to guarantee a free slot?',
        options: ['`0.5`', '`0.7`', '`1`', '`0.9`'],
        explanation:
          'With prime `m`, the quadratic sequence visits `⌈m/2⌉` slots: there is a guarantee only if the table is at most half full.',
      },
      'h-14': {
        prompt: 'When resizing, it is enough to copy each slot to the same index of the new table.',
        explanation: 'False. `m` changes, so `h(k) = k mod m` changes: every key must be reinserted with the new function.',
      },
      'h-15': {
        prompt: 'If capacity doubles when the threshold is exceeded, what does inserting into a hash table cost?',
        options: ['`O(1)` expected amortized', '`O(n)` on every insertion', '`O(log n)` amortized', '`O(n)` amortized'],
        explanation:
          'Under uniform hashing, about `m` cheap insertions fit between two resizes; the reinsertion cost is spread over them, as with a dynamic array `push`.',
      },
      'hp-resize': {
        prompt: (p: HashResizeParams) =>
          `A table with \`m = ${p.m}\` is resized to \`m′ = nextPrime(2m)\`, the smallest prime ≥ \`2m\`. What is the new capacity?`,
        explanation: (p: HashResizeParams, answer: string) => `\`2m = ${2 * p.m}\` and the first prime from there is ${answer}.`,
      },
    },
    trees: {
      't-01': {
        prompt: 'At most how many nodes can a binary tree of height `h` have?',
        options: ['`2^(h+1) − 1`', '`2^h`', '`2h + 1`', '`h²`'],
        explanation: 'Level `d` has at most `2^d` nodes; adding levels 0…h gives `2^(h+1) − 1`.',
      },
      't-02': {
        prompt: 'The height of a tree is measured in edges of the longest path from the root to a leaf.',
        explanation: 'True. A single-node tree has height 0.',
      },
      'tp-minheight': {
        prompt: (p: MinHeightParams) => `What is the minimum height of a binary tree with ${p.n} nodes?`,
        explanation: (p: MinHeightParams, answer: string) =>
          `\`h ≥ ⌊log₂ n⌋\`, and a complete tree reaches it: \`⌊log₂ ${p.n}⌋ = ${answer}\`.`,
      },
      't-03': {
        prompt: 'Which traversal of a BST returns the keys in increasing order?',
        options: ['Inorder', 'Preorder', 'Postorder', 'Level-order'],
        explanation:
          'Inorder visits the left subtree (smaller keys), the node and the right subtree (larger): exactly the BST invariant.',
      },
      't-04': {
        prompt: 'Which auxiliary structure does level-order traversal use?',
        options: ['A queue', 'A stack', 'A hash table', 'A heap'],
        explanation: 'Dequeue a node, visit it and enqueue its children: FIFO order yields the levels top-down. It is graph BFS.',
      },
      'tp-traversal': {
        prompt: (p: TraversalParams) =>
          `${keys(p.keys)} are inserted, in that order, into an empty BST. What is its ${ORDER[p.order]} traversal?`,
        explanation: (p: TraversalParams, answer: string) => `Once the tree is built, the ${ORDER[p.order]} traversal is ${answer}.`,
      },
      't-05': {
        prompt: 'What does searching a BST of height `h` cost?',
        options: ['`O(h)`', '`O(1)`', '`O(n log n)`', '`O(log h)`'],
        explanation: 'The search walks a single path down from the root: at most `h + 1` comparisons.',
      },
      't-06': {
        prompt: 'In a BST it is enough for each node to be greater than its left child and smaller than its right child.',
        explanation:
          'False. The invariant holds for whole subtrees: every key in the left subtree is smaller and every key in the right one is larger.',
      },
      'tp-height': {
        prompt: (p: BstKeysParams) =>
          `${keys(p.keys)} are inserted, in that order, into an empty BST. What is the height of the tree (in edges)?`,
        explanation: (_p: BstKeysParams, answer: string) =>
          `Each key goes down to a gap and becomes a leaf; the longest root-to-leaf path has ${answer} edges.`,
      },
      'tp-search': {
        prompt: (p: BstSearchParams) =>
          `${keys(p.keys)} are inserted, in that order, into an empty BST. How many nodes does a search for ${p.target} compare with?`,
        explanation: (p: BstSearchParams, answer: string) =>
          `The search goes down from the root and compares ${p.target} with ${answer} nodes until it ${
            p.keys.includes(p.target) ? 'finds it' : 'reaches a gap'
          }.`,
      },
      't-07': {
        prompt: 'How is a node with two children deleted from a BST?',
        options: [
          'Its inorder successor is copied into it and the successor is deleted',
          'It is removed together with its whole subtree',
          'Its left child always takes its place',
          'It is rotated right until it is a leaf',
        ],
        explanation:
          'The successor (minimum of the right subtree) is the next key in order: it can take the place without breaking the invariant.',
      },
      't-08': {
        prompt: 'The inorder successor of a node with two children never has a left child.',
        explanation:
          'True. It is the minimum of the right subtree: reached by going left until you cannot. That is why deleting it is an easy case.',
      },
      'tp-remove': {
        prompt: (p: BstRemoveParams) =>
          `${keys(p.keys)} are inserted, in that order, into an empty BST. When ${p.target}, which has two children, is deleted, which key takes its place?`,
        explanation: (p: BstRemoveParams, answer: string) =>
          `Its inorder successor replaces it, the minimum of ${p.target}'s right subtree: ${answer}.`,
      },
      't-09': {
        prompt: 'If `n` already sorted keys are inserted into an empty BST, what is its height?',
        options: ['`n − 1`', '`⌊log₂ n⌋`', '`n / 2`', '`2 · log₂ n`'],
        explanation:
          'Each key goes to the right of the previous one and the tree degenerates into a list: `h = n − 1`, and search costs `O(n)`.',
      },
      't-10': {
        prompt: 'Which values can the balance factor `bf(x)` of an AVL node take?',
        options: ['`−1`, `0` or `+1`', 'Only `0`', 'From `−2` to `+2`', 'Any, as long as `h = O(log n)`'],
        explanation: '`bf(x) = h(left) − h(right)` must stay in {−1, 0, +1}; the first node with `|bf| = 2` is fixed with rotations.',
      },
      't-11': {
        prompt: 'An AVL insertion needs at most one repair (single or double rotation).',
        explanation:
          'True. The repair restores the subtree to its height before the insertion, so ancestors do not change. A deletion may need one per level.',
      },
      'tp-avl': {
        prompt: (p: AvlCaseParams) =>
          `${keys(p.keys)} are inserted, in that order, into an empty AVL. Which imbalance case appears at the root?`,
        explanation: (_p: AvlCaseParams, answer: string) =>
          `The path from the root to the third key decides the case: ${answer}. After the repair, the middle key ends up at the root.`,
      },
      't-12': {
        prompt: 'When inserting into a red-black tree, what is done if the new key’s parent and uncle are both red?',
        options: [
          'Recolor: parent and uncle to black, grandparent to red',
          'A single rotation at the grandparent',
          'Two rotations, as in the zigzag case',
          'Nothing: the tree is still valid',
        ],
        explanation: 'With a red uncle, recoloring is enough; the problem may move up two levels. Rotations are for a black uncle.',
      },
      't-13': {
        prompt: 'In a red-black tree, the new key enters as a black leaf.',
        explanation:
          'False. It enters red, because a red leaf does not change the black height of any path; it can only break the black-root or the no-two-reds rule.',
      },
      't-14': {
        prompt: 'In a B-tree with minimum degree `t = 2`, how many keys does a non-root node hold?',
        options: ['From 1 to 3', 'From 2 to 4', 'From 1 to 2', 'From 2 to 3'],
        explanation: '`t − 1 ≤ #keys ≤ 2t − 1`: with `t = 2`, from 1 to 3 (the 2-3-4 tree).',
      },
      't-15': {
        prompt: 'A B-tree only grows in height when the root is split.',
        explanation:
          'True. Splits push a key up to the parent; only splitting the root adds a new level, at the top, and all leaves stay at the same depth.',
      },
      't-16': {
        prompt: 'What does searching for a word `w` cost in a trie holding `n` words?',
        options: ['`O(|w|)`', '`O(log n)`', '`O(n)`', '`O(n · |w|)`'],
        explanation: 'One edge per letter is followed, regardless of how many words are stored.',
      },
      't-17': {
        prompt: 'In a trie, if the path of a prefix exists, that prefix is a stored word.',
        explanation: 'False. Only if the final node is terminal: `so` may exist as part of the path of `sol` without being a word.',
      },
    },
  },
};
