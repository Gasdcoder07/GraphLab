/** Textos compartidos: preferencias, títulos de documento, navegación y módulos. */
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
  },
  wordmarks: {
    graph: ['GRAFO', 'LAB'] as [string, string],
    tree: ['ÁRBOL', 'LAB'] as [string, string],
    list: ['LISTA', 'LAB'] as [string, string],
    hash: ['HASH', 'LAB'] as [string, string],
  },
  labHeader: {
    back: 'Volver a DS/LAB',
  },
  nav: {
    kicker: 'Navegación',
    title: 'Laboratorios',
    open: 'Abrir menú de laboratorios',
    close: 'Cerrar menú',
    trigger: 'Laboratorios',
    home: 'Inicio',
    disabled: 'Laboratorio en diseño: aún no disponible. Explora Grafos, Listas enlazadas o Árboles.',
  },
  status: {
    active: 'ACTIVO',
    design: 'EN DISEÑO',
  },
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
      summary: 'BST, AVL, heap, rojo-negro, B-tree y trie.',
      detail:
        'Inserción, búsqueda y eliminación paso a paso sobre BST, AVL, heap binario, rojo-negro, B-tree y trie, con invariantes en vivo.',
      features: ['BST, AVL, rojo-negro y B-tree', 'Heap binario y trie de palabras', 'Traza paso a paso con rotaciones'],
    },
    'hash-maps': {
      name: 'Hash maps',
      domain: 'ESTRUCTURAS DE DATOS',
      summary: 'Buckets, colisiones y factor de carga.',
      detail:
        'Encadenamiento, sondeo lineal, cuadrático y doble hash paso a paso: cada cálculo de h(k), cada sondeo, lápidas y rehash.',
      features: ['Encadenamiento y direccionamiento abierto', 'Sondeo con arcos y lápidas', 'Factor de carga y rehash'],
    },
  },
};
