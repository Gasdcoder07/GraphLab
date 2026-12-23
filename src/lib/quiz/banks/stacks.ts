import { valuesOf } from '../../lists/ops';
import { ringOf } from '../../stacks/arrayOps';
import { emptyStack, runStackOp, sizeOf } from '../../stacks/ops';
import { RING_CAPACITY, STACK_INITIAL_CAPACITY, rearOf, type StackModel, type StackOp } from '../../stacks/types';
import { numericDistractors, pick, randInt, shuffle, uniqueDistractors } from '../sample';
import { param, type QuizBank } from '../types';

/* Banco de la evaluación de Pilas y colas (tema 03). Textos en `i18n/{es,en}/quizBanks/stacks.ts`. */

/** Operación de una secuencia; `value` solo en las que añaden. */
export interface SeqOp {
  op: StackOp;
  value?: number;
}

/** Secuencia de operaciones sobre una pila, una cola o una deque vacías. */
export interface StackSeqParams {
  ops: SeqOp[];
}

/** Pushes desde una pila sobre arreglo vacía (capacidad inicial 4, crecimiento ×2). */
export interface StackGrowParams {
  n: number;
}

/** Cola circular de capacidad `m` con `size` elementos a partir de `front`. */
export interface RingParams {
  m: number;
  front: number;
  size: number;
}

/** Cola circular inicial y operaciones (`enqueue` / `dequeue`) aplicadas en orden. */
export interface RingOpsParams extends RingParams {
  ops: SeqOp[];
}

export interface PostfixParams {
  tokens: string[];
}

export interface BracketParams {
  text: string;
}

export const seq = (values: (number | string)[]): string => values.join(' → ');

const OPEN = '([{';
const CLOSE = ')]}';

/** Valores distintos en `[1, 99]`. */
function distinctValues(rand: () => number, n: number): number[] {
  const out: number[] = [];
  while (out.length < n) {
    const v = randInt(rand, 1, 99);
    if (!out.includes(v)) out.push(v);
  }
  return out;
}

/**
 * Secuencia aleatoria de `add`/`remove` que nunca saca de una estructura vacía y
 * deja al menos `minLeft` elementos. Los valores añadidos son distintos.
 */
function randomSeq(rand: () => number, add: StackOp, removes: StackOp[], adds: StackOp[], minLeft: number): SeqOp[] {
  const pushes = randInt(rand, 4, 6);
  const values = distinctValues(rand, pushes);
  const ops: SeqOp[] = [];
  let size = 0;
  let i = 0;
  while (i < pushes) {
    const canRemove = size > 0 && pushes - i + size - 1 >= minLeft;
    if (canRemove && rand() < 0.4) {
      ops.push({ op: pick(rand, removes) });
      size -= 1;
    } else {
      ops.push({ op: i === 0 ? add : pick(rand, adds), value: values[i] });
      size += 1;
      i += 1;
    }
  }
  /* Al menos una extracción para que la pregunta no sea trivial. */
  if (!ops.some((o) => removes.includes(o.op)) && size > minLeft) ops.push({ op: pick(rand, removes) });
  return ops;
}

/** Aplica la secuencia con `runStackOp`; devuelve el modelo final y los valores extraídos. */
export function runSeq(variant: 'stack-list' | 'queue-list' | 'deque', ops: SeqOp[]): { model: StackModel; removed: number[] } {
  let model = emptyStack(variant);
  const removed: number[] = [];
  for (const { op, value } of ops) {
    if (value === undefined && model.repr === 'list') {
      const list = model.list;
      const node = op === 'popBack' ? list.tail : list.head;
      removed.push(list.nodes[node as number].value);
    }
    model = runStackOp(model, op, value).model;
  }
  return { model, removed };
}

const listValues = (model: StackModel): number[] => (model.repr === 'list' ? valuesOf(model.list) : []);

const added = (ops: SeqOp[]): number[] => ops.flatMap((o) => (o.value === undefined ? [] : [o.value]));

/** Tope de la pila tras la secuencia (frente de la lista). */
const stackTop = (p: StackSeqParams): number => listValues(runSeq('stack-list', p.ops).model)[0];

/** Frente de la cola si las mismas entradas y salidas se hicieran con una cola. */
const fifoFront = (ops: SeqOp[]): number => {
  const pushed = added(ops);
  const removes = ops.length - pushed.length;
  return pushed[removes];
};

