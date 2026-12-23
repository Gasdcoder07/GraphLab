import type { PresetId } from '../types';
import type { HashVariant } from '../lib/hash/types';
import type { HashSeedKind } from '../lib/hash/seeds';
import type { HeapSeedKind } from '../lib/heaps/seeds';
import type { HeapVariant } from '../lib/heaps/types';
import type { StackSeedKind } from '../lib/stacks/seeds';
import type { StackOp, StackVariant } from '../lib/stacks/types';
import type { ListVariant } from '../lib/lists/types';
import type { SeedKind } from '../lib/lists/seeds';
import type { SeedKind as TreeSeedKind } from '../lib/trees/seeds';
import type { TreeVariant } from '../lib/trees/types';

/**
 * Currículo de DS/LAB (TEMARIO.md): temas → lecciones. Solo estructura; el
 * texto vive en el diccionario (`t.curriculum`, y `t.labs` para la ficha de
 * cada laboratorio). Los ids de lección son el segmento de ruta en español
 * (`#/<slug del tema>/<id de lección>`). El orden de `CURRICULUM` es el orden
 * de estudio que muestran la home, el menú y el paginador de temas.
 */

export type TopicId =
  | 'fundamentals'
  | 'linked-lists'
  | 'stacks-queues'
  | 'hash-maps'
  | 'trees'
  | 'heaps'
  | 'graphs';

/** Laboratorios implementados (cada uno es una página en `pages/`). */
export type LabKind = 'graph' | 'tree' | 'list' | 'hash' | 'heap' | 'stack';

/** Temas con laboratorio implementado: los que tienen ficha en `t.labs`. */
export type LabTopicId = 'graphs' | 'linked-lists' | 'trees' | 'hash-maps' | 'heaps' | 'stacks-queues';

/**
 * `active`: el tema tiene contenido usable (laboratorio, o teoría en todas sus
 * lecciones si es un tema sin laboratorio propio, como Fundamentos).
 * `design`: todavía no.
 */
export type TopicStatus = 'active' | 'design';

/**
 * Estado del laboratorio que precarga una lección: variante, semilla (por
 * defecto `canonical`), operación sugerida y sus argumentos. Cada reducer lo
 * aplica con su acción `LOAD_LESSON`; la operación y los argumentos solo
 * preseleccionan la barra, no se ejecutan. Una lección de un tema sin
 * laboratorio puede precargar el de otro tema (1.4 usa PILA/LAB).
 */
export type LessonLab =
  | {
      lab: 'list';
      variant: ListVariant;
      seed?: SeedKind;
      op?: 'insertHead' | 'insertTail' | 'insertAt' | 'search' | 'removeValue' | 'removeAt' | 'reverse';
      value?: number;
      index?: number;
    }
  | {
      lab: 'hash';
      variant: HashVariant;
      seed?: HashSeedKind;
      op?: 'insert' | 'search' | 'remove' | 'resize';
      value?: number;
    }
  | {
      lab: 'tree';
      variant: TreeVariant;
      seed?: TreeSeedKind;
      op?: 'insert' | 'search' | 'remove';
      /** Texto del campo: una clave o, en el trie, una palabra. */
      key?: string;
      panel?: 'traversals';
    }
  | { lab: 'graph'; preset: PresetId; op?: 'bfs' | 'dfs'; panel?: 'matrices' | 'degrees' }
  | { lab: 'stack'; variant: StackVariant; seed?: StackSeedKind; op?: StackOp; value?: number }
  | {
      lab: 'heap';
      variant: HeapVariant;
      seed?: HeapSeedKind;
      op?: 'insert' | 'extract' | 'build' | 'sort';
      value?: number;
      /** Valores de partida de `build`, tal como se escriben en el campo. */
      values?: string;
    };

