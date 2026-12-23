import { describe, expect, it } from 'vitest';
import { CURRICULUM } from '../data/curriculum';
import { LESSON_REFS } from '../data/lessonRefs';
import { DICTIONARIES } from '../i18n';

const ORDER = CURRICULUM.flatMap((topic) => topic.lessons.map((lesson) => lesson.index));

describe('referencias de las lecciones (DESIGN.md XI.7)', () => {
  for (const topic of CURRICULUM) {
    it(`${topic.id}: una entrada por lección, sin sobrantes`, () => {
      expect(Object.keys(LESSON_REFS[topic.id]).sort()).toEqual(topic.lessons.map((l) => l.id).sort());
    });

    for (const lesson of topic.lessons) {
      it(`${topic.id} ${lesson.index}: conecta con lecciones anteriores y cita fuentes`, () => {
        const refs = LESSON_REFS[topic.id][lesson.id];
        expect(refs).toBeDefined();
        const first = lesson.index === ORDER[0];
        if (!first) expect(refs.builds.length).toBeGreaterThan(0);
        expect(new Set(refs.builds).size).toBe(refs.builds.length);
        for (const index of refs.builds) {
          expect(ORDER, index).toContain(index);
          expect(ORDER.indexOf(index), index).toBeLessThan(ORDER.indexOf(lesson.index));
        }
        for (const lang of ['es', 'en'] as const) {
          const recall = DICTIONARIES[lang].lessons[topic.id]?.[lesson.id]?.recall;
          if (!first) expect(recall?.trim(), lang).toBeTruthy();
        }
        expect(refs.sources.length).toBeGreaterThanOrEqual(2);
        for (const source of refs.sources) {
          expect(source.url).toMatch(/^https:\/\//);
          expect(source.title.trim()).not.toBe('');
          expect(source.by.trim()).not.toBe('');
        }
        expect(new Set(refs.sources.map((s) => `${s.url} ${s.at ?? ''}`)).size).toBe(refs.sources.length);
      });
    }
  }
});