/** Tope de una pila con las mismas entradas y salidas. */
const lifoTop = (ops: SeqOp[]): number => {
  const st: number[] = [];
  for (const o of ops) {
    if (o.value === undefined) st.pop();
    else st.push(o.value);
  }
  return st[st.length - 1];
};

/* ---- Pila sobre arreglo ------------------------------------------------ */

/** Capacidad y copias tras `n` pushes desde vacía, con `runStackOp`. */
export function growStack(n: number): { capacity: number; copies: number } {
  let model = emptyStack('stack-array');
  let copies = 0;
  for (let i = 0; i < n; i += 1) {
    const r = runStackOp(model, 'push', i + 1);
    copies += r.stats.copies;
    model = r.model;
  }
  return { capacity: model.repr === 'array' ? model.array.cells.length : 0, copies };
}

/* ---- Cola circular ----------------------------------------------------- */

function ringModel(p: RingParams): StackModel {
  const values = Array.from({ length: p.size }, (_, i) => 10 + i);
  return { variant: 'queue-ring', repr: 'array', array: ringOf(values, p.m, p.front) };
}

const ringRear = (p: RingParams): number => {
  const model = ringModel(p);
  return model.repr === 'array' ? rearOf(model.array) : -1;
};

/** Casilla en la que queda el último valor encolado, aplicando `runStackOp`. */
export function lastEnqueuedCell(p: RingOpsParams): number {
  let model = ringModel(p);
  let cell = -1;
  for (const { op, value } of p.ops) {
    if (op === 'enqueue' && model.repr === 'array') cell = rearOf(model.array);
    model = runStackOp(model, op, value).model;
  }
  return cell;
}

/* ---- Aplicaciones ------------------------------------------------------ */

const apply = (op: string, a: number, b: number): number => (op === '+' ? a + b : op === '−' ? a - b : a * b);

/** Evalúa la postfija con una pila de `lib/stacks` (`a` es el operando de abajo). */
export function evalPostfix(tokens: string[], swap = false): number {
  let model = emptyStack('stack-list');
  const pop = (): number => {
    const v = listValues(model)[0];
    model = runStackOp(model, 'pop').model;
    return v;
  };
  for (const t of tokens) {
    if (/^\d+$/.test(t)) {
      model = runStackOp(model, 'push', Number(t)).model;
    } else {
      const b = pop();
      const a = pop();
      model = runStackOp(model, 'push', swap ? apply(t, b, a) : apply(t, a, b)).model;
    }
  }
  return listValues(model)[0];
}

/** Profundidad máxima de la pila al comprobar los paréntesis con `runStackOp`. */
export function maxDepth(text: string): number {
  let model = emptyStack('stack-list');
  let max = 0;
  for (const c of text) {
    if (OPEN.includes(c)) model = runStackOp(model, 'push', OPEN.indexOf(c)).model;
    else if (CLOSE.includes(c)) model = runStackOp(model, 'pop').model;
    max = Math.max(max, sizeOf(model));
  }
  return max;
}

function randomBrackets(rand: () => number): string {
  const pairs = randInt(rand, 4, 6);
  const stack: number[] = [];
  let out = '';
  let opened = 0;
  while (out.length < pairs * 2) {
    if (opened < pairs && (stack.length === 0 || rand() < 0.55)) {
      const k = randInt(rand, 0, 2);
      stack.push(k);
      out += OPEN[k];
      opened += 1;
    } else {
      out += CLOSE[stack.pop()!];
    }
  }
  return out.split('').join(' ');
}

