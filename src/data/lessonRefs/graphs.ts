import type { LessonRefs } from './types';

export const graphs: Record<string, LessonRefs> = {
  definiciones: {
    builds: ['2.1', '5.1'],
    sources: [
      { title: 'Algorithms, 4th ed.: Undirected Graphs', by: 'Sedgewick & Wayne', at: '§ 4.1', url: 'https://algs4.cs.princeton.edu/41graph/' },
      { title: 'Algorithms: Basic Graph Algorithms', by: 'Jeff Erickson', at: '§ 5.2', url: 'https://jeffe.cs.illinois.edu/teaching/algorithms/book/05-graphs.pdf' },
      { title: 'multigraph', by: 'NIST DADS', url: 'https://xlinux.nist.gov/dads/HTML/multigraph.html' },
    ],
  },
  representaciones: {
    builds: ['1.3', '2.1', '7.1'],
    sources: [
      { title: 'Algorithms: Basic Graph Algorithms', by: 'Jeff Erickson', at: '§ 5.4', url: 'https://jeffe.cs.illinois.edu/teaching/algorithms/book/05-graphs.pdf' },
      { title: 'CS 280, Handout 30: representing graphs', by: 'Cornell University', url: 'https://cs.cornell.edu/courses/cs280/2001sp/handouts/h30.pdf' },
      { title: 'COMS 3251: Connectivity in graphs', by: 'Daniel Hsu, Columbia University', at: '§ 1', url: 'https://www.cs.columbia.edu/~djhsu/coms3251-f22/notes/connectivity.pdf' },
      { title: 'Open Data Structures: AdjacencyMatrix', by: 'Pat Morin', at: '§ 12.1', url: 'https://opendatastructures.org/ods-python/12_1_AdjacencyMatrix_Repres.html' },
    ],
  },
  grados: {
    builds: ['7.2'],
    sources: [
      { title: 'Discrete Mathematics & Mathematical Reasoning: Graphs', by: 'Kousha Etessami, University of Edinburgh', url: 'https://homepages.inf.ed.ac.uk/rmayr/Ch10.pdf' },
      { title: 'Mathematics for Computer Science, 6.042J: Graph Theory', by: 'MIT OpenCourseWare', at: '§ 5.2.1', url: 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/f471f7b7034fabe8bbba5507df7d307f_MIT6_042JF10_chap05.pdf' },
      { title: 'Algorithms, 4th ed.: Directed Graphs', by: 'Sedgewick & Wayne', at: '§ 4.2', url: 'https://algs4.cs.princeton.edu/42digraph/' },
    ],
  },
  bfs: {
    builds: ['3.3', '5.2', '7.2'],
    sources: [
      { title: 'Open Data Structures: Graph Traversal', by: 'Pat Morin', at: '§ 12.3', url: 'https://opendatastructures.org/ods-python/12_3_Graph_Traversal.html' },
      { title: 'Algorithms: Basic Graph Algorithms', by: 'Jeff Erickson', at: '§ 5.5', url: 'https://jeffe.cs.illinois.edu/teaching/algorithms/book/05-graphs.pdf' },
      { title: 'Algorithms, 4th ed.: Undirected Graphs', by: 'Sedgewick & Wayne', at: '§ 4.1', url: 'https://algs4.cs.princeton.edu/41graph/' },
    ],
  },
  dfs: {
    builds: ['3.1', '5.2', '7.4'],
    sources: [
      { title: 'Algorithms: Depth-First Search', by: 'Jeff Erickson', at: '§ 6.1–6.2', url: 'https://jeffe.cs.illinois.edu/teaching/algorithms/book/06-dfs.pdf' },
      { title: 'Open Data Structures: Graph Traversal', by: 'Pat Morin', at: '§ 12.3', url: 'https://opendatastructures.org/ods-python/12_3_Graph_Traversal.html' },
    ],
  },
  conexidad: {
    builds: ['7.4', '7.5'],
    sources: [
      { title: 'Mathematics for Computer Science, 6.042J: Graph Theory', by: 'MIT OpenCourseWare', at: '§ 5.5', url: 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/f471f7b7034fabe8bbba5507df7d307f_MIT6_042JF10_chap05.pdf' },
      { title: 'Discrete Mathematics & Mathematical Reasoning: Graphs', by: 'Kousha Etessami, University of Edinburgh', url: 'https://homepages.inf.ed.ac.uk/rmayr/Ch10.pdf' },
      { title: 'Algorithms, 4th ed.: Directed Graphs', by: 'Sedgewick & Wayne', at: '§ 4.2', url: 'https://algs4.cs.princeton.edu/42digraph/' },
    ],
  },
  'grafos-especiales': {
    builds: ['7.1', '7.4'],
    sources: [
      { title: 'Mathematics for Computer Science, 6.042J: Graph Theory', by: 'MIT OpenCourseWare', at: '§ 5.1.2, § 5.6.2', url: 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/f471f7b7034fabe8bbba5507df7d307f_MIT6_042JF10_chap05.pdf' },
      { title: 'CS 137: Graph Theory, Lecture 1', by: 'University of Toronto', url: 'https://www.cs.toronto.edu/~stacho/cs137/cs137-lec1.pdf' },
      { title: 'complete graph', by: 'NIST DADS', url: 'https://xlinux.nist.gov/dads/HTML/completeGraph.html' },
    ],
  },
  euler: {
    builds: ['7.3', '7.6'],
    sources: [
      { title: 'Mathematics for Computer Science, 6.042J: Graph Theory', by: 'MIT OpenCourseWare', at: '§ 5.6.3', url: 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/f471f7b7034fabe8bbba5507df7d307f_MIT6_042JF10_chap05.pdf' },
      { title: 'Circuits and Cycles: Eulerian Circuits', by: 'Robert Gardner, East Tennessee State University', at: '§ 3.1', url: 'https://faculty.etsu.edu/gardnerr/5347/Notes/Pearls-GT-3-1.pdf' },
      { title: 'CS 342: Eulerian Cycles and Paths', by: 'Rhodes College', url: 'https://www.cs.rhodes.edu/welshc/CS342/S20/Eulerian_Cycles_Paths_Notes.pdf' },
      { title: 'Solutio problematis ad geometriam situs pertinentis (E53)', by: 'Leonhard Euler, Euler Archive', url: 'https://scholarlycommons.pacific.edu/euler-works/53/' },
    ],
  },
};
