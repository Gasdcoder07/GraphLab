import { CURRICULUM, type TopicId } from '../../data/curriculum';
import { readStored, writeStored } from '../../prefs/prefs';
import type { QuizResult } from './types';

/*
 * Progreso de las evaluaciones, solo en este navegador (sin backend):
 * `localStorage['dslab.evals'] = { v: 1, topics: { <tema>: TopicProgress } }`.
 */

export const EVALS_STORAGE_KEY = 'dslab.evals';
const VERSION = 1;

export interface TopicProgress {
  /** Mejor porcentaje (0–100). */
  best: number;
  attempts: number;
  /** Fecha ISO del primer aprobado, o `null`. */
  passedAt: string | null;
}

export type EvalProgress = Partial<Record<TopicId, TopicProgress>>;

const TOPIC_IDS = new Set<string>(CURRICULUM.map((t) => t.id));

function validEntry(value: unknown): value is TopicProgress {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.best === 'number' &&
    v.best >= 0 &&
    v.best <= 100 &&
    Number.isInteger(v.attempts) &&
    (v.attempts as number) >= 0 &&
    (v.passedAt === null || typeof v.passedAt === 'string')
  );
}

/** Lectura tolerante: JSON roto, versión desconocida o entradas inválidas se descartan. */
export function parseProgress(raw: string | null): EvalProgress {
  if (!raw) return {};
  try {
    const data = JSON.parse(raw) as { v?: unknown; topics?: unknown };
    if (data?.v !== VERSION || typeof data.topics !== 'object' || data.topics === null) return {};
    const out: EvalProgress = {};
    for (const [id, entry] of Object.entries(data.topics)) {
      if (TOPIC_IDS.has(id) && validEntry(entry)) out[id as TopicId] = { ...entry };
    }
    return out;
  } catch {
    return {};
  }
}

export function serializeProgress(progress: EvalProgress): string {
  return JSON.stringify({ v: VERSION, topics: progress });
}

/** Registra un intento entregado: suma uno, conserva la mejor nota y la fecha del primer aprobado. */
export function recordAttempt(progress: EvalProgress, topic: TopicId, result: QuizResult, now: Date): EvalProgress {
  const prev = progress[topic] ?? { best: 0, attempts: 0, passedAt: null };
  return {
    ...progress,
    [topic]: {
      best: Math.max(prev.best, result.percent),
      attempts: prev.attempts + 1,
      passedAt: prev.passedAt ?? (result.passed ? now.toISOString() : null),
    },
  };
}

export const loadProgress = (): EvalProgress => parseProgress(readStored(EVALS_STORAGE_KEY));

export const saveProgress = (progress: EvalProgress): void => writeStored(EVALS_STORAGE_KEY, serializeProgress(progress));
