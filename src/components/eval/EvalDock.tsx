import { HeroArrow } from '../ui/HeroList';
import { lessonHref, topicHref } from '../../lib/router';
import type { Lesson, TopicId } from '../../data/curriculum';
import { useT } from '../../prefs/PrefsProvider';
import { heroIconPill, heroMeta, heroPill, heroPillActive, heroPillNormal } from '../../styles/ui';

/** `id` del formulario de preguntas: el botón «Entregar» del dock queda fuera de él. */
export const EVAL_FORM_ID = 'eval-form';

export type EvalDockState =
  | { kind: 'locked'; lesson: Lesson }
  | { kind: 'start'; leaving: boolean; onContinue: () => void }
  | { kind: 'answering'; answered: number; total: number; missing: number }
  | { kind: 'result'; onRetry: () => void };

/**
 * Barra de acciones fija al pie en móvil (≤620px, DESIGN.md XIV.2): la acción
 * del estado actual y la vuelta al tema siempre a la vista mientras se hace
 * scroll. En escritorio no se muestra (los botones van en línea).
 */
export function EvalDock({ topic, state }: { topic: TopicId; state: EvalDockState }) {
  const tp = useT().quiz.page;
  const primary = `${heroPill} ${heroPillActive} flex-1 min-w-0`;
  return (
    <nav
      aria-label={tp.dock}
      className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-[10px] px-[16px] pt-[12px] pb-[max(12px,env(safe-area-inset-bottom))] bg-[var(--hero-header-bg)] backdrop-blur-[14px] border-t border-hero-line min-[621px]:hidden"
    >
      <a
        href={topicHref(topic)}
        aria-label={tp.toTopic}
        title={tp.toTopic}
        className={`${heroIconPill} ${heroPillNormal} no-underline`}
      >
        <HeroArrow back />
      </a>

      {state.kind === 'locked' && (
        <a href={lessonHref(topic, state.lesson.id)} className={`${primary} no-underline`}>
          {tp.lockedFirst(state.lesson.index)}
          <HeroArrow />
        </a>
      )}

      {state.kind === 'start' && (
        <button type="button" onClick={state.onContinue} disabled={state.leaving} className={primary}>
          {tp.startContinue}
          <HeroArrow />
        </button>
      )}

      {state.kind === 'answering' && (
        <>
          <span className={`${heroMeta} shrink-0`} aria-live="polite">
            {tp.answered(state.answered, state.total)}
          </span>
          <button
            type="submit"
            form={EVAL_FORM_ID}
            disabled={state.missing > 0}
            title={state.missing > 0 ? tp.submitMissing(state.missing) : undefined}
            className={`${primary} disabled:cursor-not-allowed`}
          >
            {tp.submit}
            <HeroArrow />
          </button>
        </>
      )}

      {state.kind === 'result' && (
        <button type="button" onClick={state.onRetry} className={primary}>
          {tp.retry}
          <HeroArrow />
        </button>
      )}
    </nav>
  );
}
