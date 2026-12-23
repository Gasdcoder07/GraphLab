import { describe, expect, it } from 'vitest';
import {
  adjacentLessons,
  CURRICULUM,
  findLesson,
  getTopic,
  lessonViewSupported,
  type GraphLessonLab,
  type HashLessonLab,
  type HeapLessonLab,
  type ListLessonLab,
  type StackLessonLab,
  type TreeLessonLab,
} from '../data/curriculum';
import { searchTrace } from '../lib/graphSearch';
import { analyzeGraph } from '../lib/analysis';
import { checkStack } from '../lib/stacks/checks';
import { createLessonStackState, stackReducer } from '../state/stackReducer';
import { parseValueList } from '../lib/heaps/keys';
import { checkHeap } from '../lib/heaps/checks';
import { createLessonHeapState, heapReducer } from '../state/heapReducer';
import { DICTIONARIES } from '../i18n';
import type { LessonTheory } from '../i18n/es/lessons';
import { valuesOf } from '../lib/lists/ops';
import { TREE_ALGORITHMS } from '../lib/trees/registry';
import { graphReducer, initialGraphState } from '../state/graphReducer';
import type { GraphState } from '../types';
import { createInitialHashState, createLessonHashState, hashReducer } from '../state/hashReducer';
import { createInitialListState, createLessonListState, listReducer } from '../state/listReducer';
import { createInitialTreeState, createLessonTreeState, treeReducer } from '../state/treeReducer';

const SIZE = { width: 800, height: 600 };

describe('LOAD_LESSON · listas', () => {
  it('carga variante y semilla sin historial ni traza y conserva las demás variantes', () => {
    let state = createInitialListState();
    state = listReducer(state, { type: 'RUN_OP', op: 'insertHead', value: 99 });
    const singly = state.models.singly;
    state = listReducer(state, { type: 'LOAD_LESSON', lesson: { lab: 'list', variant: 'doubly', seed: 'sorted' } });
    expect(state.variant).toBe('doubly');
    expect(state.seedKind).toBe('sorted');
    expect(valuesOf(state.models.doubly)).toEqual([5, 10, 15, 20, 25, 30]);
    expect(state.history.doubly).toEqual([]);
    expect(state.trace).toBeNull();
    expect(state.playing).toBe(false);
    expect(state.notice).toBeNull();
    expect(state.models.singly).toBe(singly);
  });

  it('sin semilla usa la de ejemplo', () => {
    const state = createLessonListState({ lab: 'list', variant: 'circular' });
    expect(state.variant).toBe('circular');
    expect(state.seedKind).toBe('canonical');
    expect(valuesOf(state.models.circular)).toEqual([12, 7, 25, 3, 18]);
  });

  /* De punta a punta: la operación sugerida de cada lección se ejecuta sin aviso y deja traza. */
  const listLessons = getTopic('linked-lists').lessons.filter(
    (lesson): lesson is typeof lesson & { lab: ListLessonLab } => lesson.lab?.lab === 'list',
  );
  for (const lesson of listLessons) {
    it(`${lesson.index}: la operación sugerida funciona sobre el estado de la lección`, () => {
      const state = createLessonListState(lesson.lab);
      expect(state.variant).toBe(lesson.lab.variant);
      if (!lesson.lab.op) return;
      const next = listReducer(state, {
        type: 'RUN_OP',
        op: lesson.lab.op,
        value: lesson.lab.value,
        index: lesson.lab.index,
      });
      expect(next.notice, lesson.id).toBeNull();
      expect(next.trace?.steps.length, lesson.id).toBeGreaterThan(1);
    });
  }
});

describe('LOAD_LESSON · heaps', () => {
  const heapLessons = getTopic('heaps').lessons.filter(
    (lesson): lesson is typeof lesson & { lab: HeapLessonLab } => lesson.lab?.lab === 'heap',
  );
  for (const lesson of heapLessons) {
    it(`${lesson.index}: la operación sugerida funciona sobre el estado de la lección`, () => {
      const state = createLessonHeapState(lesson.lab);
      expect(state.variant).toBe(lesson.lab.variant);
      expect(state.history[state.variant]).toEqual([]);
      if (!lesson.lab.op) return;
      const values = lesson.lab.values !== undefined ? parseValueList(lesson.lab.values) : null;
      if (values && !values.ok) throw new Error(lesson.id);
      const next = heapReducer(state, {
        type: 'RUN_OP',
        op: lesson.lab.op,
        value: lesson.lab.value,
        values: values?.values,
      });
      expect(next.notice, lesson.id).toBeNull();
      expect(next.trace?.steps.length, lesson.id).toBeGreaterThan(1);
      expect(checkHeap(next.models[next.variant]).ok, lesson.id).toBe(true);
    });
  }
});