export type ListLessonLab = Extract<LessonLab, { lab: 'list' }>;
export type TreeLessonLab = Extract<LessonLab, { lab: 'tree' }>;
export type HashLessonLab = Extract<LessonLab, { lab: 'hash' }>;
export type GraphLessonLab = Extract<LessonLab, { lab: 'graph' }>;
export type HeapLessonLab = Extract<LessonLab, { lab: 'heap' }>;
export type StackLessonLab = Extract<LessonLab, { lab: 'stack' }>;

export interface Lesson {
  /** Segmento de ruta; único dentro del tema y distinto de `lab`. */
  id: string;
  /** Numeración del temario, `<tema>.<n>` (p. ej. `2.1`). */
  index: string;
  lab?: LessonLab;
}

export interface Topic {
  id: TopicId;
  index: string;
  /** Segmento de ruta canónico (español). */
  slug: string;
  /** Segmentos alternativos que resuelven al mismo tema. */
  aliases: string[];
  prereqs: TopicId[];
  /** Laboratorio implementado del tema, si existe. */
  lab: LabKind | null;
  status: TopicStatus;
  lessons: Lesson[];
}

export const CURRICULUM: Topic[] = [
  {
    id: 'fundamentals',
    index: '01',
    slug: 'fundamentos',
    aliases: ['fundamentals'],
    prereqs: [],
    lab: null,
    status: 'active',
    lessons: [
      { id: 'que-es', index: '1.1' },
      { id: 'coste-asintotico', index: '1.2' },
      { id: 'arreglos-estaticos', index: '1.3' },
      /* El arreglo dinámico es la pila sobre arreglo de PILA/LAB: crece ×2 al llenarse. */
      { id: 'arreglos-dinamicos', index: '1.4', lab: { lab: 'stack', variant: 'stack-array', op: 'push', value: 30 } },
      { id: 'memoria-punteros', index: '1.5' },
    ],
  },
  {
    id: 'linked-lists',
    index: '02',
    slug: 'listas',
    aliases: ['lists'],
    prereqs: ['fundamentals'],
    lab: 'list',
    status: 'active',
    lessons: [
      { id: 'lista-simple', index: '2.1', lab: { lab: 'list', variant: 'singly', seed: 'canonical' } },
      { id: 'insertar', index: '2.2', lab: { lab: 'list', variant: 'singly', op: 'insertTail', value: 30 } },
      { id: 'buscar-eliminar', index: '2.3', lab: { lab: 'list', variant: 'singly', op: 'removeValue', value: 25 } },
      { id: 'invertir', index: '2.4', lab: { lab: 'list', variant: 'singly', op: 'reverse' } },
      { id: 'lista-doble', index: '2.5', lab: { lab: 'list', variant: 'doubly', op: 'removeAt', index: 2 } },
      { id: 'circulares', index: '2.6', lab: { lab: 'list', variant: 'circular', op: 'insertHead', value: 4 } },
      { id: 'lista-vs-arreglo', index: '2.7' },
    ],
  },
  {
    id: 'stacks-queues',
    index: '03',
    slug: 'pilas-colas',
    aliases: ['stacks-queues'],
    prereqs: ['linked-lists'],
    lab: 'stack',
    status: 'active',
    lessons: [
      { id: 'pila', index: '3.1', lab: { lab: 'stack', variant: 'stack-list', op: 'push', value: 30 } },
      { id: 'pila-arreglo', index: '3.2', lab: { lab: 'stack', variant: 'stack-array', op: 'push', value: 30 } },
      { id: 'cola', index: '3.3', lab: { lab: 'stack', variant: 'queue-list', op: 'enqueue', value: 30 } },
      { id: 'cola-circular', index: '3.4', lab: { lab: 'stack', variant: 'queue-ring', op: 'enqueue', value: 30 } },
      { id: 'deque', index: '3.5', lab: { lab: 'stack', variant: 'deque', op: 'pushFront', value: 4 } },
      { id: 'aplicaciones', index: '3.6', lab: { lab: 'stack', variant: 'stack-list', seed: 'canonical', op: 'pop' } },
    ],
  },
  {
    id: 'hash-maps',
    index: '04',
    slug: 'hash',
    aliases: ['hashes'],
    prereqs: ['fundamentals', 'linked-lists'],
    lab: 'hash',
    status: 'active',
    lessons: [
      { id: 'funcion-hash', index: '4.1', lab: { lab: 'hash', variant: 'chaining', op: 'insert', value: 13 } },
      { id: 'encadenamiento', index: '4.2', lab: { lab: 'hash', variant: 'chaining', op: 'search', value: 27 } },
      { id: 'sondeo-lineal', index: '4.3', lab: { lab: 'hash', variant: 'linear', op: 'insert', value: 55 } },
      { id: 'sondeo-cuadratico', index: '4.4', lab: { lab: 'hash', variant: 'quadratic', op: 'insert', value: 55 } },
      { id: 'doble-hash', index: '4.5', lab: { lab: 'hash', variant: 'double', op: 'insert', value: 66 } },
      { id: 'borrado-lapidas', index: '4.6', lab: { lab: 'hash', variant: 'linear', op: 'remove', value: 33 } },
      { id: 'factor-carga', index: '4.7', lab: { lab: 'hash', variant: 'linear', seed: 'random', op: 'resize' } },
    ],
  },
  {
    id: 'trees',
    index: '05',
    slug: 'arboles',
    aliases: ['trees'],
    prereqs: ['linked-lists', 'fundamentals'],
    lab: 'tree',
    status: 'active',
    lessons: [
      { id: 'terminologia', index: '5.1', lab: { lab: 'tree', variant: 'bst', seed: 'canonical' } },
      { id: 'recorridos', index: '5.2', lab: { lab: 'tree', variant: 'bst', seed: 'canonical', panel: 'traversals' } },
      { id: 'bst', index: '5.3', lab: { lab: 'tree', variant: 'bst', op: 'insert', key: '45' } },
      { id: 'eliminar-bst', index: '5.4', lab: { lab: 'tree', variant: 'bst', op: 'remove', key: '50' } },
      { id: 'degeneracion', index: '5.5', lab: { lab: 'tree', variant: 'bst', seed: 'sorted', op: 'search', key: '35' } },
      { id: 'avl', index: '5.6', lab: { lab: 'tree', variant: 'avl', op: 'insert', key: '60' } },
      { id: 'rojo-negro', index: '5.7', lab: { lab: 'tree', variant: 'rb', op: 'insert', key: '28' } },
      { id: 'b-tree', index: '5.8', lab: { lab: 'tree', variant: 'btree', op: 'insert', key: '11' } },
      { id: 'trie', index: '5.9', lab: { lab: 'tree', variant: 'trie', op: 'insert', key: 'sola' } },
    ],
  },
  {
    id: 'heaps',
    index: '06',
    slug: 'heaps',
    aliases: [],
    prereqs: ['trees', 'fundamentals'],
    lab: 'heap',
    status: 'active',
    lessons: [
      { id: 'arbol-completo', index: '6.1', lab: { lab: 'heap', variant: 'min', seed: 'canonical' } },
      { id: 'insertar', index: '6.2', lab: { lab: 'heap', variant: 'min', op: 'insert', value: 0 } },
      { id: 'extraer-raiz', index: '6.3', lab: { lab: 'heap', variant: 'max', op: 'extract' } },
      {
        id: 'heapify',
        index: '6.4',
        lab: { lab: 'heap', variant: 'min', op: 'build', values: '9 4 7 1 8 2 6 3 5 10' },
      },
      { id: 'cola-prioridad', index: '6.5', lab: { lab: 'heap', variant: 'min', seed: 'random', op: 'extract' } },
      { id: 'heapsort', index: '6.6', lab: { lab: 'heap', variant: 'max', op: 'sort' } },
    ],
  },
  {
    id: 'graphs',
    index: '07',
    slug: 'grafos',
    aliases: ['graph', 'graphs'],
    prereqs: ['linked-lists', 'stacks-queues'],
    lab: 'graph',
    status: 'active',
    lessons: [
      { id: 'definiciones', index: '7.1', lab: { lab: 'graph', preset: 'simple' } },
      { id: 'representaciones', index: '7.2', lab: { lab: 'graph', preset: 'simple', panel: 'matrices' } },
      { id: 'grados', index: '7.3', lab: { lab: 'graph', preset: 'digraph', panel: 'degrees' } },
      { id: 'bfs', index: '7.4', lab: { lab: 'graph', preset: 'simple', op: 'bfs' } },
      { id: 'dfs', index: '7.5', lab: { lab: 'graph', preset: 'simple', op: 'dfs' } },
      { id: 'conexidad', index: '7.6', lab: { lab: 'graph', preset: 'disconnected' } },
      { id: 'grafos-especiales', index: '7.7', lab: { lab: 'graph', preset: 'complete' } },
      { id: 'euler', index: '7.8', lab: { lab: 'graph', preset: 'euler_circuit' } },
    ],
  },
];

