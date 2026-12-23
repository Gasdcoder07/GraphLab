import type { LessonRefs, LessonSource } from './types';

const mit = 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011';

const mitHashing: LessonSource = {
  title: 'Lecture 8: Hashing I',
  by: 'MIT 6.006',
  at: 'pp. 3–6',
  url: `${mit}/d3e4d64266d481c74c9e7c15e09999fe_MIT6_006F11_lec08.pdf`,
};
const mitResize: LessonSource = {
  title: 'Lecture 9: Hashing II',
  by: 'MIT 6.006',
  at: 'pp. 1–4',
  url: `${mit}/160b3b5f9da2e03815ca1e6ee0dba62a_MIT6_006F11_lec09.pdf`,
};
const mitOpen: LessonSource = {
  title: 'Lecture 10: Hashing III: Open Addressing',
  by: 'MIT 6.006',
  at: 'pp. 1–5',
  url: `${mit}/a7f609148928e4a10653d3f3be03a2b5_MIT6_006F11_lec10.pdf`,
};
const sedgewick: LessonSource = {
  title: 'Algorithms, 4th Edition: Hash Tables',
  by: 'Sedgewick, Wayne',
  at: '§ 3.4',
  url: 'https://algs4.cs.princeton.edu/34hash/',
};
const erickson: LessonSource = {
  title: 'Lecture 5: Hash Tables',
  by: 'Jeff Erickson',
  at: '§ 5.4, § 5.8–5.9',
  url: 'https://jeffe.cs.illinois.edu/teaching/algorithms/notes/05-hashing.pdf',
};
const openDsa = (title: string, at: string, page: string): LessonSource => ({
  title,
  by: 'OpenDSA',
  at,
  url: `https://opendsa-server.cs.vt.edu/ODSA/Books/CS3/html/${page}.html`,
});

export const hash: Record<string, LessonRefs> = {
  'funcion-hash': { builds: ['1.3'], sources: [mitHashing, sedgewick] },
  encadenamiento: {
    builds: ['2.2', '2.3', '4.1'],
    sources: [mitHashing, { ...erickson, at: '§ 5.4' }, openDsa('Open Hashing', '§ 10.4', 'OpenHash')],
  },
  'sondeo-lineal': {
    builds: ['3.4', '4.1'],
    sources: [
      mitOpen,
      sedgewick,
      openDsa('Collision Resolution', '§ 10.6', 'HashCSimple'),
      openDsa('Analysis of Closed Hashing', '§ 10.8', 'HashAnal'),
    ],
  },
  'sondeo-cuadratico': {
    builds: ['4.3'],
    sources: [
      openDsa('Improved Collision Resolution', '§ 10.7', 'HashCImproved'),
      {
        title: 'Secondary clustering',
        by: 'NIST DADS',
        url: 'https://xlinux.nist.gov/dads/HTML/secondaryClustering.html',
      },
    ],
  },
  'doble-hash': {
    builds: ['4.3', '4.4'],
    sources: [
      mitOpen,
      openDsa('Improved Collision Resolution', '§ 10.7', 'HashCImproved'),
      openDsa('Analysis of Closed Hashing', '§ 10.8', 'HashAnal'),
    ],
  },
  'borrado-lapidas': {
    builds: ['2.3', '4.3'],
    sources: [
      openDsa('Deletion', '§ 10.9', 'HashDel'),
      mitOpen,
      {
        title: 'LinearHashTable: Linear Probing',
        by: 'Pat Morin, Open Data Structures',
        at: '§ 5.2',
        url: 'https://opendatastructures.org/ods-python/5_2_LinearHashTable_Linear_.html',
      },
    ],
  },
  'factor-carga': {
    builds: ['1.4', '4.2', '4.6'],
    sources: [mitResize, mitOpen, openDsa('Analysis of Closed Hashing', '§ 10.8', 'HashAnal')],
  },
};
