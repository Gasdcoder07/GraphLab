import type { LessonRefs } from './types';

export const stacks: Record<string, LessonRefs> = {
  pila: {
    builds: ['1.1', '2.2', '2.3'],
    sources: [
      {
        title: 'Open Data Structures: Interfaces',
        by: 'Pat Morin',
        at: '§ 1.2',
        url: 'https://opendatastructures.org/ods-java/1_2_Interfaces.html',
      },
      {
        title: 'Open Data Structures: SLList, a singly-linked list',
        by: 'Pat Morin',
        at: '§ 3.1',
        url: 'https://opendatastructures.org/ods-java/3_1_SLList_Singly_Linked_Li.html',
      },
      {
        title: 'CS3 Data Structures & Algorithms: Linked Stacks',
        by: 'OpenDSA',
        at: '§ 5.9',
        url: 'https://opendsa-server.cs.vt.edu/ODSA/Books/CS3/html/StackLinked.html',
      },
    ],
  },
  'pila-arreglo': {
    builds: ['1.4', '3.1'],
    sources: [
      {
        title: 'Open Data Structures: ArrayStack, fast stack operations using an array',
        by: 'Pat Morin',
        at: '§ 2.1',
        url: 'https://opendatastructures.org/ods-java/2_1_ArrayStack_Fast_Stack_O.html',
      },
      {
        title: 'CS3 Data Structures & Algorithms: Stacks',
        by: 'OpenDSA',
        at: '§ 5.8',
        url: 'https://opendsa-server.cs.vt.edu/ODSA/Books/CS3/html/StackArray.html',
      },
      {
        title: 'Algorithms, 4th Edition: ResizingArrayStack.java',
        by: 'Sedgewick, Wayne',
        url: 'https://algs4.cs.princeton.edu/13stacks/ResizingArrayStack.java.html',
      },
    ],
  },
  cola: {
    builds: ['2.2', '2.3', '3.1'],
    sources: [
      {
        title: 'Algorithms, 4th Edition: LinkedQueue.java',
        by: 'Sedgewick, Wayne',
        url: 'https://algs4.cs.princeton.edu/13stacks/LinkedQueue.java.html',
      },
      {
        title: 'Open Data Structures: SLList, a singly-linked list',
        by: 'Pat Morin',
        at: '§ 3.1',
        url: 'https://opendatastructures.org/ods-java/3_1_SLList_Singly_Linked_Li.html',
      },
      {
        title: 'CS3 Data Structures & Algorithms: Queues',
        by: 'OpenDSA',
        at: '§ 5.12',
        url: 'https://opendsa-server.cs.vt.edu/ODSA/Books/CS3/html/Queue.html',
      },
    ],
  },
  'cola-circular': {
    builds: ['1.3', '3.3'],
    sources: [
      {
        title: 'Open Data Structures: ArrayQueue, an array-based queue',
        by: 'Pat Morin',
        at: '§ 2.3',
        url: 'https://opendatastructures.org/ods-java/2_3_ArrayQueue_Array_Based_.html',
      },
      {
        title: 'CS3 Data Structures & Algorithms: The Circular Queue',
        by: 'OpenDSA',
        at: '§ 5.12.1.2',
        url: 'https://opendsa-server.cs.vt.edu/ODSA/Books/CS3/html/Queue.html',
      },
    ],
  },
  deque: {
    builds: ['2.5', '3.1', '3.3'],
    sources: [
      {
        title: 'Open Data Structures: DLList, a doubly-linked list',
        by: 'Pat Morin',
        at: '§ 3.2',
        url: 'https://opendatastructures.org/ods-java/3_2_DLList_Doubly_Linked_Li.html',
      },
      {
        title: 'Java SE 21 API: ArrayDeque',
        by: 'Oracle',
        url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html',
      },
      {
        title: 'Python documentation: collections.deque',
        by: 'Python Software Foundation',
        url: 'https://docs.python.org/3/library/collections.html#collections.deque',
      },
      {
        title: 'Scheduling Multithreaded Computations by Work Stealing',
        by: 'Blumofe, Leiserson',
        at: '§ 4',
        url: 'https://www.csd.uwo.ca/~mmorenom/CS433-CS9624/Resources/Scheduling_multithreaded_computations_by_work_stealing.pdf',
      },
    ],
  },
  aplicaciones: {
    builds: ['3.1', '3.3'],
    sources: [
      {
        title: 'Algorithms, 4th Edition: Parentheses.java',
        by: 'Sedgewick, Wayne',
        url: 'https://algs4.cs.princeton.edu/13stacks/Parentheses.java.html',
      },
      {
        title: 'CMPSCI 187, Lecture 14: Evaluating Postfix Expressions',
        by: 'UMass Amherst',
        url: 'https://people.cs.umass.edu/~barring/cs187f12/lecture/14.pdf',
      },
      {
        title: 'Algorithms, Chapter 5: Basic Graph Algorithms',
        by: 'Jeff Erickson',
        at: '§ 5.5–5.6',
        url: 'https://jeffe.cs.illinois.edu/teaching/algorithms/book/05-graphs.pdf',
      },
    ],
  },
};
