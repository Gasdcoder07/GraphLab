import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { getTopic, type Lesson, type Topic, type TopicId } from '../data/curriculum';
import { EVAL_ALWAYS_UNLOCKED } from '../lib/devFlags';
import { loadSeen, missingLessons } from '../lib/lessonProgress';
import { LabHeader } from '../components/LabHeader';
import { EvalDock, EVAL_FORM_ID, type EvalDockState } from '../components/eval/EvalDock';
import { QuestionCard } from '../components/eval/QuestionCard';
import { StatusPill } from '../components/ui/StatusPill';
import { HeroArrow } from '../components/ui/HeroList';
import { gradeQuiz, PASS_RATIO, unanswered } from '../lib/quiz/grade';
import { loadProgress, recordAttempt, saveProgress, type EvalProgress } from '../lib/quiz/progress';
import { getQuizBank } from '../lib/quiz/registry';
import { buildQuiz, newSeed } from '../lib/quiz/sample';
import type { QuizAnswers, QuizResult } from '../lib/quiz/types';
import { lessonHref, topicHref } from '../lib/router';
import { useT } from '../prefs/PrefsProvider';
import {
  heroBody,
  heroCard,
  heroCardBody,
  heroFocus,
  heroGutter,
  heroHeadline,
  heroLabel,
  heroMeta,
  heroPill,
  heroPillActive,
  heroPillNormal,
} from '../styles/ui';

const PASS_PERCENT = Math.round(PASS_RATIO * 100);

/** Posición en la entrada escalonada (`.eval-stagger`), limitada para que las últimas no esperen demasiado. */
const stagger = (i: number): CSSProperties => ({ '--i': Math.min(i, 8) }) as CSSProperties;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const scrollBehavior = (): ScrollBehavior => (reducedMotion() ? 'auto' : 'smooth');

/**
 * Evaluación teórica de un tema (DESIGN.md Parte XIV): preguntas sorteadas
 * del banco, corrección al entregar y progreso en `localStorage`. Cada visita
 * (y cada «Repetir») usa una semilla nueva. Una sola columna centrada.
 */
