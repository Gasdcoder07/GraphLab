import { findLesson, getTopic, lessonViewSupported, type Topic, type TopicId } from '../data/curriculum';
import type { Messages } from '../i18n';
import type { LessonTheory } from '../i18n/es/lessons';

/* Aparte de `LessonContent.tsx` para que `App` y la home no carguen los componentes de lección. */

/** Teoría de la lección, o `null` si todavía no está escrita en el diccionario. */
export function lessonTheory(t: Messages, topic: Topic, lessonId: string): LessonTheory | null {
  return t.lessons[topic.id]?.[lessonId] ?? null;
}

/** ¿La lección tiene vista propia (teoría escrita y laboratorio que sabe mostrarla)? DESIGN.md XI.6. */
export function hasLessonView(t: Messages, topicId: TopicId, lessonId: string): boolean {
  const topic = getTopic(topicId);
  const lesson = findLesson(topic, lessonId);
  return !!lesson && lessonViewSupported(lesson) && lessonTheory(t, topic, lessonId) !== null;
}
