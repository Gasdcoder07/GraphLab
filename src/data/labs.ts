export type LabStatus = 'active' | 'design';

export type LabId = 'graphs' | 'linked-lists' | 'trees' | 'hash-maps';

export interface LabModule {
  id: LabId;
  index: string;
  name: string;
  domain: string;
  status: LabStatus;
  summary: string;
  detail: string;
  features: string[];
  href?: string;
}

export const LABS: LabModule[] = [
  {
    id: 'graphs',
    index: '01',
    name: 'Grafos',
    domain: 'MATEMÁTICAS DISCRETAS',
    status: 'active',
    summary: 'Vértices, aristas, grados y matrices.',
    detail:
      'Construye grafos y analiza grado, conectividad, bipartición, condición de Euler, matrices A y M y complemento Ḡ.',
    features: [
      'Presets y edición directa',
      'Matriz de adyacencia e incidencia',
      'Vista del complemento Ḡ',
    ],
    href: '#/grafos',
  },
  {
    id: 'linked-lists',
    index: '02',
    name: 'Listas enlazadas',
    domain: 'ESTRUCTURAS DE DATOS',
    status: 'active',
    summary: 'Nodos, punteros, inserción y recorrido.',
    detail:
      'Listas simples, dobles y circulares con inserción, búsqueda, eliminación e inversión paso a paso, mostrando cada puntero reasignado.',
    features: [
      'Simple, doble y circulares',
      'Inserción y eliminación por posición',
      'Inversión con prev, curr y next',
    ],
    href: '#/listas',
  },
  {
    id: 'trees',
    index: '03',
    name: 'Árboles',
    domain: 'ESTRUCTURAS DE DATOS',
    status: 'active',
    summary: 'BST, AVL, heap, rojo-negro, B-tree y trie.',
    detail:
      'Inserción, búsqueda y eliminación paso a paso sobre BST, AVL, heap binario, rojo-negro, B-tree y trie, con invariantes en vivo.',
    features: [
      'BST, AVL, rojo-negro y B-tree',
      'Heap binario y trie de palabras',
      'Traza paso a paso con rotaciones',
    ],
    href: '#/arboles',
  },
  {
    id: 'hash-maps',
    index: '04',
    name: 'Hash maps',
    domain: 'ESTRUCTURAS DE DATOS',
    status: 'design',
    summary: 'Buckets, colisiones y factor de carga.',
    detail:
      'Tablas hash con cubetas, estrategias de colisión y análisis del factor de carga.',
    features: [
      'Cubetas y función hash',
      'Resolución de colisiones',
      'Factor de carga',
    ],
  },
];

export const STATUS_LABEL: Record<LabStatus, string> = {
  active: 'ACTIVO',
  design: 'EN DISEÑO',
};

export function getLab(id: LabId): LabModule {
  return LABS.find((lab) => lab.id === id) ?? LABS[0];
}
