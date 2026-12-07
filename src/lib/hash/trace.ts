import type { HashModel, HashResult, HashStep, HashVariant, HashView, Slot, StepKind } from './types';
import { EMPTY_HASH_STATS } from './types';
import type { Msg } from '../msg';

export interface ViewOptions {
  incoming?: number | null;
  pending?: number[];
}

/** Tabla vacía de capacidad `m`. */
export function emptyTable(variant: HashVariant, m: number): HashModel {
  return {
    variant,
    m,
    slots: Array.from({ length: m }, (): Slot => ({ kind: 'empty' })),
    chains: Array.from({ length: m }, () => []),
    size: 0,
    tombstones: 0,
  };
}

/** Copia profunda: las operaciones nunca mutan el modelo recibido. */
export function cloneModel(model: HashModel): HashModel {
  return {
    ...model,
    slots: model.slots.map((slot) => ({ ...slot })),
    chains: model.chains.map((chain) => [...chain]),
  };
}

/** Foto inmutable del modelo. Sin opciones, es la vista canónica del modelo. */
export function toView(model: HashModel, options: ViewOptions = {}): HashView {
  return {
    variant: model.variant,
    m: model.m,
    slots: model.slots.map((slot) => ({ ...slot })),
    chains: model.chains.map((chain) => [...chain]),
    incoming: options.incoming ?? null,
    pending: [...(options.pending ?? [])],
  };
}

export interface PushOptions extends ViewOptions {
  focus?: number | null;
  chainFocus?: number | null;
  probes?: number[];
  formula?: string | null;
  changed?: number[];
}

/** Acumula los pasos de una operación con una foto de la vista en cada uno. */
export class HashRecorder {
  readonly steps: HashStep[] = [];
  readonly stats = EMPTY_HASH_STATS();

  push(kind: StepKind, message: Msg, model: HashModel, options: PushOptions = {}): void {
    this.steps.push({
      kind,
      message,
      view: toView(model, options),
      focus: options.focus ?? null,
      chainFocus: options.chainFocus ?? null,
      probes: [...(options.probes ?? [])],
      formula: options.formula ?? null,
      changed: [...(options.changed ?? [])],
    });
  }

  result(model: HashModel): HashResult {
    return { model, steps: this.steps, stats: { ...this.stats } };
  }
}

/** Claves de la tabla en orden de casilla (y de cadena). */
export function keysOf(model: { slots: Slot[]; chains: number[][] }): number[] {
  const keys: number[] = [];
  model.slots.forEach((slot, i) => {
    if (slot.kind === 'key') keys.push(slot.key);
    keys.push(...(model.chains[i] ?? []));
  });
  return keys;
}
