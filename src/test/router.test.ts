import { describe, expect, it } from 'vitest';
import { CURRICULUM } from '../data/curriculum';
import { evalHref, labHref, lessonHref, parseRoute, routeKey, topicHref } from '../lib/router';

describe('parseRoute', () => {
  it('resuelve la home', () => {
    expect(parseRoute('')).toEqual({ name: 'home' });
    expect(parseRoute('#/')).toEqual({ name: 'home' });
  });

  it('el segmento de tema (slug o alias) abre la página del tema', () => {
    expect(parseRoute('#/grafos')).toEqual({ name: 'topic', topic: 'graphs' });
    expect(parseRoute('#/grafos/')).toEqual({ name: 'topic', topic: 'graphs' });
    expect(parseRoute('#/graph')).toEqual({ name: 'topic', topic: 'graphs' });
    expect(parseRoute('#/trees/')).toEqual({ name: 'topic', topic: 'trees' });
    expect(parseRoute('#/lists')).toEqual({ name: 'topic', topic: 'linked-lists' });
    expect(parseRoute('#/hashes/')).toEqual({ name: 'topic', topic: 'hash-maps' });
    expect(parseRoute('#/GRAFOS')).toEqual({ name: 'topic', topic: 'graphs' });
  });

  it('resuelve /lab explícito', () => {
    expect(parseRoute('#/listas/lab')).toEqual({ name: 'lab', topic: 'linked-lists', lab: 'list' });
    expect(parseRoute('#/hash/lab/')).toEqual({ name: 'lab', topic: 'hash-maps', lab: 'hash' });
    expect(parseRoute('#/graph/lab')).toEqual({ name: 'lab', topic: 'graphs', lab: 'graph' });
    expect(parseRoute('#/ARBOLES/LAB')).toEqual({ name: 'lab', topic: 'trees', lab: 'tree' });
  });

  it('los temas sin laboratorio resuelven a su página, también con /lab', () => {
    expect(parseRoute('#/fundamentos')).toEqual({ name: 'topic', topic: 'fundamentals' });
    expect(parseRoute('#/fundamentos/lab')).toEqual({ name: 'topic', topic: 'fundamentals' });
    expect(parseRoute('#/pilas-colas/lab')).toEqual({ name: 'lab', topic: 'stacks-queues', lab: 'stack' });
    expect(parseRoute('#/heaps')).toEqual({ name: 'topic', topic: 'heaps' });
  });

  it('resuelve lecciones', () => {
    expect(parseRoute('#/listas/invertir')).toEqual({ name: 'lesson', topic: 'linked-lists', lesson: 'invertir' });
    expect(parseRoute('#/graph/bfs/')).toEqual({ name: 'lesson', topic: 'graphs', lesson: 'bfs' });
    expect(parseRoute('#/heaps/heapsort')).toEqual({ name: 'lesson', topic: 'heaps', lesson: 'heapsort' });
  });

  it('una lección desconocida o una ruta profunda cae en el tema', () => {
    expect(parseRoute('#/grafos/nada')).toEqual({ name: 'topic', topic: 'graphs' });
    expect(parseRoute('#/listas/invertir/extra')).toEqual({ name: 'topic', topic: 'linked-lists' });
    expect(parseRoute('#/fundamentos/nada')).toEqual({ name: 'topic', topic: 'fundamentals' });
  });

  it('resuelve rutas desconocidas como home', () => {
    expect(parseRoute('#/varios')).toEqual({ name: 'home' });
  });
});

describe('hrefs', () => {
  it('los hrefs generados vuelven a la misma ruta', () => {
    expect(topicHref('graphs')).toBe('#/grafos');
    expect(labHref('graphs')).toBe('#/grafos/lab');
    expect(parseRoute(labHref('trees'))).toEqual({ name: 'lab', topic: 'trees', lab: 'tree' });
    expect(parseRoute(topicHref('fundamentals'))).toEqual({ name: 'topic', topic: 'fundamentals' });
    expect(parseRoute(lessonHref('hash-maps', 'doble-hash'))).toEqual({
      name: 'lesson',
      topic: 'hash-maps',
      lesson: 'doble-hash',
    });
  });

  it('routeKey distingue páginas', () => {
    const keys = ['#/', '#/grafos', '#/grafos/lab', '#/listas', '#/listas/lab', '#/fundamentos', '#/listas/invertir', '#/heaps/insertar'].map((h) =>
      routeKey(parseRoute(h)),
    );
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe('evaluación', () => {
  it('resuelve /evaluacion y su alias en temas con banco', () => {
    expect(parseRoute('#/hash/evaluacion')).toEqual({ name: 'eval', topic: 'hash-maps' });
    expect(parseRoute('#/trees/eval/')).toEqual({ name: 'eval', topic: 'trees' });
    expect(parseRoute(evalHref('trees'))).toEqual({ name: 'eval', topic: 'trees' });
    expect(routeKey({ name: 'eval', topic: 'trees' })).toBe('eval:trees');
  });

  it('todos los temas tienen banco: la ruta de evaluación abre la evaluación', () => {
    expect(parseRoute('#/heaps/evaluacion')).toEqual({ name: 'eval', topic: 'heaps' });
    for (const topic of CURRICULUM) expect(parseRoute(evalHref(topic.id))).toEqual({ name: 'eval', topic: topic.id });
  });
});
