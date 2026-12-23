import type { Topic } from '../../data/curriculum';
import type { QuizItem } from '../../lib/quiz/types';
import { lessonHref } from '../../lib/router';
import { useT } from '../../prefs/PrefsProvider';
import { heroCard, heroFocus, heroInset, heroLabel } from '../../styles/ui';
import { RichText } from '../lesson/LessonContent';
import { HeroArrow } from '../ui/HeroList';
import { questionCopy } from './quizCopy';

interface QuestionCardProps {
  topic: Topic;
  item: QuizItem;
  /** Posición (desde 0) y total del intento. */
  index: number;
  total: number;
  selected: number | null;
  onSelect: (option: number) => void;
  /** Tras entregar: opciones bloqueadas, corrección y explicación. */
  graded: boolean;
}

/**
 * Chip mono de estado (forma + texto, sin color): `solid` = invertido,
 * `dashed` = borde discontinuo. Dentro de una opción elegida (fila ya
 * invertida) se invierten otra vez con `inverted`.
 */
function Tag({ solid, inverted = false, children }: { solid: boolean; inverted?: boolean; children: string }) {
  const tone = inverted
    ? solid
      ? 'bg-hero-ink text-hero-text'
      : 'border border-dashed border-hero-ink text-hero-ink'
    : solid
      ? 'bg-hero-text text-hero-ink'
      : 'border border-dashed border-hero-muted text-hero-secondary';
  return (
    <span
      className={`inline-flex items-center h-[22px] px-[8px] rounded-full font-mono text-[10px] font-medium tracking-[0.12em] whitespace-nowrap ${tone}`}
    >
      {children}
    </span>
  );
}

/**
 * Pregunta de la evaluación (DESIGN.md XIV.3). Elegida = invertida; tras
 * entregar, la correcta lleva borde grueso y etiqueta, y la tarjeta indica
 * acierto (etiqueta invertida) o fallo (etiqueta con borde discontinuo).
 */
export function QuestionCard({ topic, item, index, total, selected, onSelect, graded }: QuestionCardProps) {
  const t = useT();
  const tp = t.quiz.page;
  const copy = questionCopy(t, topic.id, item);
  const lesson = topic.lessons.find((l) => l.id === item.lesson);
  const right = selected === item.correct;
  const name = `q-${index}`;
  const mono = item.kind === 'param';

  return (
    <fieldset className={`${heroCard} m-0 min-w-0 border-0 p-0`} disabled={graded}>
      <legend className="contents">
        <span className="flex flex-wrap items-center justify-between gap-[10px] px-[22px] pt-[20px] max-[620px]:px-[18px]">
          <span className={heroLabel}>
            {tp.questionKicker(index + 1, total)}
            {lesson && <span className="text-hero-faint"> · {tp.lessonRef(lesson.index)}</span>}
          </span>
          {graded && <Tag solid={right}>{right ? tp.correct : tp.wrong}</Tag>}
        </span>
        <span className="block px-[22px] pt-[12px] text-[16px] leading-[1.55] text-hero-text [text-wrap:pretty] max-[620px]:px-[18px]">
          <RichText text={copy.prompt} />
        </span>
      </legend>

      <div className="flex flex-col gap-[6px] px-[22px] pt-[16px] pb-[20px] max-[620px]:px-[18px]">
        {copy.options.map((text, i) => {
          const chosen = selected === i;
          const isAnswer = graded && i === item.correct;
          return (
            <label
              key={i}
              className={`grid grid-cols-[22px_minmax(0,1fr)_auto] items-center gap-[12px] min-h-[44px] px-[14px] py-[10px] rounded-[12px] transition-colors duration-150 ease-in-out has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-hero-text ${
                chosen
                  ? 'bg-hero-text text-hero-ink'
                  : `bg-[var(--hero-block-bg-hover)] text-hero-text ${graded ? '' : 'cursor-pointer hover:bg-[var(--hero-block-bg-active)]'}`
              } ${isAnswer ? 'outline-2 outline-offset-2 outline-hero-text' : ''}`}
            >
              <input
                type="radio"
                name={name}
                value={i}
                checked={chosen}
                onChange={() => onSelect(i)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`grid place-items-center size-[18px] rounded-full border ${chosen ? 'border-hero-ink' : 'border-hero-muted'}`}
              >
                {chosen && <span className="size-[8px] rounded-full bg-hero-ink" />}
              </span>
              <span className={`min-w-0 text-[14px] leading-[1.5] ${mono ? 'font-mono tabular-nums' : ''}`}>
                <RichText text={text} />
              </span>
              <span className="flex flex-wrap justify-end gap-[6px]">
                {isAnswer && (
                  <Tag solid inverted={chosen}>
                    {tp.rightAnswer.toUpperCase()}
                  </Tag>
                )}
                {graded && chosen && !isAnswer && (
                  <Tag solid={false} inverted>
                    {tp.yourAnswer.toUpperCase()}
                  </Tag>
                )}
              </span>
            </label>
          );
        })}

        {graded && (
          <div className={`${heroInset} eval-reveal mt-[10px] px-[16px] py-[12px] flex flex-col gap-[10px]`}>
            <p className="m-0 text-[13px] leading-[1.6] text-hero-secondary [text-wrap:pretty]">
              <RichText text={copy.explanation} />
            </p>
            {lesson && (
              <a
                href={lessonHref(topic.id, lesson.id)}
                className={`group self-start inline-flex items-center gap-[6px] font-mono text-[11px] tracking-[0.08em] uppercase text-hero-text no-underline rounded-[4px] ${heroFocus}`}
              >
                {tp.review(lesson.index)}
                <span className="text-hero-accent transition-transform duration-150 ease-in-out group-hover:translate-x-[2px]">
                  <HeroArrow />
                </span>
              </a>
            )}
          </div>
        )}
      </div>
    </fieldset>
  );
}
