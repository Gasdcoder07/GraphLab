import type { LessonRefs, LessonSource } from './types';

const ods = (title: string, at: string, page: string): LessonSource => ({
  title,
  by: 'Pat Morin, Open Data Structures',
  at,
  url: `https://opendatastructures.org/ods-java/${page}.html`,
});

const dads = (title: string, page: string): LessonSource => ({
  title,
  by: 'NIST DADS',
  url: `https://xlinux.nist.gov/dads/HTML/${page}.html`,
});

const openDsa = (title: string, at: string, page: string): LessonSource => ({
  title,
  by: 'OpenDSA, Virginia Tech',
  at,
  url: `https://opendsa-server.cs.vt.edu/ODSA/Books/CS3/html/${page}.html`,
});

const mit = (title: string, n: number, file: string): LessonSource => ({
  title,
  by: 'MIT 6.006',
  at: `Lecture ${n}`,
  url: `https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/${file}_MIT6_006S20_lec${n}.pdf`,
});

const bst = openDsa('Binary Search Trees', '§ 7.11', 'BST');

export const trees: Record<string, LessonRefs> = {
  terminologia: {
    builds: ['2.1', '1.2'],
    sources: [
      openDsa('Binary Trees', '§ 7.2', 'BinaryTree'),
      dads('height', 'height'),
      dads('perfect binary tree', 'perfectBinaryTree'),
    ],
  },
  recorridos: {
    builds: ['5.1', '3.1', '3.3'],
    sources: [
      openDsa('Binary Tree Traversals', '§ 7.5', 'BinaryTreeTraversal'),
      ods('BinaryTree: A Basic Binary Tree', '§ 6.1', '6_1_BinaryTree_Basic_Binary'),
    ],
  },
  bst: {
    builds: ['5.1', '5.2', '2.3'],
    sources: [
      bst,
      ods('BinarySearchTree: An Unbalanced Binary Search Tree', '§ 6.2', '6_2_BinarySearchTree_Unbala'),
      { title: 'Binary Search Trees', by: 'Sedgewick & Wayne, Algorithms 4e', at: '§ 3.2', url: 'https://algs4.cs.princeton.edu/32bst/' },
    ],
  },
  'eliminar-bst': {
    builds: ['5.3', '2.3'],
    sources: [
      bst,
      ods('BinarySearchTree: An Unbalanced Binary Search Tree', '§ 6.2', '6_2_BinarySearchTree_Unbala'),
      mit('Binary Trees, Part 1', 6, '376714cc85c6c784d90eec9c575ec027'),
    ],
  },
  degeneracion: {
    builds: ['5.3', '2.1', '1.2'],
    sources: [
      bst,
      {
        title: 'Branching Processes in the Analysis of the Heights of Trees',
        by: 'Luc Devroye, Acta Informatica 24 (1987)',
        url: 'https://luc.devroye.org/devroye_1987_branch_process_analysis_height_trees.pdf',
      },
      ods('Random Binary Search Trees', '§ 7.1', '7_1_Random_Binary_Search_Tr'),
    ],
  },
  avl: {
    builds: ['5.5', '5.3', '5.4'],
    sources: [
      mit('Binary Trees, Part 2: AVL', 7, 'a2c80596cf4a2b5fbc854afdd2f23dcb'),
      {
        title: 'AVL Trees',
        by: 'Dave Mount, UMD CMSC 420',
        at: 'Lecture 5',
        url: 'https://www.cs.umd.edu/class/fall2019/cmsc420-0201/Lects/lect05-avl.pdf',
      },
      dads('AVL tree', 'avltree'),
    ],
  },
  'rojo-negro': {
    builds: ['5.6', '5.3'],
    sources: [
      {
        title: 'Red-Black Trees',
        by: 'Stanford CS 161',
        at: 'Lecture 8',
        url: 'https://web.stanford.edu/class/archive/cs/cs161/cs161.1168/lecture8.pdf',
      },
      dads('red-black tree', 'redblack'),
      {
        title: 'Deletion Algorithm for Red-Black Trees',
        by: 'Gustavus Adolphus College, MCS-375',
        at: 'Handout DS7',
        url: 'https://homepages.gac.edu/~sskulrat/Courses/2014F-375/lectures/ds7.pdf',
      },
      {
        title: 'Class TreeMap',
        by: 'Oracle, Java SE 21',
        url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html',
      },
    ],
  },
  'b-tree': {
    builds: ['5.3', '5.6'],
    sources: [
      ods('B-Trees', '§ 14.2', '14_2_B_Trees'),
      {
        title: 'B-tree height (Theorem 19.1)',
        by: 'Washington State University, Advanced Algorithms',
        url: 'https://eecs.wsu.edu/~cook/aa/lectures/l11/node5.html',
      },
      openDsa('B-Trees', '§ 12.6', 'BTree'),
    ],
  },
  trie: {
    builds: ['5.1', '4.1'],
    sources: [
      {
        title: 'Tries',
        by: 'Sedgewick & Wayne, Princeton COS 226',
        at: '§ 5.2',
        url: 'https://www.cs.princeton.edu/courses/archive/spring23/cos226/lectures/52Tries.pdf',
      },
      dads('trie', 'trie'),
    ],
  },
};
