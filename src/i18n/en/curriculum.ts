import type { Messages } from '../es';

export const curriculum: Messages['curriculum'] = {
  topics: {
    fundamentals: {
      name: 'Fundamentals',
      summary: 'Asymptotic cost, arrays and memory.',
      goals: [
        'Read and compare asymptotic costs',
        'Understand how an array and a pointer use memory',
        'Tell an ADT apart from its implementation',
      ],
    },
    'linked-lists': {
      name: 'Linked lists',
      summary: 'Nodes, pointers, insertion and traversal.',
      goals: [
        'Manipulate pointers step by step',
        'Compare variants by insertion, removal and traversal cost',
      ],
    },
    'stacks-queues': {
      name: 'Stacks and queues',
      summary: 'LIFO and FIFO on lists and arrays.',
      goals: [
        'Understand LIFO and FIFO as ADTs',
        'Implement them on a list and on an array',
        'Recognize their common uses',
      ],
    },
    'hash-maps': {
      name: 'Hash tables',
      summary: 'Hash functions, collisions and load factor.',
      goals: [
        'Compute h(k) and place a key',
        'Resolve collisions by chaining and by probing',
        'Relate the load factor α to the expected cost',
      ],
    },
    trees: {
      name: 'Trees',
      summary: 'Traversals, search trees and balancing.',
      goals: [
        'Traverse a tree in its four orders',
        'Keep the ordering invariant of a BST',
        'Understand why and how a tree is balanced',
      ],
    },
    heaps: {
      name: 'Heaps and priority queues',
      summary: 'Complete tree in an array, sift-up, sift-down and heapsort.',
      goals: [
        'Store a complete tree in an array',
        'Use a heap as a priority queue',
        'Sort with heapsort',
      ],
    },
    graphs: {
      name: 'Graphs',
      summary: 'Representations, degrees and traversals.',
      goals: [
        'Represent a graph with matrices and lists',
        'Analyze degrees, connectivity and structure',
        'Traverse a graph breadth-first and depth-first',
      ],
    },
  },
  lessons: {
    fundamentals: {
      'que-es': { title: 'What a data structure is', summary: 'ADT versus implementation; operations and contracts.' },
      'coste-asintotico': { title: 'Asymptotic cost', summary: 'O, Ω and Θ; best, worst and average case; amortized cost.' },
      'arreglos-estaticos': { title: 'Static arrays', summary: 'Contiguous memory, O(1) access by index, O(n) insertion.' },
      'arreglos-dinamicos': { title: 'Dynamic arrays', summary: 'Geometric ×2 growth and the amortized cost of push.' },
      'memoria-punteros': { title: 'Memory and pointers', summary: 'Addresses, references and NULL.' },
    },
    'linked-lists': {
      'lista-simple': { title: 'Singly linked list', summary: 'Node, head, traversal and the final NULL.' },
      insertar: { title: 'Insert', summary: 'At the head, at the tail with or without tail, and at a position.' },
      'buscar-eliminar': { title: 'Search and remove', summary: 'Linear search; removal by value and by position.' },
      invertir: { title: 'Reverse', summary: 'Three pointers: prev, curr and next.' },
      'lista-doble': { title: 'Doubly linked list', summary: 'prev links and O(1) removal given the node.' },
      circulares: { title: 'Circular lists', summary: 'A closing condition instead of NULL.' },
      'lista-vs-arreglo': { title: 'List versus array', summary: 'Compared costs and memory locality.' },
    },
    'stacks-queues': {
      pila: { title: 'Stack', summary: 'push, pop and peek on a singly linked list.' },
      'pila-arreglo': { title: 'Array-based stack', summary: 'Top as an index; overflow and growth.' },
      cola: { title: 'Queue', summary: 'enqueue and dequeue with head and tail.' },
      'cola-circular': { title: 'Circular queue', summary: 'front and rear modulo m; full versus empty.' },
      deque: { title: 'Deque', summary: 'Operations at both ends on a doubly linked list.' },
      aplicaciones: { title: 'Applications', summary: 'Balanced parentheses, postfix notation and BFS.' },
    },
    'hash-maps': {
      'funcion-hash': { title: 'Hash function', summary: 'k mod m, why m is prime, and collisions.' },
      encadenamiento: { title: 'Chaining', summary: 'One list per slot; cost 1 + α.' },
      'sondeo-lineal': { title: 'Linear probing', summary: 'h(k) + i and primary clustering.' },
      'sondeo-cuadratico': { title: 'Quadratic probing', summary: 'h(k) + i² and secondary clustering.' },
      'doble-hash': { title: 'Double hashing', summary: 'h₁(k) + i · h₂(k).' },
      'borrado-lapidas': { title: 'Removal and tombstones', summary: 'Why open addressing does not empty the slot.' },
      'factor-carga': { title: 'Load factor and resizing', summary: 'α, expected probes and growing to nextPrime(2m).' },
    },
    trees: {
      terminologia: { title: 'Terminology', summary: 'Root, leaf, height, depth and binary tree.' },
      recorridos: { title: 'Traversals', summary: 'In-order, pre-order, post-order and level order.' },
      bst: { title: 'Binary search tree', summary: 'Ordering invariant; search and insert in O(h).' },
      'eliminar-bst': { title: 'Removing from a BST', summary: 'Leaf, one child, and two children with successor.' },
      degeneracion: { title: 'Degeneration', summary: 'Sorted keys produce h = n − 1.' },
      avl: { title: 'AVL', summary: 'Balance factor; single and double rotations.' },
      'rojo-negro': { title: 'Red-black', summary: 'Five properties; recoloring and rotations.' },
      'b-tree': { title: 'B-tree', summary: 'Order t, node splits and use on disk.' },
      trie: { title: 'Trie', summary: 'Shared prefixes; O(|w|) cost.' },
    },
    heaps: {
      'arbol-completo': { title: 'Complete tree in an array', summary: 'Children at 2i + 1 and 2i + 2; parent at ⌊(i − 1)/2⌋.' },
      insertar: { title: 'Insert', summary: 'Append at the end and sift up.' },
      'extraer-raiz': { title: 'Extract the root', summary: 'Last element to the root and sift down.' },
      heapify: { title: 'Build a heap', summary: 'Bottom-up heapify in O(n).' },
      'cola-prioridad': { title: 'Priority queue', summary: 'ADT on a heap versus a sorted list.' },
      heapsort: { title: 'Heapsort', summary: 'Repeated extraction; O(n log n) in place.' },
    },
    graphs: {
      definiciones: { title: 'Definitions', summary: 'G = (V, E): simple, multigraph and directed.' },
      representaciones: { title: 'Representations', summary: 'Adjacency matrix A, incidence M and adjacency list.' },
      grados: { title: 'Degrees', summary: 'deg(v), the handshake lemma, in- and out-degrees.' },
      bfs: { title: 'Breadth-first search', summary: 'Queue, levels and traversal tree.' },
      dfs: { title: 'Depth-first search', summary: 'Stack or recursion and discovery times.' },
      conexidad: { title: 'Connectivity', summary: 'Connected components.' },
      'grafos-especiales': { title: 'Special graphs', summary: 'Kₙ, bipartite Kₘ,ₙ and the complement Ḡ.' },
      euler: { title: 'Euler paths', summary: 'Circuit and path; the odd-degree criterion.' },
    },
  },
};
