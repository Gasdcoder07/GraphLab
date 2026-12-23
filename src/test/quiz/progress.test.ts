import { describe, expect, it } from 'vitest';
import { parseProgress, recordAttempt, serializeProgress } from '../../lib/quiz/progress';
import type { QuizResult } from '../../lib/quiz/types';

const result = (percent: number, passed: boolean): QuizResult => ({
  score: percent / 10,
  total: 10,
  percent,
  passed,
  correct: [],
});

describe('quiz: progreso en localStorage', () => {
  it('lectura tolerante', () => {
    expect(parseProgress(null)).toEqual({});
    expect(parseProgress('{roto')).toEqual({});
    expect(parseProgress('{"v":99,"topics":{}}')).toEqual({});
    expect(
      parseProgress(
        JSON.stringify({
          v: 1,
          topics: {
            trees: { best: 80, attempts: 2, passedAt: '2026-01-01T00:00:00.000Z' },
            nada: { best: 10, attempts: 1, passedAt: null },
            heaps: { best: 300, attempts: 1, passedAt: null },
          },
        }),
      ),
    ).toEqual({ trees: { best: 80, attempts: 2, passedAt: '2026-01-01T00:00:00.000Z' } });
  });

  it('cuenta intentos, conserva la mejor nota y la fecha del primer aprobado', () => {
    const d1 = new Date('2026-01-01T00:00:00Z');
    const d2 = new Date('2026-02-01T00:00:00Z');
    let p = recordAttempt({}, 'trees', result(50, false), d1);
    expect(p.trees).toEqual({ best: 50, attempts: 1, passedAt: null });
    p = recordAttempt(p, 'trees', result(80, true), d1);
    p = recordAttempt(p, 'trees', result(90, true), d2);
    p = recordAttempt(p, 'trees', result(30, false), d2);
    expect(p.trees).toEqual({ best: 90, attempts: 4, passedAt: d1.toISOString() });
    expect(parseProgress(serializeProgress(p))).toEqual(p);
  });
});
