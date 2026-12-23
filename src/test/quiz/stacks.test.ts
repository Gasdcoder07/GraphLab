import { describe, expect, it } from 'vitest';
import {
  evalPostfix,
  growStack,
  lastEnqueuedCell,
  maxDepth,
  type BracketParams,
  type PostfixParams,
  type RingOpsParams,
  type RingParams,
  type StackGrowParams,
  type StackSeqParams,
} from '../../lib/quiz/banks/stacks';
import { QUIZ_BANKS } from '../../lib/quiz/registry';
import type { ParamDef } from '../../lib/quiz/types';
import { mulberry32 } from '../../lib/trees/seeds';

const def = (id: string) => QUIZ_BANKS['stacks-queues']!.questions.find((q) => q.id === id) as ParamDef;
const SEEDS = 300;

/* Modelos de referencia independientes de `lib/stacks`. */
function reference(ops: StackSeqParams['ops'], kind: 'stack' | 'queue' | 'deque'): number[] {
  const items: number[] = [];
  for (const { op, value } of ops) {
    if (value !== undefined) {
      if (op === 'pushFront' || (kind === 'stack' && op === 'push')) items.unshift(value);
      else items.push(value);
    } else if (op === 'popBack') items.pop();
    else items.shift();
  }
  return items;
}

describe('quiz: las paramétricas de stacks-queues coinciden con lib/stacks', () => {
  it('sp-top: el tope es el último apilado sin desapilar', () => {
    const q = def('sp-top');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as StackSeqParams;
      expect(q.solve(p)).toBe(String(reference(p.ops, 'stack')[0]));
      expect(p.ops.some((o) => o.op === 'pop')).toBe(true);
    }
  });

  it('sp-front: el frente sigue el orden de llegada', () => {
    const q = def('sp-front');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as StackSeqParams;
      expect(q.solve(p)).toBe(String(reference(p.ops, 'queue')[0]));
    }
  });

  it('sp-deque: el contenido final coincide con el modelo de referencia', () => {
    const q = def('sp-deque');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as StackSeqParams;
      const items = reference(p.ops, 'deque');
      expect(items.length).toBeGreaterThanOrEqual(3);
      expect(q.solve(p)).toBe(items.join(' → '));
    }
  });

  it('sp-capacity y sp-copies: crecimiento ×2 desde capacidad 4', () => {
    for (let n = 5; n <= 16; n += 1) {
      const { capacity, copies } = growStack(n);
      expect(capacity).toBe(n <= 8 ? 8 : 16);
      expect(copies).toBe(n <= 8 ? 4 : 12);
    }
    for (const id of ['sp-capacity', 'sp-copies']) {
      const q = def(id);
      for (let seed = 0; seed < SEEDS; seed += 1) {
        const p = q.generate(mulberry32(seed)) as StackGrowParams;
        expect(p.n).toBeGreaterThanOrEqual(5);
        expect(p.n).toBeLessThanOrEqual(16);
      }
    }
  });

  it('sp-rear: rear = (front + size) mod m', () => {
    const q = def('sp-rear');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as RingParams;
      expect(q.solve(p)).toBe(String((p.front + p.size) % p.m));
    }
  });

  it('sp-ring: el último encolado cae en (front + size + encolados − 1) mod m', () => {
    const q = def('sp-ring');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as RingOpsParams;
      const enq = p.ops.filter((o) => o.op === 'enqueue').length;
      expect(p.ops.some((o) => o.op === 'dequeue')).toBe(true);
      expect(lastEnqueuedCell(p)).toBe((p.front + p.size + enq - 1) % p.m);
      expect(q.solve(p)).toBe(String(lastEnqueuedCell(p)));
    }
  });

  it('sp-postfix: coincide con el ejemplo de la teoría y con una evaluación directa', () => {
    expect(evalPostfix(['3', '4', '+', '2', '×'])).toBe(14);
    const ops: Record<string, (a: number, b: number) => number> = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b };
    const q = def('sp-postfix');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as PostfixParams;
      const [a, b, t2, t3, y] = p.tokens;
      const expected = /^\d+$/.test(t2)
        ? ops[y](Number(a), ops[t3](Number(b), Number(t2)))
        : ops[y](ops[t2](Number(a), Number(b)), Number(t3));
      expect(q.solve(p)).toBe(String(expected));
      expect(p.tokens).toContain('−');
    }
  });

  it('sp-depth: expresiones balanceadas y profundidad máxima correcta', () => {
    const q = def('sp-depth');
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const p = q.generate(mulberry32(seed)) as BracketParams;
      let depth = 0;
      let max = 0;
      const st: string[] = [];
      for (const c of p.text.split(' ')) {
        if ('([{'.includes(c)) {
          st.push(c);
          depth += 1;
        } else {
          expect('([{'[')]}'.indexOf(c)]).toBe(st.pop());
          depth -= 1;
        }
        max = Math.max(max, depth);
      }
      expect(depth).toBe(0);
      expect(maxDepth(p.text)).toBe(max);
      expect(q.solve(p)).toBe(String(max));
    }
  });
});
