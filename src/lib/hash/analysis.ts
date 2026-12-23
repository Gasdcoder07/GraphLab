import { clustersOf, costToFind } from './representations';
import { keysOf } from './trace';
import type { HashVariant, HashView } from './types';
import { isOpen } from './types';
import { msg, type Msg } from '../msg';

export interface ComplexityRow {
  label: Msg;
  cost: string;
}

export interface HashAnalysis {
  n: number;
  m: number;
  /** Factor de carga α = n/m. */
  alpha: number;
  alphaMax: number;
  overloaded: boolean;
  tombstones: number;
  /** Cubetas no vacías (encadenamiento) o casillas ocupadas (abierto). */
  usedBuckets: number;
  /** Cadena más larga (encadenamiento) o clúster primario más largo (abierto). */
  longest: number;
  /** Comparaciones medias de una búsqueda con éxito sobre la tabla actual. */
  measuredHit: number | null;
  /** Coste esperado (Knuth) con éxito y sin éxito; `null` si α no lo permite. */
  expectedHit: number | null;
  expectedMiss: number | null;
  complexity: ComplexityRow[];
}

/** Umbral de α a partir del cual conviene redimensionar. */
export function alphaMaxOf(variant: HashVariant): number {
  switch (variant) {
    case 'chaining':
      return 1;
    case 'quadratic':
      return 0.5;
    default:
      return 0.7;
  }
}

/** Costes esperados (Knuth) de búsqueda con éxito y sin éxito según α. */
export function expectedProbes(variant: HashVariant, alpha: number): { hit: number | null; miss: number | null } {
  if (variant === 'chaining') return { hit: 1 + alpha / 2, miss: alpha };
  if (alpha >= 1) return { hit: null, miss: null };
  if (variant === 'linear') {
    return { hit: 0.5 * (1 + 1 / (1 - alpha)), miss: 0.5 * (1 + 1 / ((1 - alpha) * (1 - alpha))) };
  }
  return { hit: alpha === 0 ? 1 : -Math.log(1 - alpha) / alpha, miss: 1 / (1 - alpha) };
}

export function complexityOf(variant: HashVariant): ComplexityRow[] {
  /* En el sondeo lineal manda la búsqueda sin éxito (agrupamiento primario): ½(1 + 1/(1−α)²). */
  const average =
    variant === 'linear' ? 'O(1/(1−α)²)' : isOpen(variant) ? 'O(1/(1−α))' : 'O(1 + α)';
  return [
    { label: msg('cxHashSearch'), cost: average },
    { label: msg('cxHashInsert'), cost: average },
    { label: msg('cxHashRemove'), cost: average },
    { label: msg('cxHashWorst'), cost: 'O(n)' },
    { label: msg('cxHashResize'), cost: 'O(n + m)' },
  ];
}

export function analyzeHash(view: HashView): HashAnalysis {
  const open = isOpen(view.variant);
  const keys = keysOf(view);
  const n = keys.length;
  const m = view.m;
  const alpha = m > 0 ? n / m : 0;
  const alphaMax = alphaMaxOf(view.variant);
  const tombstones = view.slots.filter((slot) => slot.kind === 'tombstone').length;
  const usedBuckets = open
    ? view.slots.filter((slot) => slot.kind === 'key').length
    : view.chains.filter((chain) => chain.length > 0).length;
  const longest = open
    ? Math.max(0, ...clustersOf(view.slots).map((c) => c.length))
    : Math.max(0, ...view.chains.map((chain) => chain.length));
  const costs = keys.map((key) => costToFind(view, key)).filter((c): c is number => c !== null);
  const measuredHit = costs.length > 0 ? costs.reduce((a, b) => a + b, 0) / costs.length : null;
  const expected = expectedProbes(view.variant, alpha);
  return {
    n,
    m,
    alpha,
    alphaMax,
    overloaded: alpha > alphaMax,
    tombstones,
    usedBuckets,
    longest,
    measuredHit,
    expectedHit: n > 0 ? expected.hit : null,
    expectedMiss: expected.miss,
    complexity: complexityOf(view.variant),
  };
}
