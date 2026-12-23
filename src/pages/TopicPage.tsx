import { useEffect, useRef, useState } from 'react';
import { adjacentTopics, getTopic, isLabTopic, type Topic, type TopicId } from '../data/curriculum';
import { evalHref, labHref, lessonHref, topicHref } from '../lib/router';
import { getQuizBank } from '../lib/quiz/registry';
import { QUIZ_SIZE } from '../lib/quiz/sample';
import { loadProgress } from '../lib/quiz/progress';
import { loadSeen, missingLessons } from '../lib/lessonProgress';
import { EVAL_ALWAYS_UNLOCKED } from '../lib/devFlags';
import { hasLessonView } from '../lib/lessonView';
import { JumpToPager } from '../components/lesson/JumpToPager';
import { LabHeader } from '../components/LabHeader';
import { StatusPill } from '../components/ui/StatusPill';
import { HeroArrow, NumberedList } from '../components/ui/HeroList';
import { useT } from '../prefs/PrefsProvider';
import {
  heroAccentIndex,
  heroAccentIndexOn,
  heroBody,
  heroCard,
  heroCardBody,
  heroCardHead,
  heroCardTitle,
  heroFocus,
  heroGutter,
  heroHeadline,
  heroInset,
  heroLabel,
  heroMeta,
  heroPill,
  pagerNext,
  pagerNextArrow,
  pagerNextLayout,
  pagerQuiet,
  heroPillActive,
} from '../styles/ui';

interface TopicPageProps {
  topic: TopicId;
  /** Lección resaltada cuando se llega por `#/<tema>/<lección>` y la lección todavía no tiene vista (XI.6). */
  lesson?: string;
}

const lessonAnchor = (id: string) => `leccion-${id}`;

/** Fila de lista en registro hero: índice mono · contenido · extra (patrón del selector de la home). */
const ROW = 'grid grid-cols-[44px_minmax(0,1fr)_auto] items-start gap-[14px] px-[18px] py-[14px] rounded-[14px]';

/** Chip mono con borde de la fila de lección (`LAB`, `PRÓXIMA`). */
const CHIP =
  'inline-flex items-center h-[22px] px-[8px] rounded-full border border-hero-line font-mono text-[10px] tracking-[0.12em] text-hero-muted whitespace-nowrap';

