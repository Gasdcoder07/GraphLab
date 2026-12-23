import {
  adjacentLessons,
  findLesson,
  getTopic,
  type Lesson,
  type Topic,
  type TopicId,
} from '../data/curriculum';
import type { LessonTheory } from '../i18n/es/lessons';
import { LabHeader } from '../components/LabHeader';
import { lessonTheory } from '../lib/lessonView';
import { lessonTitle, RichText, TheorySections } from '../components/lesson/LessonContent';
import { HeroArrow } from '../components/ui/HeroList';
import { LessonZenButton, LessonZenDialog } from '../components/lesson/LessonZen';
import { LessonRecall, LessonSources } from '../components/lesson/LessonRefs';
import { JumpToPager } from '../components/lesson/JumpToPager';
import { useEffect, useRef, useState } from 'react';
import { recordLessonSeen } from '../lib/lessonProgress';
import { evalHref, lessonHref, topicHref } from '../lib/router';
import { hasQuiz } from '../lib/quiz/topics';
import { useT } from '../prefs/PrefsProvider';
import { useListSession } from '../state/useListSession';
import { useHeapSession } from '../state/useHeapSession';
import { useStackSession } from '../state/useStackSession';
import { useTreeSession } from '../state/useTreeSession';
import { useHashSession } from '../state/useHashSession';
import { GraphLab, HashLab, HeapLab, ListLab, StackLab, TreeLab } from './lazy';
import { useGraphSession } from '../state/useGraphSession';
import {
  heroBody,
  heroCard,
  heroCardBody,
  heroCardHead,
  heroCardTitle,
  heroFocus,
  heroGutter,
  heroHeadline,
  heroLabel,
  heroMeta,
  pagerNext,
  pagerNextArrow,
  pagerNextLayout,
  pagerQuiet,
} from '../styles/ui';

interface LessonViewProps {
  topic: TopicId;
  lesson: string;
}

/**
 * Vista de lección (`#/<tema>/<lección>`). Montada con `key` por lección: cada
 * visita crea una sesión nueva con el estado de la lección, independiente de
 * la del laboratorio libre que vive en App.
 */
export function LessonView({ topic: topicId, lesson: lessonId }: LessonViewProps) {
  const t = useT();
  const topic = getTopic(topicId);
  const lesson = findLesson(topic, lessonId);
  const theory = lessonTheory(t, topic, lessonId);
  const exists = !!lesson && !!theory;

  /* Abrir la lección la cuenta como vista: la evaluación del tema exige todas (DESIGN.md XIV.1). */
  useEffect(() => {
    if (exists) recordLessonSeen(topicId, lessonId);
  }, [exists, topicId, lessonId]);

  if (!lesson || !theory) return null;

  if (lesson.lab?.lab === 'list') {
    return <ListLessonLab topic={topic} lesson={{ ...lesson, lab: lesson.lab }} theory={theory} />;
  }
  if (lesson.lab?.lab === 'stack') {
    return <StackLessonLab topic={topic} lesson={{ ...lesson, lab: lesson.lab }} theory={theory} />;
  }
  if (lesson.lab?.lab === 'heap') {
    return <HeapLessonLab topic={topic} lesson={{ ...lesson, lab: lesson.lab }} theory={theory} />;
  }
  if (lesson.lab?.lab === 'tree') {
    return <TreeLessonLab topic={topic} lesson={{ ...lesson, lab: lesson.lab }} theory={theory} />;
  }
  if (lesson.lab?.lab === 'hash') {
    return <HashLessonLab topic={topic} lesson={{ ...lesson, lab: lesson.lab }} theory={theory} />;
  }
  if (lesson.lab?.lab === 'graph') {
    return <GraphLessonLab topic={topic} lesson={{ ...lesson, lab: lesson.lab }} theory={theory} />;
  }
  return <TheoryLessonPage topic={topic} lesson={lesson} theory={theory} />;
}

function TreeLessonLab({
  topic,
  lesson,
  theory,
}: {
  topic: Topic;
  lesson: Lesson & { lab: Extract<Lesson['lab'], { lab: 'tree' }> };
  theory: LessonTheory;
}) {
  const session = useTreeSession(lesson.lab);
  return <TreeLab session={session} lesson={{ topic, lesson, theory }} />;
}

