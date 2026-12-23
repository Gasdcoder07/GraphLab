import { describe, expect, it } from 'vitest';
import { getTopic } from '../../data/curriculum';
import { QUIZ_BANKS } from '../../lib/quiz/registry';
import { buildQuiz, QUIZ_SIZE } from '../../lib/quiz/sample';
import { gradeQuiz, PASS_RATIO, unanswered } from '../../lib/quiz/grade';
import type { QuizBank } from '../../lib/quiz/types';

const BANKS = Object.values(QUIZ_BANKS) as QuizBank[];

describe('quiz: muestreo', () => {
  for (const bank of BANKS) {
    it(`${bank.topic}: misma semilla, mismo intento`, () => {
      expect(buildQuiz(bank, 123)).toEqual(buildQuiz(bank, 123));
    });

    it(`${bank.topic}: ${QUIZ_SIZE} preguntas sin repetir, en orden de estudio y repartidas entre lecciones`, () => {
      const order = getTopic(bank.topic).lessons.map((l) => l.id);
      const lessonsWithQuestions = new Set(bank.questions.map((q) => q.lesson)).size;
      for (let seed = 0; seed < 100; seed += 1) {
        const quiz = buildQuiz(bank, seed);
        const ids = quiz.items.map((i) => i.id);
        expect(ids.length).toBe(Math.min(QUIZ_SIZE, bank.questions.length));
        expect(new Set(ids).size).toBe(ids.length);
        const positions = quiz.items.map((i) => order.indexOf(i.lesson));
        expect(positions).toEqual([...positions].sort((a, b) => a - b));
        /* Por rondas: ninguna lección se queda fuera si el cupo alcanza para todas. */
        const covered = new Set(quiz.items.map((i) => i.lesson)).size;
        expect(covered).toBe(Math.min(lessonsWithQuestions, QUIZ_SIZE));
      }
    });

    it(`${bank.topic}: la opción correcta aparece una vez y las opciones no se repiten`, () => {
      for (let seed = 0; seed < 200; seed += 1) {
        for (const item of buildQuiz(bank, seed).items) {
          expect(item.correct).toBeGreaterThanOrEqual(0);
          expect(item.correct).toBeLessThan(item.options.length);
          const keys = item.options.map((o) => JSON.stringify(o));
          expect(new Set(keys).size, item.id).toBe(keys.length);
        }
      }
    });
  }

  it('las semillas distintas barajan opciones distintas', () => {
    const bank = BANKS[0];
    const a = buildQuiz(bank, 1).items.map((i) => i.correct);
    const b = buildQuiz(bank, 2).items.map((i) => i.correct);
    const c = buildQuiz(bank, 3).items.map((i) => i.correct);
    expect(a.join() === b.join() && b.join() === c.join()).toBe(false);
  });
});

describe('quiz: corrección', () => {
  const bank = BANKS[0];
  const quiz = buildQuiz(bank, 7);
  const right = quiz.items.map((i) => i.correct);

  it('todo bien = 100 %, aprobada', () => {
    const r = gradeQuiz(quiz, right);
    expect(r).toMatchObject({ score: quiz.items.length, percent: 100, passed: true });
    expect(r.correct.every(Boolean)).toBe(true);
  });

  it('el umbral es inclusivo y sin responder cuenta como fallo', () => {
    const total = quiz.items.length;
    const needed = Math.ceil(total * PASS_RATIO);
    const answers = right.map((c, i) => (i < needed ? c : null));
    expect(unanswered(answers)).toBe(total - needed);
    expect(gradeQuiz(quiz, answers)).toMatchObject({ score: needed, passed: true });
    const fewer = right.map((c, i) => (i < needed - 1 ? c : (c + 1) % quiz.items[i].options.length));
    expect(gradeQuiz(quiz, fewer)).toMatchObject({ score: needed - 1, passed: false });
  });
});