export function EvalPage({ topic: topicId }: { topic: TopicId }) {
  const t = useT();
  const tp = t.quiz.page;
  const topic = getTopic(topicId);
  const bank = getQuizBank(topicId);
  const name = t.curriculum.topics[topicId].name;

  const [seed, setSeed] = useState(newSeed);
  const quiz = useMemo(() => (bank ? buildQuiz(bank, seed) : null), [bank, seed]);
  const [answers, setAnswers] = useState<QuizAnswers>(() => quiz?.items.map(() => null) ?? []);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [progress, setProgress] = useState<EvalProgress>(loadProgress);
  /* Bloqueo (DESIGN.md XIV.1): hasta ver todas las lecciones del tema no se muestran las preguntas (salvo en desarrollo). */
  const [pendingLessons] = useState(() => (EVAL_ALWAYS_UNLOCKED ? [] : missingLessons(loadSeen(), topicId)));
  const resultRef = useRef<HTMLElement>(null);
  /* Confirmación previa: las preguntas aparecen tras pulsar «Continuar» (Repetir no la vuelve a pedir). */
  const [started, setStarted] = useState(false);
  /* Salida animada de la confirmación: la comparten su botón y el del dock móvil. */
  const [leaving, setLeaving] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  /* Al entregar, el foco va al resultado (anuncia la nota y evita perderse en la lista). */
  useEffect(() => {
    if (!result) return;
    resultRef.current?.focus({ preventScroll: true });
    resultRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
  }, [result]);

  /* Al empezar, el foco va a la primera pregunta. */
  useEffect(() => {
    if (started) formRef.current?.querySelector<HTMLElement>('input, button')?.focus({ preventScroll: true });
  }, [started]);

  if (!bank || !quiz) return null;

  const total = quiz.items.length;
  const missing = unanswered(answers);
  const saved = progress[topicId];

  const select = (q: number, option: number) =>
    setAnswers((prev) => prev.map((a, i) => (i === q ? option : a)));

  const submit = () => {
    if (missing > 0) return;
    const graded = gradeQuiz(quiz, answers);
    const next = recordAttempt(progress, topicId, graded, new Date());
    saveProgress(next);
    setProgress(next);
    setResult(graded);
  };

  const retry = () => {
    const nextSeed = newSeed();
    setSeed(nextSeed);
    setAnswers(buildQuiz(bank, nextSeed).items.map(() => null));
    setResult(null);
    window.scrollTo({ top: 0, left: 0, behavior: scrollBehavior() });
  };

  const dock: EvalDockState =
    pendingLessons.length > 0
      ? { kind: 'locked', lesson: pendingLessons[0] }
      : !started
        ? { kind: 'start', leaving, onContinue: () => setLeaving(true) }
        : result
          ? { kind: 'result', onRetry: retry }
          : { kind: 'answering', answered: total - missing, total, missing };

  return (
    <div className="lab relative flex flex-col min-h-screen text-hero-text bg-hero-ink">
      <div
        className="absolute inset-x-0 top-0 h-[70vh] bg-[image:var(--hero-bg)] pointer-events-none [mask-image:linear-gradient(to_bottom,#000_40%,transparent)]"
        aria-hidden="true"
      />

      <LabHeader topic={topicId} wordmark={[tp.wordmark, topic.index]} subtitle={name} />

      <main
        className={`relative w-full pt-[clamp(40px,7vh,88px)] pb-[clamp(64px,10vh,120px)] max-[620px]:pb-[calc(96px+env(safe-area-inset-bottom))] ${heroGutter}`}
        aria-label={tp.main(name)}
      >
        <div className="flex flex-col gap-[clamp(28px,4.5vh,48px)] w-full max-w-[820px] mx-auto">
          {/* XIV.2 Cabecera, centrada, con el historial como tira debajo */}
          <section className="eval-stagger flex flex-col items-center text-center">
            <span className={heroLabel} style={stagger(0)}>
              {tp.kicker(topic.index)}
            </span>
            <h2 className={`${heroHeadline} mt-[14px] text-[clamp(40px,5.2vw,80px)]`} style={stagger(1)}>
              {name}
            </h2>
            <p className={`${heroBody} mt-[16px] max-w-[56ch] text-[16px]`} style={stagger(2)}>
              {tp.intro(total, PASS_PERCENT)}
            </p>
            <p className="mt-[10px] mb-0 font-mono text-[11px] leading-[1.6] text-hero-muted" style={stagger(3)}>
              {tp.note}
            </p>
            <div
              className="mt-[22px] inline-flex flex-wrap items-center justify-center gap-x-[14px] gap-y-[8px] px-[16px] py-[10px] rounded-full bg-[var(--hero-block-bg)]"
              style={stagger(4)}
            >
              <span className={heroLabel}>{tp.statsKicker}</span>
              <StatusPill active={!!saved?.passedAt}>{saved?.passedAt ? tp.passedPill : tp.pendingPill}</StatusPill>
              <span className="text-[14px] font-medium text-hero-text">{saved ? tp.best(saved.best) : tp.noAttempts}</span>
              {saved && <span className={heroMeta}>{tp.attempts(saved.attempts)}</span>}
            </div>
          </section>

          {pendingLessons.length > 0 && <LockedNotice topic={topic} pending={pendingLessons} />}

          {pendingLessons.length === 0 && !started && (
            <StartNotice
              topic={topic}
              lessons={quiz.items.map((item) => item.lesson)}
              total={total}
              leaving={leaving}
              onLeave={() => setLeaving(true)}
              onStart={() => setStarted(true)}
            />
          )}

          {/* XIV.4 Resultado */}
          {result && (
            <section
              ref={resultRef}
              tabIndex={-1}
              aria-live="polite"
              className={`${heroCard} ${heroCardBody} eval-pop flex flex-col items-center gap-[14px] text-center outline-none scroll-mt-[96px]`}
            >
              <span className={heroLabel}>{tp.resultKicker}</span>
              <span className={`${heroHeadline} text-[clamp(52px,6vw,84px)] tabular-nums`}>
                {tp.score(result.score, result.total)}
              </span>
              <div className="flex flex-wrap items-center justify-center gap-[10px]">
                <StatusPill active={result.passed}>{result.passed ? tp.passed : tp.failed}</StatusPill>
                <span className={heroMeta}>{tp.percent(result.percent)}</span>
              </div>
              <p className={`${heroBody} max-w-[52ch]`}>
                {result.passed ? tp.passedNote(PASS_PERCENT) : tp.failedNote(PASS_PERCENT)}
              </p>
              <div className="flex flex-wrap justify-center gap-[8px] mt-[4px] max-[620px]:hidden">
                <button type="button" onClick={retry} className={`${heroPill} ${heroPillActive}`}>
                  {tp.retry}
                </button>
                <a href={topicHref(topicId)} className={`${heroPill} ${heroPillNormal} no-underline`}>
                  {tp.toTopic}
                </a>
              </div>
            </section>
          )}

          {/* XIV.3 Preguntas; `key` = semilla para que un intento nuevo vuelva a entrar escalonado */}
          {pendingLessons.length === 0 && started && (
            <form
              key={seed}
              id={EVAL_FORM_ID}
              ref={formRef}
              className="flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <div className="eval-stagger flex flex-col gap-4">
                {quiz.items.map((item, i) => (
                  <div key={`${seed}-${item.id}`} style={stagger(i)}>
                    <QuestionCard
                      topic={topic}
                      item={item}
                      index={i}
                      total={total}
                      selected={answers[i] ?? null}
                      onSelect={(option) => select(i, option)}
                      graded={result !== null}
                    />
                  </div>
                ))}
              </div>

              {!result && (
                <div className="sticky bottom-[16px] z-10 max-[620px]:hidden flex flex-wrap items-center justify-between gap-3 px-[18px] py-[12px] rounded-[16px] bg-[var(--hero-header-bg)] backdrop-blur-[14px] border border-hero-line">
                  <span className={heroMeta} aria-live="polite">
                    {tp.answered(total - missing, total)}
                  </span>
                  <button
                    type="submit"
                    disabled={missing > 0}
                    title={missing > 0 ? tp.submitMissing(missing) : undefined}
                    className={`${heroPill} ${heroPillActive} disabled:cursor-not-allowed`}
                  >
                    {tp.submit}
                    <HeroArrow />
                  </button>
                </div>
              )}
            </form>
          )}

          {result && (
            <a
              href={topicHref(topicId)}
              className={`group self-center inline-flex max-[620px]:hidden items-center gap-[8px] font-mono text-[11px] tracking-[0.08em] uppercase text-hero-secondary no-underline hover:text-hero-text rounded-[4px] ${heroFocus}`}
            >
              <span className="text-hero-accent">
                <HeroArrow back />
              </span>
              {tp.toTopic}
            </a>
          )}
        </div>
      </main>

      <EvalDock topic={topicId} state={dock} />
    </div>
  );
}

