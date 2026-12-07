import type { HashVariant } from './types';

/* Funciones hash y secuencias de sondeo de HASH/LAB (DESIGN.md Parte X). */

/** Módulo matemático: siempre en `0…m−1`, también para claves negativas. */
export const mod = (a: number, m: number): number => ((a % m) + m) % m;

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false;
  return true;
}

/** Primo más pequeño ≥ n. */
export function nextPrime(n: number): number {
  let p = Math.max(2, Math.ceil(n));
  while (!isPrime(p)) p += 1;
  return p;
}

/** Primo `R < m` del doble hash (el mayor posible). */
export function secondaryPrime(m: number): number {
  for (let p = m - 1; p >= 2; p -= 1) if (isPrime(p)) return p;
  return 1;
}

/** Función hash principal: `h(k) = k mod m`. */
export const h1 = (key: number, m: number): number => mod(key, m);

/** Segunda función del doble hash: `h₂(k) = R − (k mod R)`, nunca 0. */
export const h2 = (key: number, m: number): number => {
  const r = secondaryPrime(m);
  return r - mod(key, r);
};

/** Casilla del sondeo `i` (`i = 0` es `h(k)`). */
export function probeAt(variant: HashVariant, key: number, i: number, m: number): number {
  const h = h1(key, m);
  switch (variant) {
    case 'chaining':
      return h;
    case 'linear':
      return mod(h + i, m);
    case 'quadratic':
      return mod(h + i * i, m);
    case 'double':
      return mod(h + i * h2(key, m), m);
  }
}

/** Texto de `h(k)` (y de `h₂(k)` en el doble hash) para el chip de fórmula. */
export function hashFormula(variant: HashVariant, key: number, m: number): string {
  const base = `h(${key}) = ${key} mod ${m} = ${h1(key, m)}`;
  if (variant !== 'double') return base;
  const r = secondaryPrime(m);
  return `${base} · h₂(${key}) = ${r} − (${key} mod ${r}) = ${h2(key, m)}`;
}

/** Texto del sondeo `i` para el chip de fórmula. */
export function probeFormula(variant: HashVariant, key: number, i: number, m: number): string {
  const h = h1(key, m);
  const j = probeAt(variant, key, i, m);
  switch (variant) {
    case 'chaining':
      return `h(${key}) = ${h}`;
    case 'linear':
      return `h(${key}, ${i}) = (${h} + ${i}) mod ${m} = ${j}`;
    case 'quadratic':
      return `h(${key}, ${i}) = (${h} + ${i}²) mod ${m} = ${j}`;
    case 'double':
      return `h(${key}, ${i}) = (${h} + ${i}·${h2(key, m)}) mod ${m} = ${j}`;
  }
}

/** Fórmula general de la variante (panel de variantes). */
export function probeRule(variant: HashVariant, m: number): string {
  switch (variant) {
    case 'chaining':
      return `h(k) = k mod ${m} · T[h(k)] = lista`;
    case 'linear':
      return `h(k, i) = (k mod ${m} + i) mod ${m}`;
    case 'quadratic':
      return `h(k, i) = (k mod ${m} + i²) mod ${m}`;
    case 'double': {
      const r = secondaryPrime(m);
      return `h(k, i) = (k mod ${m} + i·h₂(k)) mod ${m} · h₂(k) = ${r} − (k mod ${r})`;
    }
  }
}
