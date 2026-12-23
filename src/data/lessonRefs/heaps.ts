import type { LessonRefs, LessonSource } from './types';

const ods = (title: string, at: string, page: string): LessonSource => ({
  title,
  by: 'Pat Morin, Open Data Structures',
  at,
  url: `https://opendatastructures.org/ods-java/${page}`,
});

const BINARY_HEAP = ods('BinaryHeap: An Implicit Binary Tree', '§ 10.1', '10_1_BinaryHeap_Implicit_Bi.html');

const MIT: LessonSource = {
  title: 'Lecture 8: Binary Heaps',
  by: 'MIT 6.006 (Demaine, Ku, Solomon)',
  url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/40d4851e550507ca14dc778b9b2266cc_MIT6_006S20_lec8.pdf',
};

const ALGS4_PQ: LessonSource = {
  title: 'Priority Queues',
  by: 'Sedgewick & Wayne, Algorithms 4e',
  at: '§ 2.4',
  url: 'https://algs4.cs.princeton.edu/24pq/',
};

const OPENDSA: LessonSource = {
  title: 'Heaps and Priority Queues',
  by: 'OpenDSA',
  at: '§ 7.17',
  url: 'https://opendsa-server.cs.vt.edu/ODSA/Books/CS3/html/Heaps.html',
};

const WIKI: LessonSource = {
  title: 'Binary heap',
  by: 'Wikipedia',
  url: 'https://en.wikipedia.org/wiki/Binary_heap',
};

export const heaps: Record<string, LessonRefs> = {
  'arbol-completo': {
    builds: ['5.1', '1.3'],
    sources: [BINARY_HEAP, MIT, OPENDSA, WIKI],
  },
  insertar: {
    builds: ['6.1', '1.4'],
    sources: [BINARY_HEAP, MIT, ALGS4_PQ, WIKI],
  },
  'extraer-raiz': {
    builds: ['6.1', '6.2'],
    sources: [BINARY_HEAP, MIT, ALGS4_PQ],
  },
  heapify: {
    builds: ['6.3', '6.2'],
    sources: [MIT, ALGS4_PQ, OPENDSA, WIKI],
  },
  'cola-prioridad': {
    builds: ['3.3', '6.3', '5.6'],
    sources: [
      MIT,
      { title: 'priority queue', by: 'NIST DADS', url: 'https://xlinux.nist.gov/dads/HTML/priorityque.html' },
      OPENDSA,
    ],
  },
  heapsort: {
    builds: ['6.4', '6.3'],
    sources: [
      ods('Comparison-Based Sorting: Heap-sort', '§ 11.1.3', '11_1_Comparison_Based_Sorti.html'),
      {
        title: 'Sorting Applications',
        by: 'Sedgewick & Wayne, Algorithms 4e',
        at: '§ 2.5',
        url: 'https://algs4.cs.princeton.edu/25applications/',
      },
      {
        title: 'The Analysis of Heapsort',
        by: 'R. Schaffer, R. Sedgewick (J. Algorithms 15, 1993)',
        at: 'pp. 76–100',
        url: 'https://sedgewick.io/wp-content/themes/sedgewick/papers/1993Heapsort.pdf',
      },
      ALGS4_PQ,
    ],
  },
};