describe('LOAD_LESSON · pilas y colas', () => {
  /* Incluye 1.4 (Fundamentos), que precarga la pila sobre arreglo. */
  const stackLessons = CURRICULUM.flatMap((topic) => topic.lessons).filter(
    (lesson): lesson is typeof lesson & { lab: StackLessonLab } => lesson.lab?.lab === 'stack',
  );
  for (const lesson of stackLessons) {
    it(`${lesson.index}: la operación sugerida funciona sobre el estado de la lección`, () => {
      const state = createLessonStackState(lesson.lab);
      expect(state.variant).toBe(lesson.lab.variant);
      expect(state.history[state.variant]).toEqual([]);
      if (!lesson.lab.op) return;
      const next = stackReducer(state, { type: 'RUN_OP', op: lesson.lab.op, value: lesson.lab.value });
      expect(next.notice, lesson.id).toBeNull();
      expect(next.trace?.steps.length, lesson.id).toBeGreaterThan(1);
      expect(checkStack(next.models[next.variant]).ok, lesson.id).toBe(true);
    });
  }

  it('1.4: el arreglo dinámico de Fundamentos crece ×2 en el primer push', () => {
    const lab = getTopic('fundamentals').lessons.find((l) => l.id === 'arreglos-dinamicos')!.lab as StackLessonLab;
    const next = stackReducer(createLessonStackState(lab), { type: 'RUN_OP', op: 'push', value: 30 });
    expect(next.trace?.stats.copies).toBe(4);
  });

  it('3.2: el arreglo de la lección está lleno y el push sugerido lo hace crecer', () => {
    const lab = getTopic('stacks-queues').lessons.find((l) => l.id === 'pila-arreglo')!.lab as StackLessonLab;
    const next = stackReducer(createLessonStackState(lab), { type: 'RUN_OP', op: 'push', value: 30 });
    expect(next.trace?.stats.copies).toBe(4);
  });
});

describe('LOAD_LESSON · árboles, hash y grafos', () => {
  it('árbol: variante, semilla y pestaña de recorridos', () => {
    let state = createInitialTreeState();
    state = treeReducer(state, { type: 'SET_REPR_TAB', tab: 'parens' });
    state = treeReducer(state, {
      type: 'LOAD_LESSON',
      lesson: { lab: 'tree', variant: 'avl', seed: 'sorted', panel: 'traversals' },
    });
    expect(state.variant).toBe('avl');
    expect(state.seedKind).toBe('sorted');
    expect(state.representationTab).toBe('traversal');
    expect(state.history.avl).toEqual([]);
    expect(TREE_ALGORITHMS.avl.check(state.models.avl).ok).toBe(true);
    expect(createLessonTreeState({ lab: 'tree', variant: 'bst' }).seedKind).toBe('canonical');
  });

  it('hash: variante y semilla sin historial', () => {
    let state = createInitialHashState();
    state = hashReducer(state, { type: 'RUN_OP', op: 'insert', key: 40 });
    state = hashReducer(state, {
      type: 'LOAD_LESSON',
      lesson: { lab: 'hash', variant: 'linear', seed: 'collisions' },
    });
    expect(state.variant).toBe('linear');
    expect(state.seedKind).toBe('collisions');
    expect(state.history.linear).toEqual([]);
    expect(state.trace).toBeNull();
    expect(createLessonHashState({ lab: 'hash', variant: 'double' }).variant).toBe('double');
  });

  it('grafo: preset y paneles', () => {
    let state: GraphState = { ...initialGraphState, showDegrees: false, matrixTab: 'inc', mode: 'addEdge' };
    state = graphReducer(state, {
      type: 'LOAD_LESSON',
      lesson: { lab: 'graph', preset: 'digraph', panel: 'degrees' },
      size: SIZE,
    });
    expect(state.activePreset).toBe('digraph');
    expect(state.directed).toBe(true);
    expect(state.nodes.length).toBeGreaterThan(0);
    expect(state.showDegrees).toBe(true);
    expect(state.mode).toBe('move');
    state = graphReducer(state, {
      type: 'LOAD_LESSON',
      lesson: { lab: 'graph', preset: 'simple', panel: 'matrices' },
      size: SIZE,
    });
    expect(state.matrixTab).toBe('adj');
    expect(state.directed).toBe(false);
  });
});