/**
 * Confirmación previa: reglas de la evaluación y «Continuar» para empezar.
 * Al continuar la tarjeta sale (`.eval-leave`) y solo al acabar esa animación
 * aparecen las preguntas.
 */
function StartNotice({
  topic,
  lessons,
  total,
  leaving,
  onLeave,
  onStart,
}: {
  topic: Topic;
  lessons: string[];
  total: number;
  leaving: boolean;
  onLeave: () => void;
  onStart: () => void;
}) {
  const t = useT();
  const tp = t.quiz.page;
  const covered = new Set(lessons);
  const indexes = topic.lessons
    .filter((lesson) => covered.has(lesson.id))
    .map((lesson) => lesson.index)
    .join(' · ');
  const rules = [tp.startQuestions(total, indexes), tp.startTypes, tp.startAll, tp.startGrading(PASS_PERCENT), tp.startStorage];
  return (
    <section
      className={`${heroCard} ${leaving ? 'eval-leave' : 'eval-pop'}`}
      aria-labelledby="eval-start"
      onAnimationEnd={(e) => {
        if (leaving && e.target === e.currentTarget) onStart();
      }}
    >
      <div className={`${heroCardBody} flex flex-col gap-[18px]`}>
        <div className="text-center">
          <span className={heroLabel}>{tp.startKicker}</span>
          <h3 id="eval-start" className={`${heroHeadline} mt-[8px] text-[clamp(22px,1.8vw,30px)]`}>
            {tp.startTitle}
          </h3>
        </div>
        <ul className="eval-stagger m-0 p-0 list-none flex flex-col gap-[6px]">
          {rules.map((rule, i) => (
            <li
              key={i}
              style={stagger(i + 2)}
              className="grid grid-cols-[44px_minmax(0,1fr)] items-baseline gap-[12px] px-[14px] py-[10px] rounded-[12px] bg-[var(--hero-block-bg-hover)]"
            >
              <span className="font-mono text-[11px] font-medium tracking-[0.08em] tabular-nums text-hero-muted">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className={`${heroBody} text-[14px]`}>{rule}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center justify-center gap-[8px] max-[620px]:hidden">
          <button
            type="button"
            onClick={onLeave}
            disabled={leaving}
            className={`${heroPill} ${heroPillActive}`}
          >
            {tp.startContinue}
            <HeroArrow />
          </button>
          <a href={topicHref(topic.id)} className={`${heroPill} ${heroPillNormal} no-underline`}>
            {tp.toTopic}
          </a>
        </div>
      </div>
    </section>
  );
}

/** Evaluación bloqueada: lecciones que faltan por ver, con enlace a cada una. */
function LockedNotice({ topic, pending }: { topic: Topic; pending: Lesson[] }) {
  const t = useT();
  const tp = t.quiz.page;
  const titles = t.curriculum.lessons[topic.id] as Record<string, { title: string }>;
  return (
    <section className={`${heroCard} eval-pop`} aria-labelledby="eval-locked">
      <div className={`${heroCardBody} flex flex-col gap-[16px]`}>
        <div className="text-center">
          <span className={heroLabel}>{tp.lockedKicker}</span>
          <h3 id="eval-locked" className={`${heroHeadline} mt-[8px] text-[clamp(20px,1.6vw,26px)]`}>
            {tp.lockedTitle}
          </h3>
        </div>
        <p className={`${heroBody} text-center`}>{tp.lockedBody(pending.length, topic.lessons.length)}</p>
        <ul className="m-0 p-0 list-none flex flex-col gap-[6px]">
          {pending.map((lesson) => (
            <li key={lesson.id}>
              <a
                href={lessonHref(topic.id, lesson.id)}
                className={`group grid grid-cols-[44px_minmax(0,1fr)_16px] items-center gap-[12px] min-h-[44px] px-[14px] py-[10px] rounded-[12px] no-underline bg-[var(--hero-block-bg-hover)] hover:bg-[var(--hero-block-bg-active)] transition-colors duration-150 ease-in-out ${heroFocus}`}
              >
                <span className="font-mono text-[11px] font-medium tracking-[0.08em] tabular-nums text-hero-muted">
                  {lesson.index}
                </span>
                <span className="text-[14px] font-medium text-hero-text">{titles[lesson.id].title}</span>
                <span className="text-hero-accent transition-transform duration-150 ease-in-out group-hover:translate-x-[2px]">
                  <HeroArrow />
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className="flex flex-col items-center gap-[10px]">
          <a
            href={lessonHref(topic.id, pending[0].id)}
            className={`${heroPill} ${heroPillActive} no-underline max-[620px]:hidden`}
          >
            {tp.lockedFirst(pending[0].index)}
            <HeroArrow />
          </a>
          <span className="font-mono text-[11px] leading-[1.6] text-hero-muted text-center">{tp.lockedNote}</span>
        </div>
      </div>
    </section>
  );
}