function HashLessonLab({
  topic,
  lesson,
  theory,
}: {
  topic: Topic;
  lesson: Lesson & { lab: Extract<Lesson['lab'], { lab: 'hash' }> };
  theory: LessonTheory;
}) {
  const session = useHashSession(lesson.lab);
  return <HashLab session={session} lesson={{ topic, lesson, theory }} />;
}

/** El grafo se carga cuando el lienzo informa su tamaño (`useGraphSession` despacha `LOAD_LESSON`). */
function GraphLessonLab({
  topic,
  lesson,
  theory,
}: {
  topic: Topic;
  lesson: Lesson & { lab: Extract<Lesson['lab'], { lab: 'graph' }> };
  theory: LessonTheory;
}) {
  const session = useGraphSession(lesson.lab);
  return <GraphLab session={session} lesson={{ topic, lesson, theory }} />;
}

function StackLessonLab({
  topic,
  lesson,
  theory,
}: {
  topic: Topic;
  lesson: Lesson & { lab: Extract<Lesson['lab'], { lab: 'stack' }> };
  theory: LessonTheory;
}) {
  const session = useStackSession(lesson.lab);
  return <StackLab session={session} lesson={{ topic, lesson, theory }} />;
}

function HeapLessonLab({
  topic,
  lesson,
  theory,
}: {
  topic: Topic;
  lesson: Lesson & { lab: Extract<Lesson['lab'], { lab: 'heap' }> };
  theory: LessonTheory;
}) {
  const session = useHeapSession(lesson.lab);
  return <HeapLab session={session} lesson={{ topic, lesson, theory }} />;
}

function ListLessonLab({
  topic,
  lesson,
  theory,
}: {
  topic: Topic;
  lesson: Lesson & { lab: Extract<Lesson['lab'], { lab: 'list' }> };
  theory: LessonTheory;
}) {
  const session = useListSession(lesson.lab);
  return <ListLab session={session} lesson={{ topic, lesson, theory }} />;
}

