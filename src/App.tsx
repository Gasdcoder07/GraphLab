import { Suspense, useEffect } from 'react';
import { routeKey, useHashRoute } from './lib/router';
import { NavMenuProvider, type NavCurrent } from './components/NavMenu';
import {
  EvalPage,
  GraphLab,
  HashLab,
  HeapLab,
  Home,
  LessonView,
  ListLab,
  StackLab,
  TopicPage,
  TreeLab,
  preloadPages,
} from './pages/lazy';
import { hasLessonView } from './lib/lessonView';
import { findLesson, getTopic } from './data/curriculum';
import { useGraphSession } from './state/useGraphSession';
import { useTreeSession } from './state/useTreeSession';
import { useListSession } from './state/useListSession';
import { useHashSession } from './state/useHashSession';
import { useHeapSession } from './state/useHeapSession';
import { useStackSession } from './state/useStackSession';
import { useT } from './prefs/PrefsProvider';

export default function App() {
  const route = useHashRoute();
  const session = useGraphSession();
  /* La sesión de árboles vive aquí para sobrevivir a la navegación, como la de grafos. */
  const treeSession = useTreeSession();
  const listSession = useListSession();
  const hashSession = useHashSession();
  const heapSession = useHeapSession();
  const stackSession = useStackSession();
  const t = useT();

  useEffect(() => preloadPages(), []);

  const key = routeKey(route);
  const lab = route.name === 'lab' ? route.lab : null;
  /* Lección con vista propia (DESIGN.md XI.6); sin ella, su ruta abre el tema con la fila resaltada. */
  const lessonView = route.name === 'lesson' && hasLessonView(t, route.topic, route.lesson);

  /* Arriba al cambiar de página; una lección sin vista desplaza el tema hasta su fila. */
  useEffect(() => {
    if (route.name !== 'lesson' || lessonView) window.scrollTo({ top: 0, left: 0 });
  }, [key]);

  const topicName = route.name === 'home' ? null : t.curriculum.topics[route.topic].name;
  const lessonTitle = (() => {
    if (!lessonView || route.name !== 'lesson') return null;
    const lesson = findLesson(getTopic(route.topic), route.lesson);
    if (!lesson) return null;
    const copy = t.curriculum.lessons[route.topic] as Record<string, { title: string }>;
    return t.titles.lesson(lesson.index, copy[lesson.id].title);
  })();
  useEffect(() => {
    document.title = lab
      ? t.titles[lab]
      : lessonTitle
        ? lessonTitle
        : route.name === 'eval' && topicName
          ? t.titles.eval(topicName)
          : topicName
            ? t.titles.topic(topicName)
          : t.titles.home;
  }, [lab, lessonTitle, topicName, route.name, t]);

  /* El menú de temas vive aquí: su cierre animado sobrevive al cambio de ruta. */
  const current: NavCurrent =
    route.name === 'home' ? { topic: null, lab: false } : { topic: route.topic, lab: route.name === 'lab' };

  return (
    <NavMenuProvider current={current}>
      {/* `.lab` limpia el fondo de la página (base.css): la espera es un liso del color del tema. */}
      <Suspense fallback={<div className="lab min-h-screen bg-hero-ink" />}>
        {lab === 'graph' ? (
          <GraphLab session={session} />
        ) : lab === 'tree' ? (
          <TreeLab session={treeSession} />
        ) : lab === 'list' ? (
          <ListLab session={listSession} />
        ) : lab === 'hash' ? (
          <HashLab session={hashSession} />
        ) : lab === 'heap' ? (
          <HeapLab session={heapSession} />
        ) : lab === 'stack' ? (
          <StackLab session={stackSession} />
        ) : route.name === 'eval' ? (
          /* `key` por tema: cada visita es un intento nuevo. */
          <EvalPage key={key} topic={route.topic} />
        ) : route.name === 'topic' ? (
          <TopicPage topic={route.topic} />
        ) : route.name === 'lesson' && lessonView ? (
          /* `key` por lección: cada visita arranca una sesión nueva con el estado de la lección. */
          <LessonView key={key} topic={route.topic} lesson={route.lesson} />
        ) : route.name === 'lesson' ? (
          <TopicPage topic={route.topic} lesson={route.lesson} />
        ) : (
          <Home />
        )}
      </Suspense>
    </NavMenuProvider>
  );
}
