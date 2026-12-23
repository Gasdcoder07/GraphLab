/** Textos compartidos: preferencias, títulos de documento, navegación y fichas de laboratorio. */
import type { LabTopicId } from '../../data/curriculum';

interface LabCopy {
  name: string;
  domain: string;
  summary: string;
  detail: string;
  features: string[];
}

export const common = {
  prefs: {
    group: 'Preferencias de presentación',
    toLight: 'Cambiar a modo claro',
    toDark: 'Cambiar a modo oscuro',
    langGroup: 'Idioma',
    langName: { es: 'Español', en: 'Inglés' },
  },
  titles: {
    home: 'DSLAB · Laboratorio de estructuras de datos y matemáticas',
    graph: 'GRAFO/LAB · Laboratorio de grafos · DSLAB',
    tree: 'ÁRBOL/LAB · Laboratorio de árboles · DSLAB',
    list: 'LISTA/LAB · Laboratorio de listas enlazadas · DSLAB',
    hash: 'HASH/LAB · Laboratorio de tablas hash · DSLAB',
    heap: 'HEAP/LAB · Laboratorio de heaps · DSLAB',
    stack: 'PILA/LAB · Laboratorio de pilas y colas · DSLAB',
    topic: (name: string) => `${name} · Temario · DSLAB`,
    lesson: (index: string, title: string) => `${index} ${title} · Lección · DSLAB`,
    eval: (name: string) => `Evaluación teórica · ${name} · DSLAB`,
  },
  wordmarks: {
    graph: ['GRAFO', 'LAB'] as [string, string],
    tree: ['ÁRBOL', 'LAB'] as [string, string],
    list: ['LISTA', 'LAB'] as [string, string],
    hash: ['HASH', 'LAB'] as [string, string],
    heap: ['HEAP', 'LAB'] as [string, string],
    stack: ['PILA', 'LAB'] as [string, string],
    topic: 'TEMA',
    lesson: 'LECCIÓN',
  },
  labHeader: {
    back: 'Volver a DS/LAB',
    backTo: (name: string) => `Volver al tema ${name}`,
  },
  /** Vistas del laboratorio en una columna (≤980px, DESIGN.md VI.12). */
  labDock: {
    label: 'Vistas del laboratorio',
    context: 'Estructura',
    theory: 'Teoría',
    lab: 'Laboratorio',
    analysis: 'Análisis',
  },
  nav: {
    kicker: 'Navegación',
    title: 'Temario',
    open: 'Abrir menú de temas',
    close: 'Cerrar menú',
    trigger: 'Temario',
    home: 'Inicio',
    lessons: (n: number) => `${n} lecciones`,
    lab: 'LAB',
    openLab: (name: string) => `Abrir el laboratorio de ${name}`,
    github: 'Repositorio en GitHub',
  },
  status: {
    active: 'ACTIVO',
    design: 'EN DISEÑO',
  },
  /** Ficha del laboratorio de cada tema activo (`LabTopicId`). */
  labs: {
    graphs: {
      name: 'Grafos',
      domain: 'MATEMÁTICAS DISCRETAS',
      summary: 'Vértices, aristas, grados y matrices.',
      detail:
        'Construye grafos y analiza grado, conectividad, bipartición, condición de Euler, matrices A y M y complemento Ḡ.',
      features: ['Presets y edición directa', 'Matriz de adyacencia e incidencia', 'Vista del complemento Ḡ'],
    },
    'linked-lists': {
      name: 'Listas enlazadas',
      domain: 'ESTRUCTURAS DE DATOS',
      summary: 'Nodos, punteros, inserción y recorrido.',
      detail:
        'Listas simples, dobles y circulares con inserción, búsqueda, eliminación e inversión paso a paso, mostrando cada puntero reasignado.',
      features: ['Simple, doble y circulares', 'Inserción y eliminación por posición', 'Inversión con prev, curr y next'],
    },
    trees: {
      name: 'Árboles',
      domain: 'ESTRUCTURAS DE DATOS',
      summary: 'BST, AVL, rojo-negro, B-tree y trie.',
      detail:
        'Inserción, búsqueda y eliminación paso a paso sobre BST, AVL, rojo-negro, B-tree y trie, con invariantes en vivo.',
      features: ['BST, AVL, rojo-negro y B-tree', 'Trie de palabras', 'Traza paso a paso con rotaciones'],
    },
    'hash-maps': {
      name: 'Hash maps',
      domain: 'ESTRUCTURAS DE DATOS',
      summary: 'Buckets, colisiones y factor de carga.',
      detail:
        'Encadenamiento, sondeo lineal, cuadrático y doble hash paso a paso: cada cálculo de h(k), cada sondeo, lápidas y rehash.',
      features: ['Encadenamiento y direccionamiento abierto', 'Sondeo con arcos y lápidas', 'Factor de carga y rehash'],
    },
    heaps: {
      name: 'Heaps',
      domain: 'ESTRUCTURAS DE DATOS',
      summary: 'Árbol completo en arreglo, sift-up, sift-down y heapsort.',
      detail:
        'Min-heap y max-heap con el árbol y el arreglo sincronizados: inserción, extracción de la raíz, construcción en O(n) y heapsort paso a paso.',
      features: ['Árbol y arreglo a la vez', 'Construcción de Floyd en O(n)', 'Heapsort con zona ordenada'],
    },
    'stacks-queues': {
      name: 'Pilas y colas',
      domain: 'ESTRUCTURAS DE DATOS',
      summary: 'LIFO y FIFO sobre listas y arreglos.',
      detail:
        'Pila y cola sobre lista enlazada y sobre arreglo, cola circular con front y rear módulo m, y deque sobre lista doble, con cada puntero o casilla paso a paso.',
      features: ['Pila y cola sobre lista o arreglo', 'Crecimiento ×2 y cola circular', 'Deque con extremos en O(1)'],
    },
  } satisfies Record<LabTopicId, LabCopy>,
};
