import type { LessonRefs, LessonSource } from './types';

const ODS_SLL: LessonSource = {
  title: 'Open Data Structures: SLList, a singly-linked list',
  by: 'Pat Morin',
  at: '§ 3.1',
  url: 'https://opendatastructures.org/ods-java/3_1_SLList_Singly_Linked_Li.html',
};

const ODS_DLL: LessonSource = {
  title: 'Open Data Structures: DLList, a doubly-linked list',
  by: 'Pat Morin',
  at: '§ 3.2',
  url: 'https://opendatastructures.org/ods-java/3_2_DLList_Doubly_Linked_Li.html',
};

const MIT_LEC2: LessonSource = {
  title: 'Introduction to Algorithms, Lecture 2: Data Structures',
  by: 'MIT 6.006',
  at: 'pp. 2–4',
  url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/79a07dc1cb47d76dae2ffedc701e3d2b_MIT6_006S20_lec2.pdf',
};

const WILLIAMS_CS136: LessonSource = {
  title: 'CS 136, Lecture 9: linked and circularly linked lists',
  by: 'Williams College',
  url: 'https://cs.williams.edu/~andrea/cs136/Lectures/Lec9.html',
};

export const lists: Record<string, LessonRefs> = {
  'lista-simple': {
    builds: ['1.3', '1.5'],
    sources: [
      ODS_SLL,
      {
        title: 'Algorithms, 4th Edition: Bags, Queues, and Stacks',
        by: 'Sedgewick, Wayne',
        at: '§ 1.3',
        url: 'https://algs4.cs.princeton.edu/13stacks/',
      },
      {
        title: 'Dictionary of Algorithms and Data Structures: linked list',
        by: 'NIST DADS',
        url: 'https://xlinux.nist.gov/dads/HTML/linkedList.html',
      },
    ],
  },
  insertar: {
    builds: ['1.3', '2.1'],
    sources: [ODS_SLL, ODS_DLL, MIT_LEC2],
  },
  'buscar-eliminar': {
    builds: ['1.2', '2.1', '2.2'],
    sources: [ODS_SLL, WILLIAMS_CS136],
  },
  invertir: {
    builds: ['2.2', '2.3'],
    sources: [
      {
        title: 'Open Data Structures: Discussion and Exercises',
        by: 'Pat Morin',
        at: '§ 3.4, Exercise 3.4',
        url: 'https://opendatastructures.org/ods-java/3_4_Discussion_Exercises.html',
      },
      {
        title: 'CS106B Section Handout 7: linked lists',
        by: 'Stanford University',
        at: 'Problem 5',
        url: 'https://web.stanford.edu/class/archive/cs/cs106b/cs106b.1204/handouts/250%20Section%20Handout%207.pdf',
      },
    ],
  },
  'lista-doble': {
    builds: ['1.5', '2.3'],
    sources: [
      ODS_DLL,
      {
        title: 'Dictionary of Algorithms and Data Structures: doubly linked list',
        by: 'NIST DADS',
        url: 'https://xlinux.nist.gov/dads/HTML/doublyLinkedList.html',
      },
      {
        title: 'CS3 Data Structures and Algorithms: Doubly Linked Lists',
        by: 'OpenDSA',
        at: '§ 5.6',
        url: 'https://opendsa-server.cs.vt.edu/ODSA/Books/CS3/html/ListDouble.html',
      },
    ],
  },
  circulares: {
    builds: ['2.1', '2.2', '2.5'],
    sources: [
      {
        title: 'Dictionary of Algorithms and Data Structures: circular list',
        by: 'NIST DADS',
        url: 'https://xlinux.nist.gov/dads/HTML/circularlist.html',
      },
      WILLIAMS_CS136,
      {
        title: 'CS140 Lecture notes: Doubly Linked Lists and Circular Lists',
        by: 'University of Tennessee',
        url: 'https://web.eecs.utk.edu/~bvanderz/teaching/cs140Fa09/notes/Dllists/',
      },
    ],
  },
  'lista-vs-arreglo': {
    builds: ['1.3', '1.4', '2.5'],
    sources: [
      MIT_LEC2,
      {
        title: 'CS3 Data Structures and Algorithms: Comparison of List Implementations',
        by: 'OpenDSA',
        at: '§ 5.5',
        url: 'https://opendsa-server.cs.vt.edu/ODSA/Books/CS3/html/ListAnalysis.html',
      },
      {
        title: 'CS 3110, Lecture 25: Memory and locality',
        by: 'Cornell University',
        url: 'https://www.cs.cornell.edu/courses/cs3110/2012sp/lectures/lec25-locality/lec25.html',
      },
      ODS_DLL,
    ],
  },
};
