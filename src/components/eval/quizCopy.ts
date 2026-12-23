import type { TopicId } from '../../data/curriculum';
import type { Messages } from '../../i18n';
import type { QuizItem, QuizOption } from '../../lib/quiz/types';

/*
 * Resuelve los textos de una pregunta sorteada con el diccionario activo.
 * Sin JSX: lo usan la página y los tests de i18n.
 */

interface QuestionEntry {
  prompt: string | ((params: unknown) => string);
  options?: string[];
  explanation: string | ((params: unknown, answer: string) => string);
}

type QuestionTable = Partial<Record<TopicId, Record<string, QuestionEntry>>>;

export function questionEntry(t: Messages, topic: TopicId, id: string): QuestionEntry | null {
  return (t.quiz.questions as unknown as QuestionTable)[topic]?.[id] ?? null;
}

/** Texto de una opción (las de valor calculado se muestran tal cual, en mono). */
export function optionText(t: Messages, entry: QuestionEntry, option: QuizOption): string {
  switch (option.kind) {
    case 'bool':
      return option.value ? t.quiz.page.true : t.quiz.page.false;
    case 'text':
      return entry.options?.[option.index] ?? '';
    case 'value':
      return option.text;
  }
}

export interface QuestionCopy {
  prompt: string;
  options: string[];
  explanation: string;
}

export function questionCopy(t: Messages, topic: TopicId, item: QuizItem): QuestionCopy {
  const entry = questionEntry(t, topic, item.id);
  if (!entry) throw new Error(`pregunta sin texto: ${topic}/${item.id}`);
  const options = item.options.map((o) => optionText(t, entry, o));
  const answer = options[item.correct];
  return {
    prompt: typeof entry.prompt === 'function' ? entry.prompt(item.params) : entry.prompt,
    options,
    explanation: typeof entry.explanation === 'function' ? entry.explanation(item.params, answer) : entry.explanation,
  };
}
