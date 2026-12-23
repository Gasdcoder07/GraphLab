import { describe, expect, it } from 'vitest';
import { CURRICULUM, getTopic } from '../../data/curriculum';
import { DICTIONARIES } from '../../i18n';
import { questionCopy, questionEntry } from '../../components/eval/quizCopy';
import { avlAlgorithm } from '../../lib/trees/avl';
import { emptyBinary, type BinaryModel } from '../../lib/trees/binary';
import { bstAlgorithm } from '../../lib/trees/bst';
import { buildBst, traversal, successorKey, type AvlCaseParams, type BstRemoveParams } from '../../lib/quiz/banks/trees';
import { QUIZ_BANKS } from '../../lib/quiz/registry';
import { buildQuiz, PARAM_DISTRACTORS, uniqueDistractors } from '../../lib/quiz/sample';
import type { ParamDef, QuizBank } from '../../lib/quiz/types';
import { mulberry32 } from '../../lib/trees/seeds';

const BANKS = Object.values(QUIZ_BANKS) as QuizBank[];
const LANGS = ['es', 'en'] as const;

describe('quiz: bancos', () => {
  for (const bank of BANKS) {
    const topic = getTopic(bank.topic);

    it(`${bank.topic}: ids únicos, lecciones del tema y todas las lecciones cubiertas`, () => {
      const ids = bank.questions.map((q) => q.id);
      expect(new Set(ids).size).toBe(ids.length);
      const lessons = new Set(topic.lessons.map((l) => l.id));
      for (const q of bank.questions) expect(lessons.has(q.lesson), `${q.id} → ${q.lesson}`).toBe(true);
      for (const l of topic.lessons) expect(bank.questions.some((q) => q.lesson === l.id), l.id).toBe(true);
      expect(bank.questions.length).toBeGreaterThanOrEqual(15);
    });

    it(`${bank.topic}: cada paramétrica tiene ${PARAM_DISTRACTORS} distractores distintos de la respuesta`, () => {
      for (const q of bank.questions) {
        if (q.kind !== 'param') continue;
        const def = q as ParamDef;
        for (let seed = 0; seed < 300; seed += 1) {
          const rand = mulberry32(seed);
          const p = def.generate(rand);
          const answer = def.solve(p);
          expect(answer.length, q.id).toBeGreaterThan(0);
          expect(uniqueDistractors(answer, def.distractors(p, rand)).length, `${q.id} seed ${seed}`).toBe(PARAM_DISTRACTORS);
        }
      }
    });
  }

  it('ES y EN cubren cada pregunta con el número de opciones del banco', () => {
    for (const bank of BANKS) {
      for (const lang of LANGS) {
        const t = DICTIONARIES[lang];
        const table = t.quiz.questions as Record<string, Record<string, unknown>>;
        expect(Object.keys(table[bank.topic]).sort(), lang).toEqual(bank.questions.map((q) => q.id).sort());
        for (const q of bank.questions) {
          const entry = questionEntry(t, bank.topic, q.id);
          expect(entry, `${lang}:${q.id}`).not.toBeNull();
          if (q.kind === 'choice') expect(entry!.options?.length, `${lang}:${q.id}`).toBe(q.options);
          if (q.kind === 'param') expect(typeof entry!.prompt, `${lang}:${q.id}`).toBe('function');
          if (q.kind !== 'param') expect(typeof entry!.prompt, `${lang}:${q.id}`).toBe('string');
        }
      }
    }
  });

  it('los textos de los intentos se resuelven sin huecos en ES y EN', () => {
    for (const bank of BANKS) {
      for (let seed = 0; seed < 60; seed += 1) {
        for (const item of buildQuiz(bank, seed).items) {
          for (const lang of LANGS) {
            const copy = questionCopy(DICTIONARIES[lang], bank.topic, item);
            for (const text of [copy.prompt, copy.explanation, ...copy.options]) {
              expect(text.trim().length, `${lang}:${item.id}`).toBeGreaterThan(0);
              expect(text, `${lang}:${item.id}`).not.toMatch(/undefined|NaN|\[object/);
            }
          }
        }
      }
    }
  });

  it('solo hay bancos de temas del currículo', () => {
    const ids = new Set(CURRICULUM.map((t) => t.id));
    for (const bank of BANKS) expect(ids.has(bank.topic)).toBe(true);
  });
});

describe('quiz: las paramétricas de árboles coinciden con lib/trees', () => {
  const def = (id: string) => QUIZ_BANKS.trees!.questions.find((q) => q.id === id) as ParamDef;

  it('el inorden del BST generado sale ordenado', () => {
    const rand = mulberry32(3);
    for (let i = 0; i < 100; i += 1) {
      const keys = [...new Set(Array.from({ length: 7 }, () => 1 + Math.floor(rand() * 99)))];
      expect(traversal(buildBst(keys), 'in')).toEqual([...keys].sort((a, b) => a - b));
    }
  });

  it('el sucesor coincide con la clave que sube al eliminar en bstAlgorithm', () => {
    const remove = def('tp-remove');
    for (let seed = 0; seed < 200; seed += 1) {
      const p = remove.generate(mulberry32(seed)) as BstRemoveParams;
      const model = buildBst(p.keys);
      const after = bstAlgorithm.remove(model, p.target).model as BinaryModel;
      const answer = Number(remove.solve(p));
      expect(answer).toBe(successorKey(model, p.target));
      /* El sucesor ocupa el nodo del eliminado: misma posición, clave nueva. */
      const slot = Object.values(model.nodes).find((n) => n.key === p.target)!.id;
      expect(after.nodes[slot].key).toBe(answer);
    }
  });

  it('el caso AVL deja la clave intermedia en la raíz', () => {
    const avl = def('tp-avl');
    for (let seed = 0; seed < 200; seed += 1) {
      const p = avl.generate(mulberry32(seed)) as AvlCaseParams;
      let model = emptyBinary();
      for (const k of p.keys) model = avlAlgorithm.insert(model, k).model as BinaryModel;
      const middle = [...p.keys].sort((a, b) => a - b)[1];
      expect(model.nodes[model.root!].key).toBe(middle);
      const [a, b, c] = p.keys;
      const firstLeft = b < a;
      const secondLeft = c < b;
      expect(avl.solve(p)).toBe(`${firstLeft ? 'L' : 'R'}${secondLeft ? 'L' : 'R'}`);
    }
  });
});
