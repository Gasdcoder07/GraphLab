import type { LessonRefs, LessonSource } from './types';

const MIT = 'MIT 6.006 (Demaine, Ku, Solomon)';
const OPENDSA = 'OpenDSA';
const ODS = 'Pat Morin';

const mitLec2: LessonSource = {
  title: 'Lecture 2: Data Structures',
  by: MIT,
  at: 'pp. 1–4',
  url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/79a07dc1cb47d76dae2ffedc701e3d2b_MIT6_006S20_lec2.pdf',
};

export const fundamentals: Record<string, LessonRefs> = {
  'que-es': {
    builds: [],
    sources: [
      mitLec2,
      {
        title: 'Abstract data type',
        by: 'NIST DADS',
        url: 'https://xlinux.nist.gov/dads/HTML/abstractDataType.html',
      },
      {
        title: 'Abstract Data Types',
        by: OPENDSA,
        at: '§ 1.2',
        url: 'https://opendsa-server.cs.vt.edu/ODSA/Books/CS3/html/ADT.html',
      },
      {
        title: 'Open Data Structures: Interfaces',
        by: ODS,
        at: '§ 1.2',
        url: 'https://opendatastructures.org/ods-java/1_2_Interfaces.html',
      },
    ],
  },
  'coste-asintotico': {
    builds: ['1.1'],
    sources: [
      {
        title: 'Common Misunderstandings',
        by: OPENDSA,
        at: '§ 4.10',
        url: 'https://opendsa-server.cs.vt.edu/ODSA/Books/CS3/html/AnalMisunderstanding.html',
      },
      {
        title: 'Analyzing Search in Unsorted Lists',
        by: OPENDSA,
        at: '§ 3.2',
        url: 'https://opendsa-server.cs.vt.edu/ODSA/Books/CS4104/html/UnsortedSearch.html',
      },
      {
        title: 'Big-O notation',
        by: 'NIST DADS',
        url: 'https://xlinux.nist.gov/dads/HTML/bigOnotation.html',
      },
      {
        title: 'Amortized Analysis',
        by: 'Jeff Erickson',
        at: '§ 9.2',
        url: 'https://jeffe.cs.illinois.edu/teaching/algorithms/notes/09-amortize.pdf',
      },
    ],
  },
  'arreglos-estaticos': {
    builds: ['1.2'],
    sources: [
      {
        title: 'Lecture 1: Introduction',
        by: MIT,
        at: 'Word-RAM, StaticArray',
        url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/477c78e0af2df61fa205bcc6cb613ceb_MIT6_006S20_lec1.pdf',
      },
      {
        title: 'Arrays & Pointers',
        by: 'Cornell CS 3410',
        url: 'https://www.cs.cornell.edu/courses/cs3410/2025fa/notes/pointer.html',
      },
      {
        title: 'Array-Based List Implementation',
        by: OPENDSA,
        at: '§ 5.3',
        url: 'https://opendsa-server.cs.vt.edu/ODSA/Books/CS3/html/ListArray.html',
      },
    ],
  },
  'arreglos-dinamicos': {
    builds: ['1.1', '1.2', '1.3'],
    sources: [
      mitLec2,
      {
        title: 'Open Data Structures: ArrayStack',
        by: ODS,
        at: '§ 2.1',
        url: 'https://opendatastructures.org/ods-java/2_1_ArrayStack_Fast_Stack_O.html',
      },
      {
        title: 'Analysis of Algorithms',
        by: 'Sedgewick & Wayne',
        at: '§ 1.4',
        url: 'https://algs4.cs.princeton.edu/14analysis/',
      },
    ],
  },
  'memoria-punteros': {
    builds: ['1.3'],
    sources: [
      {
        title: 'Arrays & Pointers',
        by: 'Cornell CS 3410',
        url: 'https://www.cs.cornell.edu/courses/cs3410/2025fa/notes/pointer.html',
      },
      {
        title: 'The Java Language Specification: Objects',
        by: 'Oracle',
        at: '§ 4.3.1',
        url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3.1',
      },
      {
        title: 'Open Data Structures: Linked Lists',
        by: ODS,
        at: '§ 3',
        url: 'https://opendatastructures.org/ods-java/3_Linked_Lists.html',
      },
      {
        title: 'Caches',
        by: 'Cornell CS 3410',
        url: 'https://www.cs.cornell.edu/courses/cs3410/2025fa/notes/caches.html',
      },
    ],
  },
};