describe('LOAD_LESSON · árboles y hash de punta a punta', () => {
  const treeLessons = getTopic('trees').lessons.filter(
    (lesson): lesson is typeof lesson & { lab: TreeLessonLab } => lesson.lab?.lab === 'tree',
  );
  for (const lesson of treeLessons) {
    it(`${lesson.index}: la operación sugerida funciona sobre el estado de la lección`, () => {
      const state = createLessonTreeState(lesson.lab);
      expect(state.variant).toBe(lesson.lab.variant);
      if (!lesson.lab.op) return;
      expect(lesson.lab.key, lesson.id).toBeDefined();
      const key = lesson.lab.variant === 'trie' ? lesson.lab.key! : Number(lesson.lab.key);
      const next = treeReducer(state, { type: 'RUN_OP', op: lesson.lab.op, key });
      expect(next.notice, lesson.id).toBeNull();
      expect(next.trace?.steps.length, lesson.id).toBeGreaterThan(1);
      expect(TREE_ALGORITHMS[next.variant].check(next.models[next.variant]).ok, lesson.id).toBe(true);
    });
  }

  const hashLessons = getTopic('hash-maps').lessons.filter(
    (lesson): lesson is typeof lesson & { lab: HashLessonLab } => lesson.lab?.lab === 'hash',
  );
  for (const lesson of hashLessons) {
    it(`${lesson.index}: la operación sugerida funciona sobre el estado de la lección`, () => {
      const state = createLessonHashState(lesson.lab);
      expect(state.variant).toBe(lesson.lab.variant);
      if (!lesson.lab.op) return;
      if (lesson.lab.op !== 'resize') expect(lesson.lab.value, lesson.id).toBeDefined();
      const next = hashReducer(state, { type: 'RUN_OP', op: lesson.lab.op, key: lesson.lab.value });
      expect(next.notice, lesson.id).toBeNull();
      expect(next.trace?.steps.length, lesson.id).toBeGreaterThan(1);
    });
  }
});

