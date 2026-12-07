import type { Messages } from '../es';

export const common: Pick<Messages, 'prefs' | 'titles' | 'wordmarks' | 'labHeader' | 'nav' | 'status' | 'labs'> = {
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
  },
  wordmarks: {
    graph: ['GRAPH', 'LAB'],
    tree: ['TREE', 'LAB'],
    list: ['LIST', 'LAB'],
    hash: ['HASH', 'LAB'],
  },
  labHeader: {
    back: 'Back to DS/LAB',
  },
  nav: {
    kicker: 'Navigation',
    title: 'Labs',
    open: 'Open labs menu',
    close: 'Close menu',
    trigger: 'Labs',
    home: 'Home',
    disabled: 'Lab in design: not available yet. Explore Graphs, Linked lists or Trees.',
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
      summary: 'BST, AVL, heap, red-black, B-tree and trie.',
      detail:
        'Step-by-step insertion, search and removal on BST, AVL, binary heap, red-black, B-tree and trie, with live invariants.',
      features: ['BST, AVL, red-black and B-tree', 'Binary heap and word trie', 'Step-by-step trace with rotations'],
    },
    'hash-maps': {
      name: 'Hash maps',
      domain: 'DATA STRUCTURES',
      summary: 'Buckets, collisions and load factor.',
      detail:
        'Chaining, linear, quadratic and double hashing step by step: every h(k), every probe, tombstones and rehash.',
      features: ['Chaining and open addressing', 'Probe arcs and tombstones', 'Load factor and rehash'],
    },
  },
};
