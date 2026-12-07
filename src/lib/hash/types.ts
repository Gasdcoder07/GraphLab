import type { Msg } from '../msg';
/* Tipos de HASH/LAB (lógica pura, sin React). Ver DESIGN.md Parte X. */

import type { InvariantCheck, InvariantReport } from '../trees/types';

export type { InvariantCheck, InvariantReport };

/** Estrategia de resolución de colisiones. */
export type HashVariant = 'chaining' | 'linear' | 'quadratic' | 'double';

/** Casilla del direccionamiento abierto. La lápida marca un borrado perezoso. */
export type Slot = { kind: 'empty' } | { kind: 'key'; key: number } | { kind: 'tombstone' };

/** Modelo inmutable: cada operación devuelve uno nuevo. */
export interface HashModel {
  variant: HashVariant;
  /** Capacidad (número de casillas o cubetas). */
  m: number;
  /** Casillas (direccionamiento abierto); en encadenamiento todas vacías. */
  slots: Slot[];
  /** Cadenas por cubeta (encadenamiento); en direccionamiento abierto todas vacías. */
  chains: number[][];
  size: number;
  tombstones: number;
}

/** Foto del modelo que consumen el layout y el renderer. */
export interface HashView {
  variant: HashVariant;
  m: number;
  slots: Slot[];
  chains: number[][];
  /** Clave en curso (píldora flotante sobre la casilla del foco). */
  incoming: number | null;
  /** Claves pendientes de reinsertar durante `Redimensionar`. */
  pending: number[];
}

export type StepKind =
  | 'hash'
  | 'probe'
  | 'compare'
  | 'traverse'
  | 'tombstone'
  | 'place'
  | 'found'
  | 'notFound'
  | 'remove'
  | 'move'
  | 'full';

export interface HashStep {
  kind: StepKind;
  /** Mensaje independiente del idioma (ver `lib/msg.ts`). */
  message: Msg;
  view: HashView;
  /** Casilla (o cubeta) del paso. */
  focus: number | null;
  /** Posición en la cadena de la cubeta del foco (solo encadenamiento). */
  chainFocus: number | null;
  /** Casillas sondeadas hasta este paso, en orden (la primera es `h(k)`). */
  probes: number[];
  /** Cálculo del paso en notación matemática (`h(42) = 42 mod 11 = 9`). */
  formula: string | null;
  /** Casillas cuyo contenido cambia en este paso. */
  changed: number[];
}

export interface HashStats {
  /** Evaluaciones de función hash (`h` y `h₂`). */
  hashes: number;
  /** Casillas visitadas (o nodos de cadena recorridos). */
  probes: number;
  /** Comparaciones de claves. */
  comparisons: number;
  /** Claves reubicadas en un rehash. */
  moves: number;
}

export interface HashResult {
  model: HashModel;
  steps: HashStep[];
  stats: HashStats;
}

export interface HashParams {
  /** Número de claves de la semilla. */
  n: number;
  /** Capacidad inicial (primo). */
  m: number;
}

export const EMPTY_HASH_STATS = (): HashStats => ({ hashes: 0, probes: 0, comparisons: 0, moves: 0 });

/** Capacidades que ofrece el panel (primos: el sondeo cuadrático y el doble hash los necesitan). */
export const PRIME_CAPACITIES = [5, 7, 11, 13, 17, 19, 23];

/** Capacidad máxima tras redimensionar: con más casillas el lienzo deja de leerse. */
export const MAX_CAPACITY = 47;

/** Máximo de claves en encadenamiento (el abierto se limita a `m`). */
export const MAX_CHAIN_KEYS = 32;

export const isOpen = (variant: HashVariant): boolean => variant !== 'chaining';

/** Claves admitidas por la tabla actual. */
export const capacityOf = (model: { variant: HashVariant; m: number }): number =>
  isOpen(model.variant) ? model.m : MAX_CHAIN_KEYS;
