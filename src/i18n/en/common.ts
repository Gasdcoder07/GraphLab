import type { Messages } from '../es';

export const common: Pick<Messages, 'prefs' | 'titles' | 'wordmarks' | 'labHeader' | 'labDock' | 'nav' | 'status' | 'labs'> = {
  prefs: {
    group: 'Display preferences',
    toLight: 'Switch to light mode',
    toDark: 'Switch to dark mode',
    langGroup: 'Language',
    langName: { es: 'Spanish', en: 'English' },
  },
  titles: {
    home: 'DSLAB · Data structures and discrete math lab',
    graph: 'GRAPH/LAB · Graph lab · DSLAB',
    tree: 'TREE/LAB · Tree lab · DSLAB',
    list: 'LIST/LAB · Linked list lab · DSLAB',
    hash: 'HASH/LAB · Hash table lab · DSLAB',
    heap: 'HEAP/LAB · Heap lab · DSLAB',
    stack: 'STACK/LAB · Stacks and queues lab · DSLAB',
    topic: (name) => `${name} · Curriculum · DSLAB`,
    lesson: (index, title) => `${index} ${title} · Lesson · DSLAB`,
    eval: (name) => `Theory assessment · ${name} · DSLAB`,
  },
  wordmarks: {
    graph: ['GRAPH', 'LAB'],
    tree: ['TREE', 'LAB'],
    list: ['LIST', 'LAB'],
    hash: ['HASH', 'LAB'],
    heap: ['HEAP', 'LAB'],
    stack: ['STACK', 'LAB'],
    topic: 'TOPIC',
    lesson: 'LESSON',
  },
  labHeader: {
    back: 'Back to DS/LAB',
    backTo: (name) => `Back to the ${name} topic`,
  },
  labDock: {
    label: 'Lab views',
    context: 'Structure',
    theory: 'Theory',
    lab: 'Lab',
    analysis: 'Analysis',
  },
  nav: {
    kicker: 'Navigation',
    title: 'Curriculum',
    open: 'Open topics menu',
    close: 'Close menu',
    trigger: 'Curriculum',
    home: 'Home',
    lessons: (n) => `${n} lessons`,
    lab: 'LAB',
    openLab: (name) => `Open the ${name} lab`,
    github: 'GitHub repository',
  },
  status: {
    active: 'ACTIVE',
    design: 'IN DESIGN',
  },
  labs: {
    graphs: {
      name: 'Graphs',
      domain: 'DISCRETE MATHEMATICS',
      summary: 'Vertices, edges, degrees and matrices.',
      detail:
        'Build graphs and analyze degree, connectivity, bipartition, Euler condition, the A and M matrices and the complement Ḡ.',
      features: ['Presets and direct editing', 'Adjacency and incidence matrices', 'Complement Ḡ view'],
    },
    'linked-lists': {
      name: 'Linked lists',
      domain: 'DATA STRUCTURES',
      summary: 'Nodes, pointers, insertion and traversal.',
      detail:
        'Singly, doubly and circular lists with step-by-step insertion, search, removal and reversal, showing every reassigned pointer.',
      features: ['Singly, doubly and circular', 'Insertion and removal by position', 'Reversal with prev, curr and next'],
    },
    trees: {
      name: 'Trees',
      domain: 'DATA STRUCTURES',
      summary: 'BST, AVL, red-black, B-tree and trie.',
      detail:
        'Step-by-step insertion, search and removal on BST, AVL, red-black, B-tree and trie, with live invariants.',
      features: ['BST, AVL, red-black and B-tree', 'Word trie', 'Step-by-step trace with rotations'],
    },
    'hash-maps': {
      name: 'Hash maps',
      domain: 'DATA STRUCTURES',
      summary: 'Buckets, collisions and load factor.',
      detail:
        'Chaining, linear, quadratic and double hashing step by step: every h(k), every probe, tombstones and rehash.',
      features: ['Chaining and open addressing', 'Probe arcs and tombstones', 'Load factor and rehash'],
    },
    heaps: {
      name: 'Heaps',
      domain: 'DATA STRUCTURES',
      summary: 'Complete tree in an array, sift-up, sift-down and heapsort.',
      detail:
        'Min-heap and max-heap with tree and array in sync: insertion, root extraction, O(n) construction and heapsort step by step.',
      features: ['Tree and array at once', 'Floyd’s O(n) construction', 'Heapsort with a sorted zone'],
    },
    'stacks-queues': {
      name: 'Stacks and queues',
      domain: 'DATA STRUCTURES',
      summary: 'LIFO and FIFO on lists and arrays.',
      detail:
        'Stack and queue on a linked list and on an array, circular queue with front and rear modulo m, and a deque on a doubly linked list, with every pointer or slot step by step.',
      features: ['Stack and queue on list or array', '×2 growth and circular queue', 'Deque with O(1) ends'],
    },
  },
};
