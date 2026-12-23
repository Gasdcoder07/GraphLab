import { describe, expect, it } from 'vitest';
import { getTopic } from '../data/curriculum';
import { markSeen, missingLessons, parseSeen, serializeSeen } from '../lib/lessonProgress';

describe('lecciones vistas', () => {
  it('lectura tolerante: descarta JSON roto, versiones, temas y lecciones desconocidos', () => {
    expect(parseSeen(null)).toEqual({});
    expect(parseSeen('{roto')).toEqual({});
    expect(parseSeen('{"v":2,"seen":{}}')).toEqual({});
    expect(parseSeen(JSON.stringify({ v: 1, seen: { trees: ['avl', 'nada', 'bst'], otro: ['x'] } }))).toEqual({
      trees: ['bst', 'avl'],
    });
  });

  it('marca sin duplicar, en orden del temario, e ignora lecciones de otro tema', () => {
    let seen = markSeen({}, 'trees', 'avl');
    seen = markSeen(seen, 'trees', 'bst');
    expect(markSeen(seen, 'trees', 'avl')).toBe(seen);
    expect(markSeen(seen, 'trees', 'pila')).toBe(seen);
    expect(seen.trees).toEqual(['bst', 'avl']);
    expect(parseSeen(serializeSeen(seen))).toEqual(seen);
  });

  it('la evaluación se desbloquea solo con todas las lecciones vistas', () => {
    const topic = getTopic('hash-maps');
    let seen = {};
    expect(missingLessons(seen, 'hash-maps').map((l) => l.id)).toEqual(topic.lessons.map((l) => l.id));
    for (const lesson of topic.lessons.slice(0, -1)) seen = markSeen(seen, 'hash-maps', lesson.id);
    expect(missingLessons(seen, 'hash-maps').map((l) => l.id)).toEqual([topic.lessons.at(-1)!.id]);
    seen = markSeen(seen, 'hash-maps', topic.lessons.at(-1)!.id);
    expect(missingLessons(seen, 'hash-maps')).toEqual([]);
  });
});