export const stacksBank: QuizBank = {
  topic: 'stacks-queues',
  questions: [
    { kind: 'choice', id: 's-01', lesson: 'pila', options: 4, correct: 0 },
    { kind: 'truefalse', id: 's-02', lesson: 'pila', correct: false },
    param<StackSeqParams>({
      id: 'sp-top',
      lesson: 'pila',
      generate: (rand) => ({ ops: randomSeq(rand, 'push', ['pop'], ['push'], 2) }),
      solve: (p) => String(stackTop(p)),
      distractors: (p, rand) => {
        const pushed = added(p.ops);
        const { removed } = runSeq('stack-list', p.ops);
        return uniqueDistractors(String(stackTop(p)), [
          String(fifoFront(p.ops)),
          String(pushed[pushed.length - 1]),
          String(removed[removed.length - 1]),
          String(pushed[0]),
          ...shuffle(pushed, rand).map(String),
        ]);
      },
    }),
    { kind: 'choice', id: 's-03', lesson: 'pila-arreglo', options: 4, correct: 0 },
    { kind: 'truefalse', id: 's-04', lesson: 'pila-arreglo', correct: true },
    param<StackGrowParams>({
      id: 'sp-capacity',
      lesson: 'pila-arreglo',
      generate: (rand) => ({ n: randInt(rand, STACK_INITIAL_CAPACITY + 1, 16) }),
      solve: (p) => String(growStack(p.n).capacity),
      distractors: (p, rand) => {
        const cap = growStack(p.n).capacity;
        return numericDistractors(cap, [p.n, cap / 2, cap * 2, p.n + 1, 2 * p.n], rand, 4, 32);
      },
    }),
    param<StackGrowParams>({
      id: 'sp-copies',
      lesson: 'pila-arreglo',
      generate: (rand) => ({ n: randInt(rand, STACK_INITIAL_CAPACITY + 1, 16) }),
      solve: (p) => String(growStack(p.n).copies),
      distractors: (p, rand) => {
        const { capacity, copies } = growStack(p.n);
        return numericDistractors(copies, [capacity / 2, p.n, p.n - 1, capacity, 0], rand, 0, 32);
      },
    }),
    { kind: 'choice', id: 's-05', lesson: 'cola', options: 4, correct: 0 },
    { kind: 'truefalse', id: 's-06', lesson: 'cola', correct: false },
    param<StackSeqParams>({
      id: 'sp-front',
      lesson: 'cola',
      generate: (rand) => ({ ops: randomSeq(rand, 'enqueue', ['dequeue'], ['enqueue'], 2) }),
      solve: (p) => String(listValues(runSeq('queue-list', p.ops).model)[0]),
      distractors: (p, rand) => {
        const pushed = added(p.ops);
        const { model, removed } = runSeq('queue-list', p.ops);
        return uniqueDistractors(String(listValues(model)[0]), [
          String(lifoTop(p.ops)),
          String(pushed[0]),
          String(removed[removed.length - 1]),
          String(pushed[pushed.length - 1]),
          ...shuffle(pushed, rand).map(String),
        ]);
      },
    }),
    { kind: 'choice', id: 's-07', lesson: 'cola-circular', options: 4, correct: 0 },
    { kind: 'truefalse', id: 's-08', lesson: 'cola-circular', correct: true },
    param<RingParams>({
      id: 'sp-rear',
      lesson: 'cola-circular',
      generate: (rand) => {
        const m = RING_CAPACITY;
        return { m, front: randInt(rand, 2, m - 1), size: randInt(rand, 2, m - 1) };
      },
      solve: (p) => String(ringRear(p)),
      distractors: (p, rand) => {
        const rear = ringRear(p);
        const range = Array.from({ length: p.m }, (_, i) => i);
        return uniqueDistractors(String(rear), [
          ...(p.front + p.size >= p.m ? [String(p.front + p.size)] : []),
          String((rear - 1 + p.m) % p.m),
          String((rear + 1) % p.m),
          String(p.size),
          ...shuffle(range, rand).map(String),
        ]);
      },
    }),
    param<RingOpsParams>({
      id: 'sp-ring',
      lesson: 'cola-circular',
      generate: (rand) => {
        const m = RING_CAPACITY;
        const front = randInt(rand, 0, m - 1);
        const start = randInt(rand, 2, 5);
        const count = randInt(rand, 3, 5);
        const values = distinctValues(rand, count);
        const ops: SeqOp[] = [];
        let size = start;
        let next = 0;
        let dequeues = 0;
        while (next < count) {
          const canDequeue = size > 0;
          const mustEnqueue = size === 0 || dequeues >= 3;
          if (size < m && (mustEnqueue || !canDequeue || rand() < 0.55)) {
            ops.push({ op: 'enqueue', value: values[next] });
            next += 1;
            size += 1;
          } else {
            ops.push({ op: 'dequeue' });
            dequeues += 1;
            size -= 1;
          }
        }
        if (dequeues === 0) ops.splice(1, 0, { op: 'dequeue' });
        return { m, front, size: start, ops };
      },
      solve: (p) => String(lastEnqueuedCell(p)),
      distractors: (p, rand) => {
        const cell = lastEnqueuedCell(p);
        const dequeues = p.ops.filter((o) => o.op === 'dequeue').length;
        const enqueues = p.ops.length - dequeues;
        const raw = p.front + p.size + enqueues - 1;
        const range = Array.from({ length: p.m }, (_, i) => i);
        return uniqueDistractors(String(cell), [
          String((((raw - dequeues) % p.m) + p.m) % p.m),
          ...(raw >= p.m ? [String(raw)] : []),
          String((cell + 1) % p.m),
          String((p.front + dequeues) % p.m),
          ...shuffle(range, rand).map(String),
        ]);
      },
    }),
    { kind: 'choice', id: 's-09', lesson: 'deque', options: 4, correct: 0 },
    { kind: 'truefalse', id: 's-10', lesson: 'deque', correct: true },
    param<StackSeqParams>({
      id: 'sp-deque',
      lesson: 'deque',
      generate: (rand) => ({
        ops: randomSeq(rand, 'pushBack', ['popFront', 'popBack'], ['pushFront', 'pushBack'], 3),
      }),
      solve: (p) => seq(listValues(runSeq('deque', p.ops).model)),
      distractors: (p, rand) => {
        const answer = listValues(runSeq('deque', p.ops).model);
        /* Errores típicos: leerla al revés, tratar todo `push` como `pushBack`, cambiar los extremos de `pop`. */
        const allBack = p.ops.map((o) => (o.op === 'pushFront' ? { ...o, op: 'pushBack' as const } : o));
        const swappedPops = p.ops.map((o) =>
          o.op === 'popFront' ? { op: 'popBack' as const } : o.op === 'popBack' ? { op: 'popFront' as const } : o,
        );
        return uniqueDistractors(seq(answer), [
          seq([...answer].reverse()),
          seq(listValues(runSeq('deque', allBack).model)),
          seq(listValues(runSeq('deque', swappedPops).model)),
          ...Array.from({ length: 6 }, () => seq(shuffle(answer, rand))),
          seq([...answer.slice(1), answer[0]]),
          seq([answer[answer.length - 1], ...answer.slice(0, -1)]),
        ]);
      },
    }),
    { kind: 'choice', id: 's-11', lesson: 'aplicaciones', options: 4, correct: 0 },
    { kind: 'truefalse', id: 's-12', lesson: 'aplicaciones', correct: false },
    { kind: 'choice', id: 's-13', lesson: 'aplicaciones', options: 4, correct: 0 },
    param<PostfixParams>({
      id: 'sp-postfix',
      lesson: 'aplicaciones',
      generate: (rand) => {
        const [a, b, c] = [randInt(rand, 2, 9), randInt(rand, 2, 9), randInt(rand, 2, 9)];
        const ops = ['+', '−', '×'];
        const op1 = pick(rand, ops);
        /* Al menos una resta para que importe el orden de los operandos. */
        const op2 = op1 === '−' ? pick(rand, ops) : '−';
        const [x, y] = rand() < 0.5 ? [op1, op2] : [op2, op1];
        const tokens = rand() < 0.5 ? [a, b, x, c, y].map(String) : [a, b, c, x, y].map(String);
        return { tokens };
      },
      solve: (p) => String(evalPostfix(p.tokens)),
      distractors: (p, rand) => {
        const v = evalPostfix(p.tokens);
        /* Errores típicos: operandos al revés, la otra agrupación (a b op c op ↔ a b c op op), operadores en otro orden. */
        const t = p.tokens;
        const regroup = [t[0], t[1], t[3], t[2], t[4]];
        const opsSwapped = /^\d+$/.test(t[2]) ? [t[0], t[1], t[2], t[4], t[3]] : [t[0], t[1], t[4], t[3], t[2]];
        return numericDistractors(
          v,
          [evalPostfix(t, true), evalPostfix(regroup), evalPostfix(opsSwapped), -v, v + 1, v - 1],
          rand,
          v - 12,
          v + 12,
        );
      },
    }),
    param<BracketParams>({
      id: 'sp-depth',
      lesson: 'aplicaciones',
      generate: (rand) => ({ text: randomBrackets(rand) }),
      solve: (p) => String(maxDepth(p.text)),
      distractors: (p, rand) => {
        const d = maxDepth(p.text);
        const pairs = p.text.split(' ').length / 2;
        return numericDistractors(d, [pairs, d + 1, d - 1, pairs * 2], rand, 1, pairs + 2);
      },
    }),
  ],
};
