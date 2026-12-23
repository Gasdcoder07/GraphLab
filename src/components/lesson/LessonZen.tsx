import { useCallback, useEffect, useRef, useState } from 'react';
import type { Lesson, Topic } from '../../data/curriculum';
import type { LessonTheory } from '../../i18n/es/lessons';
import { useT } from '../../prefs/PrefsProvider';
import { Icon } from '../ui/Icon';
import {
  heroBody,
  heroCard,
  heroCardBody,
  heroCardHead,
  heroCardTitle,
  heroLabel,
  heroIconPillSm,
  heroPillNormal,
} from '../../styles/ui';

/** Botón redondo solo icono de la vista zen (expandir / cerrar); nombre en `aria-label`. */
const ROUND = `${heroIconPillSm} ${heroPillNormal}`;
import { LessonNav, lessonTitle, RichText, TheorySections, TryItList } from './LessonContent';
import { LessonRecall, LessonSources } from './LessonRefs';

/** Icono de expandir: cuatro esquinas hacia fuera. */
function ExpandIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M1 4.5V1h3.5M7.5 1H11v3.5M11 7.5V11H7.5M4.5 11H1V7.5" />
    </svg>
  );
}

/** Botón `Expandir` de la tarjeta de teoría: abre la vista zen (DESIGN.md XI.6). */
export function LessonZenButton({ onOpen }: { onOpen: () => void }) {
  const zen = useT().topic.lesson.zen;
  return (
    <button
      type="button"
      className={ROUND}
      onClick={onOpen}
      aria-label={zen.open}
      title={zen.openTitle}
      aria-haspopup="dialog"
    >
      <ExpandIcon />
    </button>
  );
}

interface LessonZenDialogProps {
  open: boolean;
  onClose: () => void;
  topic: Topic;
  lesson: Lesson;
  theory: LessonTheory;
  /** Marca del laboratorio precargado (`LISTA/LAB`), si lo hay. */
  labMark?: string;
}

/**
 * Vista zen de la lección: modal centrado con el resto de la página difuminado
 * bajo una capa negra translúcida. Clic fuera, Esc o `Cerrar` la cierran.
 */
export function LessonZenDialog({ open, onClose, topic, lesson, theory, labMark }: LessonZenDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const t = useT();
  const tl = t.topic.lesson;
  const title = lessonTitle(t, topic, lesson);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);

  /** Cierre animado: marca `data-closing` y cierra al acabar la salida (inmediato con movimiento reducido). */
  const requestClose = useCallback(() => {
    if (closeTimer.current !== undefined) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onClose();
      return;
    }
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = undefined;
      setClosing(false);
      onClose();
    }, 200);
  }, [onClose]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="lesson-zen-title"
      className="lesson-zen m-auto p-0 border-0 bg-transparent text-hero-text w-[min(820px,calc(100vw-32px))] max-w-none max-h-[calc(100dvh-48px)] overflow-visible"
      data-closing={closing ? '' : undefined}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      {open && (
        <section className="lesson-zen-card rounded-[16px] bg-hero-ink shadow-[var(--zen-shadow)]">
          <div className={`${heroCard} flex flex-col max-h-[calc(100dvh-48px)]`}>
            <div className={heroCardHead}>
              <div className="min-w-0">
                <span className={heroLabel}>
                  {tl.kicker(lesson.index)}
                  {labMark ? ` · ${labMark}` : ''}
                </span>
                <h2 id="lesson-zen-title" className={heroCardTitle}>
                  {title}
                </h2>
              </div>
              <button type="button" className={ROUND} onClick={requestClose} aria-label={tl.zen.close} title={tl.zen.closeTitle}>
                <Icon name="x" size={16} />
              </button>
            </div>
            <div className={`${heroCardBody} overflow-auto`}>
              <div className="lesson-zen-body flex flex-col gap-[28px] max-w-[68ch] mx-auto py-[8px]">
                <p className={`${heroBody} text-[16px] text-hero-text`}>
                  <RichText text={theory.lead} />
                </p>
                <LessonRecall topic={topic} lesson={lesson} theory={theory} />
                <TheorySections sections={theory.sections} />
                {theory.tryIt.length > 0 && (
                  <section className="flex flex-col gap-[12px] pt-[20px] border-t border-hero-line" aria-labelledby="lesson-zen-try">
                    <span className={heroLabel}>{tl.tryKicker}</span>
                    <h3 id="lesson-zen-try" className={`${heroCardTitle} mt-0`}>
                      {tl.tryTitle}
                    </h3>
                    <TryItList items={theory.tryIt} />
                  </section>
                )}
                <LessonSources topic={topic} lesson={lesson} />
                <div className="pt-[20px] border-t border-hero-line">
                  <LessonNav topic={topic} lesson={lesson} />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </dialog>
  );
}
