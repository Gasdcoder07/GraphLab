import type { QuizAnswers, QuizInstance, QuizResult } from './types';

/** Proporción mínima de aciertos para aprobar. */
export const PASS_RATIO = 0.7;

/** Corrige un intento; las preguntas sin responder cuentan como fallo. */
export function gradeQuiz(quiz: QuizInstance, answers: QuizAnswers): QuizResult {
  const correct = quiz.items.map((item, i) => answers[i] === item.correct);
  const score = correct.filter(Boolean).length;
  const total = quiz.items.length;
  return {
    score,
    total,
    percent: total === 0 ? 0 : Math.round((score / total) * 100),
    passed: total > 0 && score / total >= PASS_RATIO,
    correct,
  };
}

/** Preguntas sin responder. */
export const unanswered = (answers: QuizAnswers): number => answers.filter((a) => a === null).length;
