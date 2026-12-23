import { describe, expect, it } from 'vitest';
import { adjacentTopics, CURRICULUM, findTopicBySegment, topicForLab, type TopicId } from '../data/curriculum';
import { DICTIONARIES } from '../i18n';
import { EVAL_SEGMENTS } from '../lib/router';

describe('currículo: estructura', () => {
  it('ids, índices, slugs y alias son únicos', () => {
    const ids = CURRICULUM.map((t) => t.id);
    const indexes = CURRICULUM.map((t) => t.index);
    const segments = CURRICULUM.flatMap((t) => [t.slug, ...t.aliases]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(indexes).size).toBe(indexes.length);
    expect(new Set(segments).size).toBe(segments.length);
    for (const segment of segments) expect(segment).toMatch(/^[a-z0-9-]+$/);
  });

  it('cada segmento resuelve a su tema', () => {
    for (const topic of CURRICULUM) {
      for (const segment of [topic.slug, ...topic.aliases]) {
        expect(findTopicBySegment(segment)?.id).toBe(topic.id);
      }
    }
  });

  it('las lecciones tienen id de ruta válido, único y numeración del tema', () => {
    for (const topic of CURRICULUM) {
      const ids = topic.lessons.map((l) => l.id);
      expect(new Set(ids).size, topic.id).toBe(ids.length);
      expect(topic.lessons.length, topic.id).toBeGreaterThan(0);
      topic.lessons.forEach((lesson, i) => {
        expect(lesson.id).toMatch(/^[a-z0-9-]+$/);
        expect(lesson.id).not.toBe('lab');
        expect(EVAL_SEGMENTS as readonly string[]).not.toContain(lesson.id);
        expect(lesson.index).toBe(`${Number(topic.index)}.${i + 1}`);
      });
    }
  });

  it('los prerrequisitos existen y no forman ciclos', () => {
    const byId = new Map(CURRICULUM.map((t) => [t.id, t]));
    for (const topic of CURRICULUM) {
      for (const prereq of topic.prereqs) {
        expect(byId.has(prereq), `${topic.id} → ${prereq}`).toBe(true);
        expect(prereq).not.toBe(topic.id);
      }
    }
    const state = new Map<TopicId, 'open' | 'done'>();
    const visit = (id: TopicId): void => {
      if (state.get(id) === 'done') return;
      expect(state.get(id), `ciclo en ${id}`).not.toBe('open');
      state.set(id, 'open');
      byId.get(id)!.prereqs.forEach(visit);
      state.set(id, 'done');
    };
    CURRICULUM.forEach((t) => visit(t.id));
  });

  it('un tema con laboratorio está activo y los laboratorios no se repiten', () => {
    const labs = CURRICULUM.flatMap((t) => (t.lab ? [t.lab] : []));
    expect(new Set(labs).size).toBe(labs.length);
    for (const topic of CURRICULUM) {
      if (topic.lab) {
        expect(topic.status, topic.id).toBe('active');
        expect(topicForLab(topic.lab).id).toBe(topic.id);
      }
    }
  });

  it('todos los temas están activos (cierre de la Fase 5)', () => {
    for (const topic of CURRICULUM) expect(topic.status, topic.id).toBe('active');
  });

  it('una lección de un tema sin laboratorio solo precarga laboratorios que existen', () => {
    for (const topic of CURRICULUM) {
      if (topic.lab) continue;
      for (const lesson of topic.lessons) {
        if (lesson.lab) expect(() => topicForLab(lesson.lab!.lab), `${topic.id}/${lesson.id}`).not.toThrow();
      }
    }
  });

  it('las lecciones de un tema con laboratorio apuntan a ese laboratorio', () => {
    for (const topic of CURRICULUM) {
      if (!topic.lab) continue;
      for (const lesson of topic.lessons) {
        if (lesson.lab) expect(lesson.lab.lab, `${topic.id}/${lesson.id}`).toBe(topic.lab);
      }
    }
  });

  it('los temas contiguos recorren el currículo en orden', () => {
    expect(adjacentTopics(CURRICULUM[0].id).prev).toBeNull();
    expect(adjacentTopics(CURRICULUM[CURRICULUM.length - 1].id).next).toBeNull();
    for (let i = 1; i < CURRICULUM.length; i++) {
      expect(adjacentTopics(CURRICULUM[i].id).prev?.id).toBe(CURRICULUM[i - 1].id);
      expect(adjacentTopics(CURRICULUM[i - 1].id).next?.id).toBe(CURRICULUM[i].id);
    }
  });
});

describe('currículo: textos', () => {
  for (const lang of ['es', 'en'] as const) {
    it(`${lang}: cada tema y cada lección tienen texto, sin claves sobrantes`, () => {
      const copy = DICTIONARIES[lang].curriculum;
      expect(Object.keys(copy.topics).sort()).toEqual(CURRICULUM.map((t) => t.id).sort());
      for (const topic of CURRICULUM) {
        const t = copy.topics[topic.id];
        expect(t.name.trim(), topic.id).not.toBe('');
        expect(t.goals.length, topic.id).toBeGreaterThan(0);
        const lessons = copy.lessons[topic.id] as Record<string, { title: string; summary: string }>;
        expect(Object.keys(lessons).sort(), topic.id).toEqual(topic.lessons.map((l) => l.id).sort());
        for (const lesson of topic.lessons) {
          expect(lessons[lesson.id].title.trim(), `${topic.id}/${lesson.id}`).not.toBe('');
          expect(lessons[lesson.id].summary.trim(), `${topic.id}/${lesson.id}`).not.toBe('');
        }
      }
    });

    it(`${lang}: hay ficha de laboratorio justo para los temas con laboratorio`, () => {
      const withLab = CURRICULUM.filter((t) => t.lab !== null).map((t) => t.id).sort();
      expect(Object.keys(DICTIONARIES[lang].labs).sort()).toEqual(withLab);
    });
  }

  it('ES y EN tienen el mismo número de objetivos por tema', () => {
    for (const topic of CURRICULUM) {
      expect(DICTIONARIES.en.curriculum.topics[topic.id].goals.length, topic.id).toBe(
        DICTIONARIES.es.curriculum.topics[topic.id].goals.length,
      );
    }
  });
});