const BY_ID = new Map(CURRICULUM.map((topic) => [topic.id, topic]));

export function getTopic(id: TopicId): Topic {
  const topic = BY_ID.get(id);
  if (!topic) throw new Error(`tema desconocido: ${id}`);
  return topic;
}

/** Tema cuyo slug o alias coincide con el segmento de ruta (ya en minúsculas). */
export function findTopicBySegment(segment: string): Topic | undefined {
  return CURRICULUM.find((topic) => topic.slug === segment || topic.aliases.includes(segment));
}

export function findLesson(topic: Topic, lessonId: string): Lesson | undefined {
  return topic.lessons.find((lesson) => lesson.id === lessonId);
}

/** Lecciones anterior y siguiente dentro del tema. */
export function adjacentLessons(topic: Topic, lessonId: string): { prev: Lesson | null; next: Lesson | null } {
  const i = topic.lessons.findIndex((lesson) => lesson.id === lessonId);
  if (i < 0) return { prev: null, next: null };
  return { prev: topic.lessons[i - 1] ?? null, next: topic.lessons[i + 1] ?? null };
}

/**
 * Laboratorios cuya página ya sabe mostrarse como lección (DESIGN.md XI.6).
 * Una lección tiene vista propia si tiene teoría en el diccionario y su lab
 * es uno de estos (o no tiene lab); si no, su ruta abre el tema resaltándola.
 */