/** Lección sin laboratorio (DESIGN.md XI.6): cabecera, teoría y paginador de lecciones. */
function TheoryLessonPage({ topic, lesson, theory }: { topic: Topic; lesson: Lesson; theory: LessonTheory }) {
  const t = useT();
  const tl = t.topic.lesson;
  const title = lessonTitle(t, topic, lesson);
  const { prev, next } = adjacentLessons(topic, lesson.id);
  const [zen, setZen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  return (
    <div className="lab relative flex flex-col min-h-screen text-hero-text bg-hero-ink">
      <div
        className="absolute inset-x-0 top-0 h-[70vh] bg-[image:var(--hero-bg)] pointer-events-none [mask-image:linear-gradient(to_bottom,#000_40%,transparent)]"
        aria-hidden="true"
      />

      <LabHeader topic={topic.id} wordmark={[t.wordmarks.lesson, lesson.index]} subtitle={title} />

      <main
        className={`relative flex flex-col gap-[clamp(32px,5vh,56px)] w-full max-w-[1640px] mx-auto pt-[clamp(40px,7vh,88px)] pb-[clamp(64px,10vh,120px)] animate-lab-swap ${heroGutter}`}
        aria-label={tl.main(lesson.index, title)}
      >
        <section className="w-full max-w-[960px] mx-auto">
          <span className={heroLabel}>
            {tl.kicker(lesson.index)} · {t.topic.kicker(topic.index)}
          </span>
          <h2 className={`${heroHeadline} mt-[14px] text-[clamp(40px,5.2vw,80px)]`}>{title}</h2>
          <p className={`${heroBody} mt-[16px] max-w-[60ch] text-[16px]`}>
            <RichText text={theory.lead} />
          </p>
          <p className="mt-[14px] mb-0 font-mono text-[11px] leading-[1.6] text-hero-muted">{tl.theoryOnly}</p>
        </section>

        <section className={`${heroCard} w-full max-w-[960px] mx-auto`} aria-labelledby="lesson-theory">
          <div className={heroCardHead}>
            <div>
              <span className={heroLabel}>01 / {tl.theoryKicker}</span>
              <h3 id="lesson-theory" className={heroCardTitle}>
                {title}
              </h3>
            </div>
            <div className="flex items-center gap-[10px] shrink-0">
              <LessonZenButton onOpen={() => setZen(true)} />
              <span className={heroMeta}>{lesson.index}</span>
            </div>
          </div>
          <div className={`${heroCardBody} flex flex-col gap-[28px]`}>
            <LessonRecall topic={topic} lesson={lesson} theory={theory} />
            <TheorySections sections={theory.sections} />
            <LessonSources topic={topic} lesson={lesson} />
          </div>
        </section>

        <nav
          ref={navRef}
          className="grid grid-cols-2 gap-4 w-full max-w-[960px] mx-auto pt-[24px] border-t border-hero-line max-[620px]:grid-cols-1 max-[620px]:gap-3"
          aria-label={tl.nav}
        >
          <PagerLink
            href={prev ? lessonHref(topic.id, prev.id) : topicHref(topic.id)}
            label={prev ? `${tl.prev} · ${prev.index}` : tl.toTopic}
            name={prev ? lessonTitle(t, topic, prev) : t.curriculum.topics[topic.id].name}
            direction="prev"
          />
          {next ? (
            <PagerLink
              href={lessonHref(topic.id, next.id)}
              label={`${tl.next} · ${next.index}`}
              name={lessonTitle(t, topic, next)}
              direction="next"
              flow
            />
          ) : hasQuiz(topic.id) ? (
            /* Tras la última lección, la evaluación teórica del tema (DESIGN.md XIV.1). */
            <PagerLink
              href={evalHref(topic.id)}
              label={t.quiz.entry.pagerLabel}
              name={t.quiz.entry.title}
              direction="next"
              flow
            />
          ) : (
            <PagerLink
              href={topicHref(topic.id)}
              label={tl.toTopic}
              name={t.curriculum.topics[topic.id].name}
              direction="next"
            />
          )}
        </nav>
      </main>

      <JumpToPager key={lesson.id} targetRef={navRef} title={t.topic.jump.lessonTitle} />
      <LessonZenDialog open={zen} onClose={() => setZen(false)} topic={topic} lesson={lesson} theory={theory} />
    </div>
  );
}

/** Bloque del paginador (patrón de XI.4). */
function PagerLink({
  href,
  label,
  name,
  direction,
  flow = false,
}: {
  href: string;
  label: string;
  name: string;
  direction: 'prev' | 'next';
  /** Bloque «siguiente» destacado: solo cuando avanza a otra lección, no al volver al tema. */
  flow?: boolean;
}) {
  const next = direction === 'next';
  if (flow) {
    return (
      <a
        href={href}
        className={`group ${pagerNext} ${pagerNextLayout} px-[20px] py-[16px] rounded-[16px] no-underline ${heroFocus}`}
      >
        <span className="flex flex-col gap-[6px] items-end max-[620px]:items-start">
          <span className={heroMeta}>{label}</span>
          <span className="text-[16px] font-medium tracking-[-0.01em] text-hero-text">{name}</span>
        </span>
        <span className={pagerNextArrow}>
          <HeroArrow size={14} />
        </span>
      </a>
    );
  }
  return (
    <a
      href={href}
      className={`group flex flex-col gap-[6px] px-[20px] py-[16px] rounded-[16px] no-underline ${pagerQuiet} ${heroFocus} ${
        next ? 'items-end text-right max-[620px]:items-start max-[620px]:text-left' : 'items-start'
      }`}
    >
      <span className={`${heroMeta} flex items-center gap-[6px]`}>
        <span
          className={`text-hero-accent transition-transform duration-150 ease-in-out ${
            next ? 'order-last group-hover:translate-x-[2px]' : 'group-hover:-translate-x-[2px]'
          }`}
        >
          <HeroArrow back={!next} />
        </span>
        {label}
      </span>
      <span className="text-[16px] font-medium tracking-[-0.01em] text-hero-text">{name}</span>
    </a>
  );
}
