import type { NodeId, OpResult, OpStats, StepKind, TraceStep, TreeView, TreeKey } from './types';
import { EMPTY_STATS } from './types';

/**
 * Acumula pasos de una operación. Cada paso guarda una foto (`view`) del modelo
 * en ese instante, así que los pasos son independientes del estado mutable del borrador.
 */
export class StepRecorder<M> {
  readonly steps: TraceStep[] = [];
  readonly stats: OpStats = EMPTY_STATS();
  private readonly toView: (model: M) => TreeView;

  constructor(toView: (model: M) => TreeView) {
    this.toView = toView;
  }

  push(
    kind: StepKind,
    message: string,
    model: M,
    focus: NodeId[] = [],
    path: NodeId[] = [],
    pivot?: NodeId,
  ): void {
    this.steps.push({
      kind,
      message,
      view: this.toView(model),
      focus: [...focus],
      path: [...path],
      ...(pivot !== undefined ? { pivot } : {}),
    });
  }

  result(model: M): OpResult<M> {
    return { model, steps: this.steps, stats: { ...this.stats } };
  }
}

/** Formato de claves en mensajes: palabras entre comillas, números tal cual. */
export function keyText(key: TreeKey): string {
  return typeof key === 'string' ? `«${key}»` : String(key);
}