export const LESSON_VIEW_LABS: ReadonlySet<LessonLab['lab']> = new Set([
  'list',
  'heap',
  'stack',
  'tree',
  'hash',
  'graph',
]);

export function lessonViewSupported(lesson: Lesson): boolean {
  return !lesson.lab || LESSON_VIEW_LABS.has(lesson.lab.lab);
}

/** Temas anterior y siguiente en el orden de estudio. */
export function adjacentTopics(id: TopicId): { prev: Topic | null; next: Topic | null } {
  const i = CURRICULUM.findIndex((topic) => topic.id === id);
  return { prev: CURRICULUM[i - 1] ?? null, next: CURRICULUM[i + 1] ?? null };
}

/**
 * Tema cuyo laboratorio libre corresponde a una lección: el del propio tema o,
 * si la lección precarga el de otro (1.4 → PILA/LAB), el de ese otro.
 */
export function freeLabTopic(topic: Topic, lesson: Lesson): Topic | null {
  if (topic.lab) return topic;
  return lesson.lab ? topicForLab(lesson.lab.lab) : null;
}

/** Si el tema tiene laboratorio, su id estrechado a `LabTopicId`. */
export function isLabTopic(topic: Topic): topic is Topic & { id: LabTopicId; lab: LabKind } {
  return topic.lab !== null;
}

/** Tema que aloja un laboratorio implementado. */
export function topicForLab(lab: LabKind): Topic {
  const topic = CURRICULUM.find((t) => t.lab === lab);
  if (!topic) throw new Error(`laboratorio sin tema: ${lab}`);
  return topic;
}
