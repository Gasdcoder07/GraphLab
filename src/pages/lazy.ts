import { lazy } from 'react';

/*
 * Páginas en fragmentos aparte: la entrada solo carga la que se visita (GSAP
 * viaja con la home). `preloadPages` trae el resto en reposo, para que navegar
 * siga siendo inmediato.
 */
const loaders = {
  home: () => import('./Home'),
  topic: () => import('./TopicPage'),
  lesson: () => import('./LessonView'),
  eval: () => import('./EvalPage'),
  graph: () => import('./GraphLab'),
  tree: () => import('./TreeLab'),
  list: () => import('./ListLab'),
  hash: () => import('./HashLab'),
  heap: () => import('./HeapLab'),
  stack: () => import('./StackLab'),
};

export const Home = lazy(() => loaders.home().then((m) => ({ default: m.Home })));
export const TopicPage = lazy(() => loaders.topic().then((m) => ({ default: m.TopicPage })));
export const LessonView = lazy(() => loaders.lesson().then((m) => ({ default: m.LessonView })));
export const EvalPage = lazy(() => loaders.eval().then((m) => ({ default: m.EvalPage })));
export const GraphLab = lazy(() => loaders.graph().then((m) => ({ default: m.GraphLab })));
export const TreeLab = lazy(() => loaders.tree().then((m) => ({ default: m.TreeLab })));
export const ListLab = lazy(() => loaders.list().then((m) => ({ default: m.ListLab })));
export const HashLab = lazy(() => loaders.hash().then((m) => ({ default: m.HashLab })));
export const HeapLab = lazy(() => loaders.heap().then((m) => ({ default: m.HeapLab })));
export const StackLab = lazy(() => loaders.stack().then((m) => ({ default: m.StackLab })));

/** Descarga las demás páginas cuando el navegador queda libre. Devuelve la cancelación. */
export function preloadPages(): () => void {
  const run = () => {
    /* Si falla, la página se pedirá de nuevo al visitarla. */
    for (const load of Object.values(loaders)) load().catch(() => undefined);
  };
  if (typeof window.requestIdleCallback !== 'function') {
    const timer = window.setTimeout(run, 3000);
    return () => window.clearTimeout(timer);
  }
  let idle = 0;
  /* Tras la secuencia de entrada de la home. */
  const timer = window.setTimeout(() => {
    idle = window.requestIdleCallback(run);
  }, 3000);
  return () => {
    window.clearTimeout(timer);
    if (idle) window.cancelIdleCallback(idle);
  };
}
