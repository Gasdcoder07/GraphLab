/**
 * Currículo (TEMARIO.md): nombre, resumen y objetivos de cada tema, y título y
 * resumen de cada lección. La estructura vive en `data/curriculum.ts`; las
 * claves de `lessons` deben coincidir con sus ids (lo comprueba
 * `test/curriculum.test.ts`). La teoría de cada lección vive en `lessons.ts`.
 */
import type { TopicId } from '../../data/curriculum';

interface TopicCopy {
  name: string;
  summary: string;
  goals: string[];
}

export const curriculum = {
  topics: {
    fundamentals: {
      name: 'Fundamentos',
      summary: 'Coste asintótico, arreglos y memoria.',
      goals: [
        'Leer y comparar costes asintóticos',
        'Entender cómo ocupan memoria un arreglo y un puntero',
        'Distinguir un TAD de su implementación',
      ],
    },
    'linked-lists': {
      name: 'Listas enlazadas',
      summary: 'Nodos, punteros, inserción y recorrido.',
      goals: [
        'Manipular punteros paso a paso',
        'Comparar variantes por coste de inserción, borrado y recorrido',
      ],
    },
    'stacks-queues': {
      name: 'Pilas y colas',
      summary: 'LIFO y FIFO sobre listas y arreglos.',
      goals: [
        'Entender LIFO y FIFO como TAD',
        'Implementarlos sobre lista y sobre arreglo',
        'Reconocer sus usos habituales',
      ],
    },
    'hash-maps': {
      name: 'Tablas hash',
      summary: 'Funciones hash, colisiones y factor de carga.',
      goals: [
        'Calcular h(k) y ubicar una clave',
        'Resolver colisiones por encadenamiento y por sondeo',
        'Relacionar el factor de carga α con el coste esperado',
      ],
    },
    trees: {
      name: 'Árboles',
      summary: 'Recorridos, árboles de búsqueda y equilibrio.',
      goals: [
        'Recorrer un árbol en sus cuatro órdenes',
        'Mantener el invariante de orden de un BST',
        'Entender por qué y cómo se equilibra un árbol',
      ],
    },
    heaps: {
      name: 'Heaps y colas de prioridad',
      summary: 'Árbol completo en arreglo, sift-up, sift-down y heapsort.',
      goals: [
        'Representar un árbol completo en un arreglo',
        'Usar un heap como cola de prioridad',
        'Ordenar con heapsort',
      ],
    },
    graphs: {
      name: 'Grafos',
      summary: 'Representaciones, grados y recorridos.',
      goals: [
        'Representar un grafo con matrices y listas',
        'Analizar grados, conexidad y estructura',
        'Recorrer un grafo en anchura y en profundidad',
      ],
    },
  } satisfies Record<TopicId, TopicCopy>,
  lessons: {
    fundamentals: {
      'que-es': { title: 'Qué es una estructura de datos', summary: 'TAD frente a implementación; operaciones y contratos.' },
      'coste-asintotico': { title: 'Coste asintótico', summary: 'O, Ω y Θ; mejor, peor y caso promedio; coste amortizado.' },
      'arreglos-estaticos': { title: 'Arreglos estáticos', summary: 'Memoria contigua, acceso O(1) por índice, inserción O(n).' },
      'arreglos-dinamicos': { title: 'Arreglos dinámicos', summary: 'Crecimiento geométrico ×2 y coste amortizado de push.' },
      'memoria-punteros': { title: 'Memoria y punteros', summary: 'Direcciones, referencias y NULL.' },
    },
    'linked-lists': {
      'lista-simple': { title: 'Lista simple', summary: 'Nodo, head, recorrido y NULL final.' },
      insertar: { title: 'Insertar', summary: 'Al inicio, al final con o sin tail y en posición.' },
      'buscar-eliminar': { title: 'Buscar y eliminar', summary: 'Búsqueda lineal; borrado por valor y por posición.' },
      invertir: { title: 'Invertir', summary: 'Tres punteros: prev, curr y next.' },
      'lista-doble': { title: 'Lista doble', summary: 'Enlaces prev y borrado O(1) con referencia al nodo.' },
      circulares: { title: 'Listas circulares', summary: 'Condición de cierre en lugar de NULL.' },
      'lista-vs-arreglo': { title: 'Lista frente a arreglo', summary: 'Costes comparados y localidad de memoria.' },
    },
    'stacks-queues': {
      pila: { title: 'Pila', summary: 'push, pop y peek sobre una lista simple.' },
      'pila-arreglo': { title: 'Pila sobre arreglo', summary: 'Tope como índice; desbordamiento y crecimiento.' },
      cola: { title: 'Cola', summary: 'enqueue y dequeue con head y tail.' },
      'cola-circular': { title: 'Cola circular', summary: 'front y rear módulo m; cola llena frente a vacía.' },
      deque: { title: 'Deque', summary: 'Operaciones en ambos extremos sobre una lista doble.' },
      aplicaciones: { title: 'Aplicaciones', summary: 'Paréntesis balanceados, notación postfija y BFS.' },
    },
    'hash-maps': {
      'funcion-hash': { title: 'Función hash', summary: 'k mod m, por qué m primo y colisiones.' },
      encadenamiento: { title: 'Encadenamiento', summary: 'Una lista por casilla; coste 1 + α.' },
      'sondeo-lineal': { title: 'Sondeo lineal', summary: 'h(k) + i y agrupamiento primario.' },
      'sondeo-cuadratico': { title: 'Sondeo cuadrático', summary: 'h(k) + i² y agrupamiento secundario.' },
      'doble-hash': { title: 'Doble hash', summary: 'h₁(k) + i · h₂(k).' },
      'borrado-lapidas': { title: 'Borrado y lápidas', summary: 'Por qué no se vacía la casilla en direccionamiento abierto.' },
      'factor-carga': { title: 'Factor de carga y redimensionado', summary: 'α, sondeos esperados y paso a nextPrime(2m).' },
    },
    trees: {
      terminologia: { title: 'Terminología', summary: 'Raíz, hoja, altura, profundidad y árbol binario.' },
      recorridos: { title: 'Recorridos', summary: 'Inorden, preorden, postorden y por niveles.' },
      bst: { title: 'Árbol binario de búsqueda', summary: 'Invariante de orden; buscar e insertar en O(h).' },
      'eliminar-bst': { title: 'Eliminar en un BST', summary: 'Hoja, un hijo y dos hijos con sucesor.' },
      degeneracion: { title: 'Degeneración', summary: 'Claves ordenadas producen h = n − 1.' },
      avl: { title: 'AVL', summary: 'Factor de equilibrio; rotaciones simples y dobles.' },
      'rojo-negro': { title: 'Rojo-negro', summary: 'Cinco propiedades; recoloreo y rotaciones.' },
      'b-tree': { title: 'B-tree', summary: 'Orden t, división de nodos y uso en disco.' },
      trie: { title: 'Trie', summary: 'Prefijos compartidos; coste O(|w|).' },
    },
    heaps: {
      'arbol-completo': { title: 'Árbol completo en arreglo', summary: 'Hijos en 2i + 1 y 2i + 2; padre en ⌊(i − 1)/2⌋.' },
      insertar: { title: 'Insertar', summary: 'Inserción al final y subida (sift-up).' },
      'extraer-raiz': { title: 'Extraer la raíz', summary: 'Último elemento a la raíz y bajada (sift-down).' },
      heapify: { title: 'Construir un heap', summary: 'heapify de abajo hacia arriba en O(n).' },
      'cola-prioridad': { title: 'Cola de prioridad', summary: 'TAD sobre heap frente a lista ordenada.' },
      heapsort: { title: 'Heapsort', summary: 'Extracciones sucesivas; O(n log n) in situ.' },
    },
    graphs: {
      definiciones: { title: 'Definiciones', summary: 'G = (V, E): simple, multigrafo y dirigido.' },
      representaciones: { title: 'Representaciones', summary: 'Matriz de adyacencia A, incidencia M y lista de adyacencia.' },
      grados: { title: 'Grados', summary: 'deg(v), lema del apretón de manos, grados de entrada y salida.' },
      bfs: { title: 'Recorrido en anchura', summary: 'Cola, niveles y árbol de recorrido.' },
      dfs: { title: 'Recorrido en profundidad', summary: 'Pila o recursión y tiempos de descubrimiento.' },
      conexidad: { title: 'Conexidad', summary: 'Componentes conexas.' },
      'grafos-especiales': { title: 'Grafos especiales', summary: 'Kₙ, bipartitos Kₘ,ₙ y complemento Ḡ.' },
      euler: { title: 'Caminos de Euler', summary: 'Circuito y camino; criterio por vértices de grado impar.' },
    },
  } satisfies Record<TopicId, Record<string, { title: string; summary: string }>>,
};
