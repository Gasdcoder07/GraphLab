import { Fragment, memo, useRef, useState, type Ref } from 'react';
import {
  adjacentLessons,
  freeLabTopic,
  isLabTopic,
  type Lesson,
  type Topic,
} from '../../data/curriculum';
import type { LessonTheory, TheorySection } from '../../i18n/es/lessons';
import type { Messages } from '../../i18n';
import { evalHref, labHref, lessonHref, topicHref } from '../../lib/router';
import { hasQuiz } from '../../lib/quiz/topics';
import { useT } from '../../prefs/PrefsProvider';
import { HeroArrow } from '../ui/HeroList';
import { Icon } from '../ui/Icon';
import { LessonZenButton, LessonZenDialog } from './LessonZen';
import { JumpToPager } from './JumpToPager';
import { LessonRecall, LessonSources } from './LessonRefs';
import {
  heroBody,
  heroCard,
  heroCardBody,
  heroCardHead,
  heroCardTitle,
  heroFocus,
  heroInset,
  heroLabel,
  heroMeta,
  heroPill,
  heroPillGhost,
  heroPillNormal,
} from '../../styles/ui';

/** Texto con `código` en línea: los tramos entre comillas invertidas van en mono. */
export function RichText({ text }: { text: string }) {
  const parts = text.split('`');
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          /* Fragmentos cortos (`|V|`, `deg(v)`) no se parten; los largos (conjuntos de aristas) sí, o
             desbordarían la columna en móvil y ensancharían la página. */
          <code
            key={i}
            className={`font-mono text-[0.88em] text-hero-text ${
              part.length > 24 ? '[overflow-wrap:anywhere]' : 'whitespace-nowrap'
            }`}
          >
            {part}
          </code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

const sectionTitleBase = 'm-0 font-mono text-[11px] font-medium tracking-[0.16em] uppercase';
export const sectionTitle = `${sectionTitleBase} text-hero-secondary`;

/**
 * Línea de código que parte con sangría francesa: en la columna estrecha la
 * continuación queda dos caracteres más adentro que su línea, sin scroll horizontal.
 */
function CodeLine({ line }: { line: string }) {
  const hang = line.length - line.trimStart().length + 2;
  return (
    <span
      className="block min-h-[1.7em] whitespace-pre-wrap [overflow-wrap:anywhere]"
      style={{ paddingLeft: `${hang}ch`, textIndent: `-${hang}ch` }}
    >
      {line}
    </span>
  );
}

/** Cuerpo de una sección: párrafos, código y tabla. */
function SectionBody({ section }: { section: TheorySection }) {
  /* Dos columnas caben en la columna de teoría partiendo línea; con más, scroll propio. */
  const twoColumns = section.table?.head.length === 2;
  return (
    <>
      {section.body?.map((paragraph) => (
        <p key={paragraph} className={heroBody}>
          <RichText text={paragraph} />
        </p>
      ))}
      {section.code && (
        <pre
          className={`${heroInset} m-0 px-[14px] py-[12px] font-mono text-[12px] leading-[1.7] text-hero-text`}
        >
          <code>
            {section.code.map((line, i) => (
              <CodeLine key={i} line={line} />
            ))}
          </code>
        </pre>
      )}
      {section.table && (
        <div className={`${heroInset} overflow-x-auto`}>
          <table
            className={`w-full ${twoColumns ? '' : 'min-w-[520px]'} border-collapse font-mono text-[12px] leading-[1.5]`}
          >
            <thead>
              <tr>
                {section.table.head.map((cell) => (
                  <th
                    key={cell}
                    scope="col"
                    className="px-[14px] py-[10px] text-left text-[11px] font-medium tracking-[0.12em] uppercase text-hero-secondary border-b border-hero-line"
                  >
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.table.rows.map((row, r) => (
                <tr key={r} className="border-b border-hero-line last:border-b-0">
                  {row.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row" className="px-[14px] py-[9px] text-left font-normal text-hero-secondary">
                        {cell}
                      </th>
                    ) : (
                      <td key={i} className={`px-[14px] py-[9px] text-hero-text tabular-nums ${twoColumns ? '' : 'whitespace-nowrap'}`}>
                        {cell}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function Section({ section }: { section: TheorySection }) {
  return (
    <section className="flex flex-col gap-[10px]">
      <h4 className={sectionTitle}>{section.title}</h4>
      <SectionBody section={section} />
    </section>
  );
}

/** Sección plegable (columna de teoría del laboratorio): `<details>` nativo, título como control. */
function CollapsibleSection({ section, defaultOpen }: { section: TheorySection; defaultOpen: boolean }) {
  const t = useT();
  return (
    <details open={defaultOpen} className="group border-t border-hero-line">
      <summary
        title={t.topic.lesson.sectionToggle}
        className={`flex items-center justify-between gap-[12px] min-h-[40px] py-[8px] list-none cursor-pointer [&::-webkit-details-marker]:hidden text-hero-secondary hover:text-hero-text transition-colors duration-150 ${heroFocus}`}
      >
        <h4 className={sectionTitleBase}>{section.title}</h4>
        <span className="shrink-0 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none">
          <Icon name="chevron" size={14} />
        </span>
      </summary>
      <div className="flex flex-col gap-[10px] pt-[4px] pb-[14px]">
        <SectionBody section={section} />
      </div>
    </details>
  );
}

/** Secciones de teoría: subtítulo mono, párrafos, código y tablas (DESIGN.md XI.6). */
export function TheorySections({ sections, collapsible = false }: { sections: TheorySection[]; collapsible?: boolean }) {
  if (collapsible) {
    return (
      <div className="flex flex-col border-b border-hero-line">
        {sections.map((section, i) => (
          <CollapsibleSection key={section.title} section={section} defaultOpen={i === 0} />
        ))}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-[22px]">
      {sections.map((section) => (
        <Section key={section.title} section={section} />
      ))}
    </div>
  );
}

interface LessonNavProps {
  topic: Topic;
  lesson: Lesson;
  ref?: Ref<HTMLElement>;
}

/** Lecciones anterior y siguiente (en los extremos, el tema) y acceso al laboratorio libre. */
export function LessonNav({ topic, lesson, ref }: LessonNavProps) {
  const t = useT();
  const tl = t.topic.lesson;
  const { prev, next } = adjacentLessons(topic, lesson.id);
  const freeLab = freeLabTopic(topic, lesson);
  const pill = `${heroPill} ${heroPillNormal} no-underline`;
  return (
    <nav ref={ref} className="flex flex-wrap items-center gap-[8px]" aria-label={tl.nav}>
      {prev ? (
        <a href={lessonHref(topic.id, prev.id)} className={pill} title={lessonTitle(t, topic, prev)}>
          <span className="text-hero-accent">
            <HeroArrow back />
          </span>
          {tl.prev} · {prev.index}
        </a>
      ) : (
        <a href={topicHref(topic.id)} className={pill}>
          <span className="text-hero-accent">
            <HeroArrow back />
          </span>
          {tl.toTopic}
        </a>
      )}
      {next ? (
        <a href={lessonHref(topic.id, next.id)} className={pill} title={lessonTitle(t, topic, next)}>
          {tl.next} · {next.index}
          <span className="text-hero-accent">
            <HeroArrow />
          </span>
        </a>
      ) : hasQuiz(topic.id) ? (
        /* Tras la última lección, la evaluación teórica del tema (DESIGN.md XIV.1). */
        <a href={evalHref(topic.id)} className={pill} title={t.quiz.entry.open}>
          {t.quiz.entry.pagerLabel}
          <span className="text-hero-accent">
            <HeroArrow />
          </span>
        </a>
      ) : (
        <a href={topicHref(topic.id)} className={pill}>
          {tl.toTopic}
          <span className="text-hero-accent">
            <HeroArrow />
          </span>
        </a>
      )}
      {freeLab && isLabTopic(freeLab) && (
        <a href={labHref(freeLab.id)} className={`${heroPill} ${heroPillGhost} no-underline`} title={tl.openFreeTitle}>
          {tl.openFree}
        </a>
      )}
    </nav>
  );
}

interface LessonPanelProps {
  topic: Topic;
  lesson: Lesson;
  theory: LessonTheory;
  /** Marca del laboratorio precargado (`LISTA/LAB`). */
  labMark: string;
}

/** Columna de teoría de una lección con laboratorio (DESIGN.md XI.6): sustituye al panel de variantes. */
export const LessonPanel = memo(function LessonPanel({ topic, lesson, theory, labMark }: LessonPanelProps) {
  const t = useT();
  const tl = t.topic.lesson;
  const title = lessonTitle(t, topic, lesson);
  const [zen, setZen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  return (
    <>
      <section className={heroCard} aria-labelledby="lesson-title">
        <div className={heroCardHead}>
          <div className="min-w-0">
            <span className={heroLabel}>01 / {tl.theoryKicker}</span>
            <h2 id="lesson-title" className={heroCardTitle}>
              {title}
            </h2>
          </div>
          <div className="flex items-center gap-[10px] shrink-0">
            <LessonZenButton onOpen={() => setZen(true)} />
            <span className={heroMeta}>{lesson.index}</span>
          </div>
        </div>
        <div className={`${heroCardBody} flex flex-col gap-[22px]`}>
          <div className="flex flex-col gap-[8px]">
            <span className={heroMeta}>
              {tl.kicker(lesson.index)} · {labMark}
            </span>
            <p className={`${heroBody} text-hero-text`}>
              <RichText text={theory.lead} />
            </p>
          </div>
          <LessonRecall topic={topic} lesson={lesson} theory={theory} />
          <TheorySections key={lesson.id} sections={theory.sections} collapsible />
          <LessonSources topic={topic} lesson={lesson} />
        </div>
      </section>

      {theory.tryIt.length > 0 && (
        <section className={heroCard} aria-labelledby="lesson-try">
          <div className={heroCardHead}>
            <div>
              <span className={heroLabel}>02 / {tl.tryKicker}</span>
              <h3 id="lesson-try" className={heroCardTitle}>
                {tl.tryTitle}
              </h3>
            </div>
          </div>
          <div className={`${heroCardBody} flex flex-col gap-[16px]`}>
            <TryItList items={theory.tryIt} />
            <p className="m-0 font-mono text-[11px] leading-[1.6] text-hero-muted">{tl.labNote}</p>
          </div>
        </section>
      )}

      <LessonNav ref={navRef} topic={topic} lesson={lesson} />
      <JumpToPager key={lesson.id} targetRef={navRef} title={t.topic.jump.lessonTitle} aboveDock />

      <LessonZenDialog
        open={zen}
        onClose={() => setZen(false)}
        topic={topic}
        lesson={lesson}
        theory={theory}
        labMark={labMark}
      />
    </>
  );
});

/** Pasos sugeridos con `código` en línea. */
export function TryItList({ items }: { items: string[] }) {
  return (
    <ol className="m-0 p-0 list-none flex flex-col gap-[10px]">
      {items.map((item, i) => (
        <li key={item} className="grid grid-cols-[28px_minmax(0,1fr)] text-[14px] leading-[1.5] text-hero-secondary">
          <span className="font-mono text-[11px] leading-[1.9] text-hero-faint tabular-nums">
            {String(i + 1).padStart(2, '0')}
          </span>
          <span className="min-w-0">
            <RichText text={item} />
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Título de la lección en el idioma activo. */
export function lessonTitle(t: Messages, topic: Topic, lesson: Lesson): string {
  const copy = t.curriculum.lessons[topic.id] as Record<string, { title: string }>;
  return copy[lesson.id].title;
}

