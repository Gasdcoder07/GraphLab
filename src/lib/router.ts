import { useEffect, useState } from 'react';
import {
  findLesson,
  findTopicBySegment,
  getTopic,
  type LabKind,
  type Topic,
  type TopicId,
} from '../data/curriculum';
import { hasQuiz } from './quiz/topics';
import { smoothScrollTo } from './smoothScroll';

/**
 * Router por hash sin dependencias. Rutas del currículo (ROADMAP.md):
 *
 *   #/                       → home
 *   #/<tema>                 → página del tema
 *   #/<tema>/lab             → laboratorio del tema (si existe)
 *   #/<tema>/<lección>       → lección
 *   #/<tema>/evaluacion      → evaluación teórica (alias `eval`; si el tema tiene banco)
 *
 * `<tema>` acepta el slug o cualquier alias de `data/curriculum.ts`.
 */
export type Route =
  | { name: 'home' }
  | { name: 'lab'; topic: TopicId; lab: LabKind }
  | { name: 'topic'; topic: TopicId }
  | { name: 'lesson'; topic: TopicId; lesson: string }
  | { name: 'eval'; topic: TopicId };

/** Segmentos de la evaluación; ninguna lección puede usarlos como id. */
export const EVAL_SEGMENTS = ['evaluacion', 'eval'] as const;

const HOME_HASH = '#/';

/** Una subruta desconocida (o un lab inexistente) cae en la página del tema. */
function topicRoute(topic: Topic): Route {
  return { name: 'topic', topic: topic.id };
}

export function parseRoute(hash: string): Route {
  const segments = hash
    .replace(/^#/, '')
    .toLowerCase()
    .split('/')
    .filter(Boolean);

  if (segments.length === 0) return { name: 'home' };

  const topic = findTopicBySegment(segments[0]);
  if (!topic) return { name: 'home' };

  const [, sub] = segments;
  if (sub === undefined || segments.length > 2) return topicRoute(topic);

  if (sub === 'lab') {
    return topic.lab ? { name: 'lab', topic: topic.id, lab: topic.lab } : topicRoute(topic);
  }

  if ((EVAL_SEGMENTS as readonly string[]).includes(sub)) {
    return hasQuiz(topic.id) ? { name: 'eval', topic: topic.id } : topicRoute(topic);
  }

  const lesson = findLesson(topic, sub);
  return lesson ? { name: 'lesson', topic: topic.id, lesson: lesson.id } : topicRoute(topic);
}

export function topicHref(id: TopicId): string {
  return `#/${getTopic(id).slug}`;
}

export function labHref(id: TopicId): string {
  return `${topicHref(id)}/lab`;
}

export function lessonHref(id: TopicId, lesson: string): string {
  return `${topicHref(id)}/${lesson}`;
}

export function evalHref(id: TopicId): string {
  return `${topicHref(id)}/${EVAL_SEGMENTS[0]}`;
}

/** Clave estable de la ruta: cambia cuando cambia la página mostrada. */
export function routeKey(route: Route): string {
  switch (route.name) {
    case 'home':
      return 'home';
    case 'lab':
      return `lab:${route.topic}`;
    case 'topic':
      return `topic:${route.topic}`;
    case 'lesson':
      return `lesson:${route.topic}/${route.lesson}`;
    case 'eval':
      return `eval:${route.topic}`;
  }
}

/** Navega a un href producido por `topicHref` / `labHref` / `lessonHref` (o `#/`). */
export function navigate(href: string) {
  window.location.hash = href.startsWith('#') ? href : `#${href}`;
}

export function useHashRoute(): Route {
  const [hash, setHash] = useState(() =>
    typeof window === 'undefined' ? HOME_HASH : window.location.hash,
  );

  useEffect(() => {
    if (!window.location.hash) {
      window.history.replaceState(null, '', HOME_HASH);
    }

    const handleChange = () => setHash(window.location.hash);

    window.addEventListener('hashchange', handleChange);
    return () => window.removeEventListener('hashchange', handleChange);
  }, []);

  return parseRoute(hash);
}

export function scrollToSection(id: string) {
  const section = document.getElementById(id);
  if (section) smoothScrollTo(section);
}

export { HOME_HASH };
