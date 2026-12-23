import { CURRICULUM, type Lesson, type Topic } from '../../data/curriculum';
import { LESSON_REFS } from '../../data/lessonRefs';
import type { LessonTheory } from '../../i18n/es/lessons';
import { lessonHref } from '../../lib/router';
import { useT } from '../../prefs/PrefsProvider';
import { heroBody, heroFocus, heroInset } from '../../styles/ui';
import { lessonTitle, RichText, sectionTitle } from './LessonContent';

interface LessonRefsProps {
  topic: Topic;
  lesson: Lesson;
}

const refLink = `text-hero-text underline decoration-[var(--hero-line)] underline-offset-[4px] hover:decoration-current ${heroFocus}`;

/** «Lo que ya viste»: conecta la lección con las anteriores y las enlaza (DESIGN.md XI.7). */
export function LessonRecall({ topic, lesson, theory }: LessonRefsProps & { theory: LessonTheory }) {
  const t = useT();
  const tl = t.topic.lesson;
  if (!theory.recall) return null;
  const builds = LESSON_REFS[topic.id][lesson.id]?.builds ?? [];
  const links = CURRICULUM.flatMap((other) =>
    other.lessons.filter((l) => builds.includes(l.index)).map((l) => ({ topic: other, lesson: l })),
  );
  return (
    <section className={`${heroInset} flex flex-col gap-[8px] px-[14px] py-[12px]`}>
      <h4 className={sectionTitle}>{tl.recall}</h4>
      <p className={heroBody}>
        <RichText text={theory.recall} />
      </p>
      {links.length > 0 && (
        <ul className="m-0 p-0 list-none flex flex-col">
          {links.map((link) => {
            const title = lessonTitle(t, link.topic, link.lesson);
            return (
              <li key={link.lesson.index}>
                <a
                  href={lessonHref(link.topic.id, link.lesson.id)}
                  title={tl.recallLink(link.lesson.index, title)}
                  className={`inline-block py-[4px] text-[13px] leading-[1.5] ${refLink}`}
                >
                  <span className="font-mono text-[11px] tabular-nums">{link.lesson.index}</span> {title}
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** «Fuentes»: obras y páginas con las que se contrastó la lección (DESIGN.md XI.7). */
export function LessonSources({ topic, lesson }: LessonRefsProps) {
  const tl = useT().topic.lesson;
  const sources = LESSON_REFS[topic.id][lesson.id]?.sources ?? [];
  if (sources.length === 0) return null;
  return (
    <section className="flex flex-col gap-[10px]">
      <h4 className={sectionTitle}>{tl.sources}</h4>
      <ul className="m-0 p-0 list-none flex flex-col gap-[8px]">
        {sources.map((source) => (
          <li key={`${source.url} ${source.at ?? ''}`} className="text-[13px] leading-[1.5] text-hero-secondary">
            <a href={source.url} target="_blank" rel="noopener noreferrer" className={refLink}>
              {source.title}
            </a>
            <span className="block font-mono text-[11px] leading-[1.6] text-hero-muted">
              {source.by}
              {source.at ? ` · ${source.at}` : ''}
            </span>
          </li>
        ))}
      </ul>
      <p className="m-0 font-mono text-[11px] leading-[1.6] text-hero-muted">{tl.sourcesNote}</p>
    </section>
  );
}