/* Los números que cita la teoría (i18n/{es,en}/lessons.ts) salen del laboratorio: si cambia una semilla, falla aquí. */
describe('lecciones: datos citados en la teoría', () => {
  const hashLab = (id: string) => getTopic('hash-maps').lessons.find((l) => l.id === id)!.lab as HashLessonLab;
  const treeLab = (id: string) => getTopic('trees').lessons.find((l) => l.id === id)!.lab as TreeLessonLab;
  const graphLab = (id: string) => getTopic('graphs').lessons.find((l) => l.id === id)!.lab as GraphLessonLab;
  const runHash = (state: ReturnType<typeof createLessonHashState>, op: 'insert' | 'search' | 'remove' | 'resize', key?: number) =>
    hashReducer(state, { type: 'RUN_OP', op, key });
  const runTree = (state: ReturnType<typeof createLessonTreeState>, op: 'insert' | 'search' | 'remove', key: number | string) =>
    treeReducer(state, { type: 'RUN_OP', op, key });

  it('4.2: 27 está tercera en la cadena 5 y 38 falla tras recorrerla', () => {
    const state = createLessonHashState(hashLab('encadenamiento'));
    expect(runHash(state, 'search', 27).trace?.stats.comparisons).toBe(3);
    expect(runHash(state, 'search', 38).trace?.stats.comparisons).toBe(3);
  });

  it('4.3: 55 necesita cuatro sondeos lineales y deja α > 0,7', () => {
    const next = runHash(createLessonHashState(hashLab('sondeo-lineal')), 'insert', 55);
    expect(next.trace?.stats.probes).toBe(4);
    expect(next.models.linear.slots[3]).toEqual({ kind: 'key', key: 55 });
    expect(next.models.linear.size / next.models.linear.m).toBeGreaterThan(0.7);
  });

  it('4.4: 55 entra en la casilla 3 tras seis sondeos y 66 no encuentra hueco', () => {
    const next = runHash(createLessonHashState(hashLab('sondeo-cuadratico')), 'insert', 55);
    expect(next.trace?.stats.probes).toBe(6);
    expect(next.models.quadratic.slots[3]).toEqual({ kind: 'key', key: 55 });
    const failed = runHash(next, 'insert', 66);
    expect(failed.trace?.steps.at(-1)?.message.id).toBe('hashNoSlotQuadratic');
    expect([2, 7, 8].map((i) => failed.models.quadratic.slots[i].kind)).toEqual(['empty', 'empty', 'empty']);
  });

  it('4.5: 66 sigue 0 → 4 → 8 y 55 ocupa la casilla 1', () => {
    const next = runHash(createLessonHashState(hashLab('doble-hash')), 'insert', 66);
    expect(next.trace?.stats.probes).toBe(3);
    expect(next.models.double.slots[8]).toEqual({ kind: 'key', key: 66 });
    expect(runHash(next, 'insert', 55).models.double.slots[1]).toEqual({ kind: 'key', key: 55 });
    const linear = runHash(createLessonHashState({ lab: 'hash', variant: 'linear' }), 'insert', 66);
    expect(linear.trace?.stats.probes).toBe(4);
  });

  it('4.6: la lápida de 33 no corta la búsqueda de 44 y la reutiliza 55', () => {
    const removed = runHash(createLessonHashState(hashLab('borrado-lapidas')), 'remove', 33);
    expect(removed.models.linear.slots[1].kind).toBe('tombstone');
    const found = runHash(removed, 'search', 44);
    expect(found.trace?.stats.probes).toBe(3);
    expect(runHash(removed, 'insert', 55).models.linear.slots[1]).toEqual({ kind: 'key', key: 55 });
  });

  it('4.7: redimensionar lleva m de 11 a 23 y reinserta 6 claves', () => {
    const next = runHash(createLessonHashState(hashLab('factor-carga')), 'resize');
    expect(next.models.linear.m).toBe(23);
    expect(next.trace?.stats.moves).toBe(6);
  });

  it('5.3–5.5: comparaciones de BST y degeneración', () => {
    expect(runTree(createLessonTreeState(treeLab('bst')), 'insert', 45).trace?.stats.comparisons).toBe(3);
    const removed = runTree(createLessonTreeState(treeLab('eliminar-bst')), 'remove', 50);
    expect(removed.trace?.steps.map((step) => step.message.id)).toContain('successorOf');
    const sorted = createLessonTreeState(treeLab('degeneracion'));
    expect(runTree(sorted, 'search', 35).trace?.stats.comparisons).toBe(7);
  });

  it('5.6: 60 provoca una rotación y 55, 57 una doble', () => {
    const after60 = runTree(createLessonTreeState(treeLab('avl')), 'insert', 60);
    expect(after60.trace?.stats.rotations).toBe(1);
    const after55 = runTree(after60, 'insert', 55);
    expect(after55.trace?.stats.rotations).toBe(0);
    expect(runTree(after55, 'insert', 57).trace?.stats.rotations).toBe(2);
  });

  it('5.7: 28 necesita dos rotaciones y 26 solo recolorea', () => {
    const after28 = runTree(createLessonTreeState(treeLab('rojo-negro')), 'insert', 28);
    expect(after28.trace?.stats.rotations).toBe(2);
    const after26 = runTree(after28, 'insert', 26);
    expect(after26.trace?.stats.rotations).toBe(0);
    expect(after26.trace?.steps.map((step) => step.message.id)).toContain('rbUncleRed');
  });

  it('5.8: 11 llena la hoja y 12 la divide', () => {
    const after11 = runTree(createLessonTreeState(treeLab('b-tree')), 'insert', 11);
    expect(after11.trace?.stats.splits).toBe(0);
    expect(runTree(after11, 'insert', 12).trace?.stats.splits).toBe(1);
  });

  const graphState = (id: string) =>
    graphReducer(initialGraphState, { type: 'LOAD_LESSON', lesson: graphLab(id), size: SIZE });

  it('7.1–7.3: tamaños y grados de los presets', () => {
    const simple = graphState('definiciones');
    expect([simple.nodes.length, simple.edges.length]).toEqual([5, 7]);
    const digraph = analyzeGraph(graphState('grados').nodes, graphState('grados').edges, true);
    expect([digraph.inDeg[0], digraph.outDeg[0]]).toEqual([1, 2]);
    expect(digraph.degSum).toBe(14);
  });

  it('7.4–7.5: órdenes y tiempos de BFS y DFS desde v1', () => {
    const bfsState = graphState('bfs');
    expect(bfsState.searchKind).toBe('bfs');
    const bfs = searchTrace('bfs', bfsState.nodes, bfsState.edges, bfsState.directed, bfsState.nodes[0].id)!;
    expect(bfs.order).toEqual([1, 2, 4, 5, 3]);
    expect(bfs.steps.at(-1)!.depth[3]).toBe(2);
    const dfsState = graphState('dfs');
    expect(dfsState.searchKind).toBe('dfs');
    const dfs = searchTrace('dfs', dfsState.nodes, dfsState.edges, dfsState.directed, dfsState.nodes[0].id)!;
    const last = dfs.steps.at(-1)!;
    expect(dfs.order).toEqual([1, 2, 3, 4, 5]);
    expect([1, 3, 4, 5].map((v) => [last.discoveredAt[v], last.finishedAt[v]])).toEqual([
      [1, 10],
      [3, 8],
      [4, 5],
      [6, 7],
    ]);
  });

  it('7.6–7.8: componentes, Kₙ y circuito de Euler', () => {
    const disconnected = graphState('conexidad');
    expect(analyzeGraph(disconnected.nodes, disconnected.edges, false).components).toBe(3);
    const bfs = searchTrace('bfs', disconnected.nodes, disconnected.edges, false, disconnected.nodes[0].id)!;
    expect(bfs.unreached).toBe(3);
    const complete = graphState('grafos-especiales');
    const k5 = analyzeGraph(complete.nodes, complete.edges, false);
    expect([k5.isComplete, k5.isBipartite, complete.edges.length]).toEqual([true, false, 10]);
    const euler = graphState('euler');
    const octa = analyzeGraph(euler.nodes, euler.edges, false);
    expect(octa.eulerStatus).toBe('circuit');
    expect(octa.deg.every((d) => d === 4)).toBe(true);
  });
});

