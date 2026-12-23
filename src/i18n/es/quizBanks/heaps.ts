/* Textos de la evaluación de Heaps (tema 06); claves = ids de `lib/quiz/banks/heaps.ts`. */
import {
  heapArray,
  QUEUE_EXTRACTIONS,
  type HeapArrayParams,
  type HeapBuildParams,
  type HeapIndexParams,
  type HeapInsertParams,
  type HeapRelation,
  type HeapSizeParams,
} from '../../../lib/quiz/banks/heaps';
import type { HeapVariant } from '../../../lib/heaps/types';

const REL: Record<HeapRelation, string> = {
  parent: 'el padre',
  left: 'el hijo izquierdo',
  right: 'el hijo derecho',
};

const FORMULA: Record<HeapRelation, (i: number) => string> = {
  parent: (i) => `⌊(i − 1) / 2⌋ = ⌊(${i} − 1) / 2⌋`,
  left: (i) => `2i + 1 = 2 · ${i} + 1`,
  right: (i) => `2i + 2 = 2 · ${i} + 2`,
};

const better = (v: HeapVariant) => (v === 'min' ? 'menor' : 'mayor');
const extreme = (v: HeapVariant) => (v === 'min' ? 'mínimo' : 'máximo');

export const heapsQuestions = {
  'p-01': {
    prompt: '¿Qué altura tiene un heap binario con `n` claves?',
    options: ['`⌊log₂ n⌋`', '`n − 1`', '`⌈n / 2⌉`', 'Depende del orden de inserción'],
    explanation:
      'Es un árbol completo: todos los niveles están llenos salvo el último, que se llena de izquierda a derecha. Por eso la altura es siempre `⌊log₂ n⌋`, sea cual sea el orden de las claves.',
  },
  'p-02': {
    prompt: 'En un min-heap, el hijo izquierdo de cada nodo es menor o igual que el derecho.',
    explanation:
      'Falso. La propiedad de heap solo relaciona a cada padre con sus hijos; entre hermanos no hay ningún orden.',
  },
  'pp-index': {
    prompt: (p: HeapIndexParams) =>
      `En un heap guardado en un arreglo con la raíz en \`[0]\`, ¿qué índice tiene ${REL[p.rel]} de la posición ${p.i}?`,
    explanation: (p: HeapIndexParams, answer: string) =>
      `\`${FORMULA[p.rel](p.i)} = ${answer}\`. Las fórmulas \`⌊i/2⌋\`, \`2i\` y \`2i + 1\` corresponden a la raíz en \`[1]\`.`,
  },
  'p-03': {
    prompt: '¿Dónde se coloca la clave nueva de una inserción antes de hacer sift-up?',
    options: [
      'En la primera posición libre del arreglo, `[n]`',
      'En la raíz, `[0]`, desplazando el resto',
      'En la posición que le corresponde por orden',
      'Como hijo de la hoja más prioritaria',
    ],
    explanation:
      'Ocupar `[n]` mantiene la forma completa sin huecos; después solo puede romperse el orden en el camino de esa hoja a la raíz, y sift-up lo repara.',
  },
  'p-04': {
    prompt: 'Un sift-up nunca hace más intercambios que la altura del heap.',
    explanation:
      'Verdadero. Cada intercambio sube la clave un nivel y se detiene como tarde en la raíz: `O(log n)`.',
  },
  'pp-insert': {
    prompt: (p: HeapInsertParams) =>
      `En el ${p.variant}-heap ${heapArray(p.items)}, ¿cómo queda el arreglo tras insertar ${p.key}?`,
    explanation: (p: HeapInsertParams, answer: string) =>
      `${p.key} entra en \`[${p.items.length}]\` y sube con sift-up mientras sea ${better(p.variant)} que su padre: ${answer}.`,
  },
  'p-05': {
    prompt: 'Durante el sift-down de un max-heap, ¿con qué nodo se intercambia el elemento?',
    options: [
      'Con el mayor de sus hijos, si es mayor que él',
      'Con el hijo izquierdo, siempre que sea mayor que él',
      'Con el menor de sus hijos',
      'Con su padre',
    ],
    explanation:
      'Tiene que subir el hijo mayor: con el menor, el otro hijo quedaría por encima de su nuevo padre y se rompería la propiedad de heap.',
  },
  'p-06': {
    prompt: 'Sift-down hace como mucho dos comparaciones por nivel.',
    explanation:
      'Verdadero. En cada nivel compara el elemento con sus dos hijos y baja uno; con altura `⌊log₂ n⌋`, extraer la raíz cuesta `O(log n)`.',
  },
  'pp-extract': {
    prompt: (p: HeapArrayParams) =>
      `Se extrae la raíz del ${p.variant}-heap ${heapArray(p.items)}. ¿Cómo queda el arreglo?`,
    explanation: (p: HeapArrayParams, answer: string) =>
      `El último elemento, ${p.items[p.items.length - 1]}, pasa a \`[0]\` y baja intercambiándose con el hijo ${better(
        p.variant,
      )} mientras ese hijo sea más prioritario: ${answer}.`,
  },
  'p-07': {
    prompt: '¿Cuál es la cota más ajustada para construir un heap de `n` claves con el método de Floyd?',
    options: ['`O(n)`', '`O(n log n)`', '`O(log n)`', '`O(n²)`'],
    explanation:
      'La mitad de los nodos son hojas y no trabajan, un cuarto baja como mucho un nivel, un octavo dos… La suma `Σ h · n/2^(h+1)` está acotada por `n`.',
  },
  'p-08': {
    prompt: 'El método de Floyd hunde los nodos internos de la raíz hacia abajo, de `0` a `⌊n/2⌋ − 1`.',
    explanation:
      'Falso. Se recorren al revés, de `⌊n/2⌋ − 1` hasta `0`: así, cuando se hunde un nodo, sus dos subárboles ya son heaps.',
  },
  'pp-first': {
    prompt: (p: HeapSizeParams) =>
      `El método de Floyd construye un heap de ${p.n} claves. ¿Qué índice tiene el primer nodo que hunde?`,
    explanation: (p: HeapSizeParams, answer: string) =>
      `Las hojas ocupan de \`⌊n/2⌋ = ${p.n >> 1}\` a \`n − 1 = ${p.n - 1}\` y ya son heaps; el último nodo interno, y el primero que se hunde, es \`⌊n/2⌋ − 1 = ${answer}\`.`,
  },
  'pp-build': {
    prompt: (p: HeapBuildParams) =>
      `Se construye un ${p.variant}-heap con el método de Floyd a partir de ${heapArray(p.values)}. ¿Qué arreglo resulta?`,
    explanation: (p: HeapBuildParams, answer: string) =>
      `Se hunden los nodos internos de \`[${(p.values.length >> 1) - 1}]\` a \`[0]\`, y cada sift-down deja un heap en su subárbol: ${answer}. Insertar las claves una a una puede dar otro heap válido.`,
  },
  'p-09': {
    prompt: '¿Qué implementación de cola de prioridad inserta y extrae el mínimo, ambas en `O(log n)`?',
    options: ['Un heap binario', 'Un arreglo sin ordenar', 'Una lista ordenada', 'Una pila'],
    explanation:
      'El arreglo sin ordenar inserta en `O(1)` pero extrae en `O(n)`; la lista ordenada, al revés. El heap equilibra los dos costes en `O(log n)`.',
  },
  'p-10': {
    prompt: 'Consultar el mínimo de un min-heap cuesta `O(1)`.',
    explanation: 'Verdadero. La propiedad de heap garantiza que el mínimo está siempre en `[0]`.',
  },
  'p-11': {
    prompt: '¿Cuál de estos algoritmos se apoya en una cola de prioridad?',
    options: [
      'El algoritmo de Dijkstra',
      'La búsqueda binaria',
      'El recorrido inorden de un BST',
      'El recorrido en anchura (BFS)',
    ],
    explanation:
      'Dijkstra saca en cada paso el vértice con menor distancia provisional: exactamente extraer el mínimo. BFS usa una cola FIFO, no de prioridad.',
  },
  'pp-queue': {
    prompt: (p: HeapArrayParams) =>
      `Sobre el ${p.variant}-heap ${heapArray(p.items)} se extrae la raíz ${QUEUE_EXTRACTIONS} veces seguidas. ¿En qué orden salen las claves?`,
    explanation: (p: HeapArrayParams, answer: string) =>
      `Cada extracción devuelve la raíz, el ${extreme(p.variant)} de lo que queda: ${answer}. El arreglo no está ordenado; solo garantiza quién es el primero.`,
  },
  'p-12': {
    prompt: '¿Cuál es la cota más ajustada de la memoria extra que necesita heapsort?',
    options: ['`O(1)`', '`O(n)`', '`O(log n)`', '`O(n log n)`'],
    explanation:
      'Ordena in situ: la zona ordenada crece al final del mismo arreglo mientras el heap encoge, así que solo hacen falta unas pocas variables.',
  },
  'p-13': {
    prompt: 'Heapsort es un algoritmo de ordenación estable.',
    explanation:
      'Falso. Los intercambios entre la raíz y el final mueven claves a distancia, así que dos claves iguales pueden cambiar de orden relativo.',
  },
  'p-14': {
    prompt: '¿En qué orden deja el arreglo heapsort si se ejecuta sobre un min-heap?',
    options: ['Descendente', 'Ascendente', 'Sin ordenar: solo funciona con un max-heap', 'Por niveles del árbol'],
    explanation:
      'Cada vuelta deja la raíz, el mínimo de lo que queda, en la última posición libre: el arreglo acaba de mayor a menor.',
  },
  'pp-sort': {
    prompt: (p: HeapArrayParams) =>
      `Heapsort trabaja sobre el max-heap ${heapArray(p.items)}. ¿Cómo queda el arreglo tras la primera vuelta (intercambio y sift-down)?`,
    explanation: (p: HeapArrayParams, answer: string) =>
      `La raíz ${p.items[0]} se intercambia con \`[${p.items.length - 1}]\` y queda fija en la zona ordenada; la nueva raíz se hunde dentro de las ${
        p.items.length - 1
      } posiciones restantes: ${answer}.`,
  },
};
