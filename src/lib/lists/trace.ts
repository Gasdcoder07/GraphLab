import type {
  Detached,
  LinkRef,
  ListModel,
  ListResult,
  ListStep,
  ListView,
  NodeId,
  PointerName,
  StepKind,
} from './types';
import { EMPTY_LIST_STATS } from './types';
import type { Msg } from '../msg';

/**
 * Orden de los nodos encadenados desde `head`. Sigue `next` sin repetir nodos
 * (las circulares se cortan al volver a `head`); el nodo suelto se atraviesa
 * pero no ocupa casilla. Los nodos inalcanzables se añaden al final.
 */
export function chainOrder(model: ListModel, skip: NodeId | null = null): NodeId[] {
  const order: NodeId[] = [];
  const seen = new Set<NodeId>();
  let current = model.head;
  while (current !== null && !seen.has(current) && model.nodes[current]) {
    seen.add(current);
    if (current !== skip) order.push(current);
    current = model.nodes[current].next;
  }
  for (const key of Object.keys(model.nodes)) {
    const id = Number(key);
    if (!seen.has(id) && id !== skip) order.push(id);
  }
  return order;
}

export interface ViewOptions {
  detached?: Detached | null;
  /** Orden explícito (p. ej. durante `Invertir`, para que los nodos no se muevan). */
  order?: NodeId[];
}

/** Foto inmutable del modelo. Sin opciones, es la vista canónica del modelo. */
export function toView(model: ListModel, options: ViewOptions = {}): ListView {
  const detached = options.detached ?? null;
  const nodes: ListView['nodes'] = {};
  for (const key of Object.keys(model.nodes)) {
    const node = model.nodes[Number(key)];
    nodes[node.id] = { ...node };
  }
  const order = options.order
    ? options.order.filter((id) => model.nodes[id] && id !== detached?.id)
    : chainOrder(model, detached?.id ?? null);
  return { variant: model.variant, nodes, head: model.head, tail: model.tail, order, detached };
}

export interface PushOptions extends ViewOptions {
  focus?: NodeId[];
  path?: NodeId[];
  pointers?: Partial<Record<PointerName, NodeId | null>>;
  changed?: ListStep['changed'];
}

/** Acumula los pasos de una operación con una foto de la vista en cada uno. */
export class ListRecorder {
  readonly steps: ListStep[] = [];
  readonly stats = EMPTY_LIST_STATS();

  push(kind: StepKind, message: Msg, model: ListModel, options: PushOptions = {}): void {
    this.steps.push({
      kind,
      message,
      view: toView(model, options),
      focus: [...(options.focus ?? [])],
      path: [...(options.path ?? [])],
      pointers: { ...(options.pointers ?? {}) },
      changed: [...(options.changed ?? [])],
    });
  }

  result(model: ListModel): ListResult {
    return { model, steps: this.steps, stats: { ...this.stats } };
  }
}

export const link = (id: NodeId, kind: 'next' | 'prev'): LinkRef => `${id}:${kind}`;

/** Texto de un puntero en mensajes: valor del nodo o `NULL`. */
export function refText(model: ListModel, id: NodeId | null): string {
  return id === null ? 'NULL' : String(model.nodes[id]?.value ?? '?');
}
