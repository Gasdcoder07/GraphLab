import type { Messages } from '../es';

export const home: Messages['home'] = {
  nav: {
    brand: 'DS/LAB — home',
    sections: 'Home sections',
    links: { laboratorios: 'Labs', metodo: 'Method' },
    cta: 'Enter the lab',
  },
  main: 'Labs and method',
  leetcode: {
    label: 'LeetCode companion',
    title: 'See the structure before you write the code.',
    body: 'Linked lists, trees and graphs move and transform in 3D so you understand what every pointer, edge and traversal does.',
  },
  why: {
    label: 'Why it matters',
    body: 'Almost every interview problem is a data structure in disguise. Once you recognize it, the solution becomes a pattern.',
    link: 'Explore structures',
  },
  sections: {
    labs: {
      kicker: '01 / Labs',
      title: 'Lab selector',
      lede: 'Each lab isolates one structure. Graphs, Linked lists and Trees are already running; the rest are being designed on the same base.',
    },
    method: {
      kicker: '02 / Method',
      title: 'Three-step method',
      lede: 'The same cycle in every lab: build the structure, measure it and check the result.',
    },
    roadmap: {
      kicker: '03 / Roadmap',
      title: 'Mathematical structures',
      lede: 'Discrete math modules planned after the data structure labs.',
    },
  },
  selector: {
    group: 'Project labs',
    modules: (n) => `${n} modules`,
    kicker: 'SHEET',
    features: 'INCLUDES',
    designNote: 'Module in design. Its lab is not implemented yet.',
    open: 'Open lab',
  },
  method: {
    steps: (n) => `${n} steps`,
    step: (i) => `Step ${i}`,
    items: [
      { title: 'Build', description: 'Define the structure with presets, parameters and direct editing.' },
      { title: 'Measure', description: 'Get properties, degrees, connectivity and derived metrics.' },
      { title: 'Verify', description: 'Check the results against matrices, formulas and visual states.' },
    ],
  },
  roadmap: {
    items: [
      { name: 'Sets', description: 'Union, intersection, difference and complement.' },
      { name: 'Relations', description: 'Reflexivity, symmetry and transitivity.' },
      { name: 'Matrices', description: 'Operations on adjacency and incidence matrices.' },
      { name: 'Combinatorics', description: 'Counting subgraphs, walks and configurations.' },
    ],
    note: 'The A and M matrices already run in the graph lab; their formal study continues in the roadmap.',
  },
  specimen: {
    label: { graph: 'Graph', list: 'Linked list', tree: 'Binary tree' },
    short: { graph: 'GRAPH', list: 'LIST', tree: 'TREE' },
    description: {
      graph: 'Graph with six vertices and seven edges, in perspective.',
      list: 'Linked list with six nodes and five links, in perspective.',
      tree: 'Binary tree with six nodes, in perspective.',
    },
  },
  footer: {
    brand: 'DSLAB · STRUCTURES LAB',
    summary: (total, active, design) => `${total} MODULES · ${active} ACTIVE · ${design} IN DESIGN`,
    newTab: (label) => `${label} (opens in a new tab)`,
  },
};