/** Página de tema (DESIGN.md Parte XI): cabecera, objetivos, prerrequisitos, lecciones y laboratorio. */
export function TopicPage({ topic: topicId, lesson }: TopicPageProps) {
  const t = useT();
  const topic = getTopic(topicId);
  const copy = t.curriculum.topics[topic.id];
  const lessons = t.curriculum.lessons[topic.id] as Record<string, { title: string; summary: string }>;
  const { prev, next } = adjacentTopics(topic.id);
  const pagerRef = useRef<HTMLElement>(null);

  /* Al llegar por una ruta de lección, lleva esa fila a la vista. */
  useEffect(() => {
    if (!lesson) return;
    document.getElementById(lessonAnchor(lesson))?.scrollIntoView({ block: 'center' });
  }, [topicId, lesson]);

  return (
    <div className="lab relative flex flex-col min-h-screen text-hero-text bg-hero-ink">
      <div
        className="absolute inset-x-0 top-0 h-[70vh] bg-[image:var(--hero-bg)] pointer-events-none [mask-image:linear-gradient(to_bottom,#000_40%,transparent)]"
        aria-hidden="true"
      />

      <LabHeader wordmark={[t.wordmarks.topic, topic.index]} subtitle={copy.name} />

      <main
        key={`main-${topic.id}`}
        className={`relative flex flex-col gap-[clamp(40px,6vh,72px)] w-full max-w-[1640px] mx-auto pt-[clamp(40px,7vh,88px)] pb-[clamp(64px,10vh,120px)] animate-lab-swap ${heroGutter}`}
        aria-label={t.topic.main(copy.name)}
      >
        {/* XI.2 Cabecera del tema */}
        <section className="grid grid-cols-[minmax(0,1fr)_minmax(0,336px)] items-end gap-6 max-[980px]:grid-cols-1">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-[12px]">
              <span className={heroLabel}>
                {t.topic.kicker(topic.index)} · {t.topic.lessonsCount(topic.lessons.length)}
              </span>
              <StatusPill active={topic.status === 'active'}>{t.status[topic.status]}</StatusPill>
            </div>
            <h2 className={`${heroHeadline} mt-[14px] text-[clamp(44px,6.4vw,96px)]`}>{copy.name}</h2>
            <p className={`${heroBody} mt-[16px] max-w-[56ch] text-[16px]`}>{copy.summary}</p>
          </div>
          <div className="flex flex-wrap items-center gap-[10px] max-[980px]:order-last">
            {isLabTopic(topic) ? (
              <a href={labHref(topic.id)} className={`${heroPill} ${heroPillActive} no-underline`}>
                {t.topic.lab.open}
                <span aria-hidden="true">→</span>
              </a>
            ) : (
              <p className="m-0 font-mono text-[11px] leading-[1.6] text-hero-muted">
                {topic.status === 'design' ? t.topic.lab.designNote : t.topic.lab.theoryNote}
              </p>
            )}
          </div>
        </section>

        <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-start gap-4 max-[980px]:grid-cols-1 max-[620px]:gap-3">
          {/* XI.3 Índice de lecciones */}
          <section className={heroCard} aria-labelledby="topic-lessons">
            <div className={heroCardHead}>
              <div>
                <span className={heroLabel}>01 / {t.topic.lessons.kicker}</span>
                <h3 id="topic-lessons" className={heroCardTitle}>
                  {t.topic.lessons.title}
                </h3>
              </div>
              <span className={heroMeta}>{t.topic.lessonsCount(topic.lessons.length)}</span>
            </div>
            <div className={heroCardBody}>
              <ol className="m-0 p-0 list-none flex flex-col gap-[6px]">
                {topic.lessons.map((item) => {
                  const current = item.id === lesson;
                  const ready = hasLessonView(t, topic.id, item.id);
                  const copy = lessons[item.id];
                  const body = (
                    <>
                      <span
                        className={`font-mono text-[11px] leading-[22px] font-medium tracking-[0.08em] tabular-nums ${heroAccentIndex} ${
                          current ? heroAccentIndexOn : ready ? 'text-hero-muted' : 'text-hero-faint'
                        }`}
                      >
                        {item.index}
                      </span>
                      <span className="flex flex-col gap-[3px] min-w-0">
                        <span className="text-[15px] leading-[22px] font-medium tracking-[-0.01em] text-hero-text">
                          {copy.title}
                        </span>
                        <span className="text-[13px] leading-[1.5] text-hero-secondary">{copy.summary}</span>
                      </span>
                      <span className="flex items-center gap-[8px] h-[22px]">
                        {item.lab && (
                          <span className={CHIP} title={t.topic.lessons.guidedTitle}>
                            {t.topic.lessons.guided}
                          </span>
                        )}
                        {ready ? (
                          <span className="text-hero-accent transition-transform duration-150 ease-in-out group-hover:translate-x-[2px]">
                            <HeroArrow />
                          </span>
                        ) : (
                          <span className={CHIP} title={t.topic.lessons.soonTitle}>
                            {t.topic.lessons.soon}
                          </span>
                        )}
                      </span>
                    </>
                  );
                  return (
                    <li key={item.id} id={lessonAnchor(item.id)} className="scroll-mt-32">
                      {ready ? (
                        <a
                          href={lessonHref(topic.id, item.id)}
                          aria-label={t.topic.lessons.open(item.index, copy.title)}
                          className={`${ROW} group no-underline bg-[var(--hero-block-bg-hover)] hover:bg-[var(--hero-block-bg-active)] transition-colors duration-150 ease-in-out ${heroFocus}`}
                        >
                          {body}
                        </a>
                      ) : (
                        <div
                          aria-current={current ? 'true' : undefined}
                          className={`${ROW} ${current ? 'bg-[var(--hero-block-bg-active)]' : 'bg-[var(--hero-block-bg-hover)]'}`}
                        >
                          {body}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
              <EvalRow topic={topic} />
              <p className={`${heroInset} mt-[14px] mb-0 px-[16px] py-[12px] font-mono text-[11px] leading-[1.6] text-hero-muted`}>
                {topic.lessons.every((item) => hasLessonView(t, topic.id, item.id))
                  ? t.topic.lessons.noteReady
                  : t.topic.lessons.note}
              </p>
            </div>
          </section>

          <div className="flex flex-col gap-4 max-[620px]:gap-3">
            <GoalsCard topic={topic} />
            <PrereqsCard topic={topic} />
            <LabCard topic={topic} />
          </div>
        </div>

        {/* XI.4 Paginador de temas */}
        <nav
          ref={pagerRef}
          className="grid grid-cols-2 gap-4 pt-[24px] border-t border-hero-line max-[620px]:grid-cols-1 max-[620px]:gap-3"
          aria-label={t.topic.pager.label}
        >
          {prev ? <PagerLink topic={prev} label={t.topic.pager.prev} direction="prev" /> : <span />}
          {next ? <PagerLink topic={next} label={t.topic.pager.next} direction="next" /> : <span />}
        </nav>
      </main>

      <JumpToPager key={`jump-${topic.id}`} targetRef={pagerRef} title={t.topic.jump.topicTitle} />
    </div>
  );
}

/** Fila de la evaluación teórica tras la última lección (DESIGN.md XIV.1), con el progreso guardado. */
function EvalRow({ topic }: { topic: Topic }) {
  const t = useT();
  const bank = getQuizBank(topic.id);
  const [saved] = useState(() => loadProgress()[topic.id]);
  const [pending] = useState(() => (EVAL_ALWAYS_UNLOCKED ? [] : missingLessons(loadSeen(), topic.id)));
  if (!bank) return null;
  const locked = pending.length > 0;
  const te = t.quiz.entry;
  const tp = t.quiz.page;
  return (
    <a
      href={evalHref(topic.id)}
      aria-label={te.open}
      className={`${ROW} group mt-[6px] no-underline border border-hero-line bg-transparent hover:bg-[var(--hero-block-bg-hover)] transition-colors duration-150 ease-in-out ${heroFocus}`}
    >
      <span className="font-mono text-[11px] leading-[22px] font-medium tracking-[0.08em] text-hero-muted">{te.index}</span>
      <span className="flex flex-col gap-[3px] min-w-0">
        <span className="text-[15px] leading-[22px] font-medium tracking-[-0.01em] text-hero-text">{te.title}</span>
        <span className="text-[13px] leading-[1.5] text-hero-secondary">
          {locked
            ? te.lockedSummary(pending.map((l) => l.index))
            : te.summary(Math.min(QUIZ_SIZE, bank.questions.length))}
          {saved && ` · ${tp.best(saved.best)}`}
        </span>
      </span>
      <span className="flex items-center gap-[8px] h-[22px]">
        <StatusPill active={!!saved?.passedAt}>
          {saved?.passedAt ? tp.passedPill : locked ? te.lockedPill : tp.pendingPill}
        </StatusPill>
        <span className="text-hero-accent transition-transform duration-150 ease-in-out group-hover:translate-x-[2px]">
          <HeroArrow />
        </span>
      </span>
    </a>
  );
}

function CardHead({ index, title, meta }: { index: string; title: string; meta?: string }) {
  return (
    <div className={heroCardHead}>
      <div>
        <span className={heroLabel}>{index}</span>
        <h3 className={heroCardTitle}>{title}</h3>
      </div>
      {meta && <span className={heroMeta}>{meta}</span>}
    </div>
  );
}

function GoalsCard({ topic }: { topic: Topic }) {
  const t = useT();
  return (
    <section className={heroCard}>
      <CardHead index={`02 / ${t.topic.goalsKicker}`} title={t.topic.goals} />
      <div className={heroCardBody}>
        <NumberedList items={t.curriculum.topics[topic.id].goals} />
      </div>
    </section>
  );
}

function PrereqsCard({ topic }: { topic: Topic }) {
  const t = useT();
  return (
    <section className={heroCard}>
      <CardHead index={`03 / ${t.topic.prereqsKicker}`} title={t.topic.prereqs} />
      <div className={heroCardBody}>
        {topic.prereqs.length === 0 ? (
          <p className={`${heroBody} text-[13px] text-hero-tertiary`}>{t.topic.noPrereqs}</p>
        ) : (
          <ul className="m-0 p-0 list-none flex flex-col gap-[6px]">
            {topic.prereqs.map((id) => {
              const prereq = getTopic(id);
              return (
                <li key={id}>
                  <a
                    href={topicHref(id)}
                    className={`group grid grid-cols-[32px_minmax(0,1fr)_auto_16px] items-center gap-[12px] px-[14px] py-[10px] rounded-[12px] no-underline bg-[var(--hero-block-bg-hover)] hover:bg-[var(--hero-block-bg-active)] transition-colors duration-150 ease-in-out max-[620px]:min-h-[44px] ${heroFocus}`}
                  >
                    <span className="font-mono text-[11px] font-medium tracking-[0.08em] tabular-nums text-hero-faint">
                      {prereq.index}
                    </span>
                    <span className="text-[14px] font-medium text-hero-text">{t.curriculum.topics[id].name}</span>
                    <StatusPill active={prereq.status === 'active'}>{t.status[prereq.status]}</StatusPill>
                    <span className="text-hero-accent transition-transform duration-150 ease-in-out group-hover:translate-x-[2px]">
                      <HeroArrow />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

function LabCard({ topic }: { topic: Topic }) {
  const t = useT();
  if (!isLabTopic(topic)) {
    return (
      <section className={heroCard}>
        <CardHead
          index={`04 / ${t.topic.lab.kicker}`}
          title={topic.status === 'design' ? t.topic.lab.designTitle : t.topic.lab.theoryTitle}
        />
        <div className={heroCardBody}>
          <p className={`${heroBody} text-[13px] text-hero-tertiary`}>
            {topic.status === 'design' ? t.topic.lab.designNote : t.topic.lab.theoryNote}
          </p>
        </div>
      </section>
    );
  }
  const lab = t.labs[topic.id];
  return (
    <section className={heroCard}>
      <CardHead index={`04 / ${t.topic.lab.kicker}`} title={t.wordmarks[topic.lab].join('/')} meta={lab.domain} />
      <div className={`${heroCardBody} flex flex-col gap-[18px]`}>
        <p className={heroBody}>{lab.detail}</p>
        <div className="pt-[16px] border-t border-hero-line">
          <span className="block mb-[10px] font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-hero-faint">
            {t.topic.lab.features}
          </span>
          <NumberedList items={lab.features} />
        </div>
        <a href={labHref(topic.id)} className={`${heroPill} ${heroPillActive} self-start no-underline`}>
          {t.topic.lab.open}
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}

function PagerLink({ topic, label, direction }: { topic: Topic; label: string; direction: 'prev' | 'next' }) {
  const t = useT();
  const name = t.curriculum.topics[topic.id].name;
  if (direction === 'next') {
    return (
      <a
        href={topicHref(topic.id)}
        className={`group ${pagerNext} ${pagerNextLayout} px-[20px] py-[16px] rounded-[16px] no-underline ${heroFocus}`}
      >
        <span className="flex flex-col gap-[6px] items-end max-[620px]:items-start">
          <span className={heroMeta}>
            {label} · {topic.index}
          </span>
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
      href={topicHref(topic.id)}
      className={`group flex flex-col gap-[6px] items-start px-[20px] py-[16px] rounded-[16px] no-underline ${pagerQuiet} ${heroFocus}`}
    >
      <span className={`${heroMeta} flex items-center gap-[6px]`}>
        <span className="text-hero-accent transition-transform duration-150 ease-in-out group-hover:-translate-x-[2px]">
          <HeroArrow back />
        </span>
        {label} · {topic.index}
      </span>
      <span className="text-[16px] font-medium tracking-[-0.01em] text-hero-text">{name}</span>
    </a>
  );
}
