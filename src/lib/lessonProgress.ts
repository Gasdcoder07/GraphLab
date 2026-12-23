import { CURRICULUM, getTopic, type Lesson, type TopicId } from '../data/curriculum';
import { readStored, writeStored } from '../prefs/prefs';

/*
 * Lecciones vistas, solo en este navegador (sin backend). Una lección cuenta
 * como vista al abrir su vista (`LessonView`). La evaluación de un tema exige
 * haberlas visto todas (DESIGN.md XIV.1):
 * `localStorage['dslab.lessons'] = { v: 1, seen: { <tema>: [<id de lección>, …] } }`.
 */

export const LESSONS_STORAGE_KEY = 'dslab.lessons';
const VERSION = 1;

export type SeenLessons = Partial<Record<TopicId, string[]>>;

/** Lectura tolerante: descarta JSON roto, versiones desconocidas, temas y lecciones que no existen. */
export function parseSeen(raw: string | null): SeenLessons {
  if (!raw) return {};
  try {
    const data = JSON.parse(raw) as { v?: unknown; seen?: unknown };
    if (data?.v !== VERSION || typeof data.seen !== 'object' || data.seen === null) return {};
    const out: SeenLessons = {};
    for (const topic of CURRICULUM) {
      const list = (data.seen as Record<string, unknown>)[topic.id];
      if (!Array.isArray(list)) continue;
      const ids = topic.lessons.map((l) => l.id).filter((id) => list.includes(id));
      if (ids.length > 0) out[topic.id] = ids;
    }
    return out;
  } catch {
    return {};
  }
}

export function serializeSeen(seen: SeenLessons): string {
  return JSON.stringify({ v: VERSION, seen });
}

/** Marca una lección como vista (sin duplicados, en el orden del temario). */
export function markSeen(seen: SeenLessons, topicId: TopicId, lessonId: string): SeenLessons {
  const topic = getTopic(topicId);
  const current = seen[topicId] ?? [];
  if (current.includes(lessonId) || !topic.lessons.some((l) => l.id === lessonId)) return seen;
  const next = new Set([...current, lessonId]);
  return { ...seen, [topicId]: topic.lessons.map((l) => l.id).filter((id) => next.has(id)) };
}

/** Lecciones del tema que faltan por ver, en orden de estudio. */
export function missingLessons(seen: SeenLessons, topicId: TopicId): Lesson[] {
  const done = new Set(seen[topicId] ?? []);
  return getTopic(topicId).lessons.filter((l) => !done.has(l.id));
}

export const loadSeen = (): SeenLessons => parseSeen(readStored(LESSONS_STORAGE_KEY));

/** Lee, marca y guarda (vista de lección). */
export function recordLessonSeen(topicId: TopicId, lessonId: string): void {
  const seen = loadSeen();
  const next = markSeen(seen, topicId, lessonId);
  if (next !== seen) writeStored(LESSONS_STORAGE_KEY, serializeSeen(next));
}