describe('lecciones: teoría', () => {
  const theoryOf = (lang: 'es' | 'en') => DICTIONARIES[lang].lessons;

  it('la teoría solo existe para lecciones del currículo', () => {
    for (const lang of ['es', 'en'] as const) {
      for (const [topicId, lessons] of Object.entries(theoryOf(lang))) {
        const topic = getTopic(topicId as Parameters<typeof getTopic>[0]);
        for (const lessonId of Object.keys(lessons ?? {})) {
          expect(findLesson(topic, lessonId), `${lang}:${topicId}/${lessonId}`).toBeDefined();
        }
      }
    }
  });

  it('ES y EN cubren las mismas lecciones con la misma estructura', () => {
    const es = theoryOf('es');
    const en = theoryOf('en');
    expect(Object.keys(en).sort()).toEqual(Object.keys(es).sort());
    for (const [topicId, lessons] of Object.entries(es)) {
      const other = en[topicId as keyof typeof en] as Record<string, LessonTheory>;
      expect(Object.keys(other).sort(), topicId).toEqual(Object.keys(lessons ?? {}).sort());
      for (const [lessonId, theory] of Object.entries(lessons ?? {})) {
        const twin = other[lessonId];
        const key = `${topicId}/${lessonId}`;
        expect(twin.sections.length, key).toBe(theory.sections.length);
        expect(twin.tryIt.length, key).toBe(theory.tryIt.length);
        theory.sections.forEach((section, i) => {
          expect(!!twin.sections[i].code, key).toBe(!!section.code);
          expect(!!twin.sections[i].table, key).toBe(!!section.table);
          expect(twin.sections[i].body?.length ?? 0, key).toBe(section.body?.length ?? 0);
        });
      }
    }
  });

  it.each(CURRICULUM.map((topic) => topic.id))('%s: todas las lecciones tienen vista', (topicId) => {
    for (const lang of ['es', 'en'] as const) {
      const topic = getTopic(topicId);
      for (const lesson of topic.lessons) {
        expect(lessonViewSupported(lesson), lesson.id).toBe(true);
        const theory = theoryOf(lang)[topicId]?.[lesson.id];
        expect(theory, `${lang}:${lesson.id}`).toBeDefined();
        expect(theory!.lead.trim()).not.toBe('');
        expect(theory!.sections.length).toBeGreaterThan(0);
        /* Una lección con laboratorio sugiere qué probar; una de solo teoría no. */
        expect(theory!.tryIt.length > 0, `${lang}:${lesson.id}`).toBe(!!lesson.lab);
      }
    }
  });

  it('el código en línea está balanceado (comillas invertidas en pares)', () => {
    for (const lang of ['es', 'en'] as const) {
      for (const lessons of Object.values(theoryOf(lang))) {
        for (const [id, theory] of Object.entries(lessons ?? {})) {
          const texts = [theory.lead, ...theory.tryIt, ...theory.sections.flatMap((s) => s.body ?? [])];
          for (const text of texts) expect(text.split('`').length % 2, `${lang}:${id}: ${text}`).toBe(1);
        }
      }
    }
  });

  it('las lecciones contiguas recorren el tema en orden', () => {
    for (const topic of CURRICULUM) {
      const first = topic.lessons[0];
      const last = topic.lessons[topic.lessons.length - 1];
      expect(adjacentLessons(topic, first.id).prev).toBeNull();
      expect(adjacentLessons(topic, last.id).next).toBeNull();
      for (let i = 1; i < topic.lessons.length; i++) {
        expect(adjacentLessons(topic, topic.lessons[i].id).prev?.id).toBe(topic.lessons[i - 1].id);
      }
    }
  });
});
