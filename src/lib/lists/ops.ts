import { chainOrder, link, ListRecorder, refText, type PushOptions } from './trace';
import type { Detached, ListModel, ListResult, ListVariant, NodeId } from './types';
import { isCircular, isDoubly, MAX_NODES } from './types';
import { msg, MsgError, type Msg } from '../msg';

/*
 * Operaciones de LISTA/LAB. Todas son inmutables: clonan el modelo, registran
 * cada reasignación de puntero como un paso y devuelven el modelo nuevo. El
 * último paso siempre es `toView(model)` del resultado.
 */

export function emptyList(variant: ListVariant): ListModel {
  return { variant, nodes: {}, head: null, tail: null, size: 0, nextId: 1 };
}

function clone(model: ListModel): ListModel {
  const nodes: ListModel['nodes'] = {};
  for (const key of Object.keys(model.nodes)) {
    const node = model.nodes[Number(key)];
    nodes[node.id] = { ...node };
  }
  return { ...model, nodes };
}

/** Borrador mutable de una operación: cada asignación de puntero cuenta como reenlace. */
class Draft {
  readonly m: ListModel;
  readonly rec = new ListRecorder();
  readonly doubly: boolean;
  readonly circular: boolean;

  constructor(model: ListModel) {
    this.m = clone(model);
    this.doubly = isDoubly(model.variant);
    this.circular = isCircular(model.variant);
  }

  val(id: NodeId | null): string {
    return refText(this.m, id);
  }

  create(value: number): NodeId {
    const id = this.m.nextId;
    this.m.nodes[id] = { id, value, next: null, prev: null };
    this.m.nextId += 1;
    this.m.size += 1;
    return id;
  }

  setNext(id: NodeId, to: NodeId | null): void {
    this.m.nodes[id].next = to;
    this.rec.stats.relinks += 1;
  }

  setPrev(id: NodeId, to: NodeId | null): void {
    this.m.nodes[id].prev = to;
    this.rec.stats.relinks += 1;
  }

  setHead(to: NodeId | null): void {
    this.m.head = to;
    this.rec.stats.relinks += 1;
  }

  setTail(to: NodeId | null): void {
    this.m.tail = to;
    this.rec.stats.relinks += 1;
  }

  push(kind: Parameters<ListRecorder['push']>[0], message: Msg, options: PushOptions = {}): void {
    this.rec.push(kind, message, this.m, options);
  }

  /** Sucesor de `id` dentro de la cadena (`null` al cerrar el ciclo en las circulares). */
  after(id: NodeId): NodeId | null {
    const next = this.m.nodes[id].next;
    return this.circular && next === this.m.head ? null : next;
  }
}

function guardCapacity(model: ListModel): void {
  if (model.size >= MAX_NODES) {
    throw new MsgError(msg('listFull', MAX_NODES));
  }
}

function guardNotEmpty(model: ListModel): void {
  if (model.size === 0) throw new MsgError(msg('listEmptyRemove'));
}

/** Primer nodo de una lista vacía: head y tail apuntan a él. */
function linkFirst(d: Draft, id: NodeId, detached: Detached): void {
  const pointers = { nuevo: id };
  if (d.circular) {
    d.setNext(id, id);
    if (d.doubly) d.setPrev(id, id);
    d.push('link', d.doubly ? msg('listSelfLoopDoubly') : msg('listSelfLoop'), {
      detached,
      pointers,
      focus: [id],
      changed: d.doubly ? [link(id, 'next'), link(id, 'prev')] : [link(id, 'next')],
    });
  }
  d.setHead(id);
  d.setTail(id);
  d.push('link', msg('listFirstNode'), { pointers, focus: [id], changed: ['head', 'tail'] });
}

function finish(d: Draft, message: Msg, focus: NodeId[]): ListResult {
  d.push('done', message, { focus });
  return d.rec.result(d.m);
}

export function insertHead(model: ListModel, value: number): ListResult {
  guardCapacity(model);
  const d = new Draft(model);
  const id = d.create(value);
  const detached: Detached = { id, at: -0.5 };
  const pointers = { nuevo: id };
  d.push('create', msg('listCreate', value), { detached, pointers, focus: [id] });

  const oldHead = d.m.head;
  if (oldHead === null) {
    linkFirst(d, id, detached);
  } else {
    const tail = d.m.tail as NodeId;
    d.setNext(id, oldHead);
    d.push('link', msg('listNewNextHead', d.val(oldHead)), { detached, pointers, focus: [id], changed: [link(id, 'next')] });
    if (d.doubly) {
      d.setPrev(oldHead, id);
      d.push('link', msg('listHeadPrevNew', d.val(oldHead), value), {
        detached,
        pointers,
        focus: [oldHead],
        changed: [link(oldHead, 'prev')],
      });
      if (d.circular) {
        d.setPrev(id, tail);
        d.push('link', msg('listNewPrevTail', d.val(tail)), { detached, pointers, focus: [id], changed: [link(id, 'prev')] });
      }
    }
    d.setHead(id);
    d.push('link', msg('listHeadIsNew', value), { pointers, focus: [id], changed: ['head'] });
    if (d.circular) {
      d.setNext(tail, id);
      d.push('link', msg('listTailNextNewHead'), {
        pointers,
        focus: [tail],
        changed: [link(tail, 'next')],
      });
    }
  }
  return finish(d, msg('listInsertedHead', value, d.m.size), [id]);
}

export function insertTail(model: ListModel, value: number): ListResult {
  guardCapacity(model);
  const d = new Draft(model);
  const id = d.create(value);
  const detached: Detached = { id, at: model.size };
  const pointers = { nuevo: id };
  d.push('create', msg('listCreate', value), { detached, pointers, focus: [id] });

  const oldTail = d.m.tail;
  if (oldTail === null) {
    linkFirst(d, id, detached);
  } else {
    const head = d.m.head as NodeId;
    if (d.doubly) {
      d.setPrev(id, oldTail);
      d.push('link', msg('listNewPrevTail', d.val(oldTail)), { detached, pointers, focus: [id], changed: [link(id, 'prev')] });
    }
    if (d.circular) {
      d.setNext(id, head);
      d.push('link', msg('listNewNextHeadClose', d.val(head)), {
        detached,
        pointers,
        focus: [id],
        changed: [link(id, 'next')],
      });
      if (d.doubly) {
        d.setPrev(head, id);
        d.push('link', msg('listHeadPrev'), { detached, pointers, focus: [head], changed: [link(head, 'prev')] });
      }
    }
    d.setNext(oldTail, id);
    d.push('link', msg('listTailNextNew', d.val(oldTail), value), {
      pointers,
      focus: [oldTail],
      changed: [link(oldTail, 'next')],
    });
    d.setTail(id);
    d.push('link', msg('listTailIsNew'), { pointers, focus: [id], changed: ['tail'] });
  }
  return finish(d, msg('listInsertedTail', value, d.m.size), [id]);
}

/** Avanza `curr` desde head hasta la posición `target`, registrando cada salto. */
function walkTo(d: Draft, target: number, withPrev: boolean): { prev: NodeId | null; curr: NodeId; path: NodeId[] } {
  let prev: NodeId | null = null;
  let curr = d.m.head as NodeId;
  const path = [curr];
  const pointers = () => (withPrev ? { prev, curr } : { curr });
  d.push('traverse', msg('listCurrHead', d.val(curr)), { path, pointers: pointers(), focus: [curr] });
  for (let k = 1; k <= target; k++) {
    prev = curr;
    curr = d.m.nodes[curr].next as NodeId;
    d.rec.stats.hops += 1;
    path.push(curr);
    d.push('traverse', msg('listCurrNext', k, d.val(curr)), { path, pointers: pointers(), focus: [curr] });
  }
  return { prev, curr, path };
}

export function insertAt(model: ListModel, index: number, value: number): ListResult {
  if (!Number.isInteger(index) || index < 0 || index > model.size) {
    throw new MsgError(msg('listInsertRange', model.size));
  }
  if (index === 0) return insertHead(model, value);
  if (index === model.size) return insertTail(model, value);
  guardCapacity(model);

  const d = new Draft(model);
  /* Se detiene en el nodo anterior a la posición: curr = nodo index − 1. */
  const { curr, path } = walkTo(d, index - 1, false);
  const id = d.create(value);
  const detached: Detached = { id, at: index - 0.5 };
  const after = d.m.nodes[curr].next as NodeId;
  const pointers = { curr, nuevo: id };
  d.push('create', msg('listCreateAfter', value, d.val(curr)), { detached, pointers, path, focus: [id] });

  d.setNext(id, after);
  d.push('link', msg('listNewNextCurrNext', d.val(after)), { detached, pointers, path, focus: [id], changed: [link(id, 'next')] });
  if (d.doubly) {
    d.setPrev(id, curr);
    d.push('link', msg('listNewPrevCurr', d.val(curr)), { detached, pointers, path, focus: [id], changed: [link(id, 'prev')] });
    d.setPrev(after, id);
    d.push('link', msg('listCurrNextPrevNew', d.val(after), value), {
      detached,
      pointers,
      path,
      focus: [after],
      changed: [link(after, 'prev')],
    });
  }
  d.setNext(curr, id);
  d.push('link', msg('listCurrNextNew', value, index), {
    pointers,
    path,
    focus: [curr],
    changed: [link(curr, 'next')],
  });
  return finish(d, msg('listInsertedAt', value, index, index - 1, d.m.size), [id]);
}

export function search(model: ListModel, value: number): ListResult {
  const d = new Draft(model);
  if (model.head === null) {
    d.push('notFound', msg('listSearchEmpty'));
    return { ...d.rec.result(d.m), model };
  }
  let curr: NodeId = model.head;
  const path: NodeId[] = [];
  for (let k = 0; ; k++) {
    path.push(curr);
    d.rec.stats.comparisons += 1;
    const current = d.m.nodes[curr].value;
    if (current === value) {
      d.push('found', msg('listFoundAfter', value, k, d.rec.stats.comparisons), {
        path,
        pointers: { curr },
        focus: [curr],
      });
      return { ...d.rec.result(d.m), model };
    }
    d.push('compare', msg('listCompare', value, k, current), { path, pointers: { curr }, focus: [curr] });
    const next = d.after(curr);
    if (next === null) break;
    curr = next;
    d.rec.stats.hops += 1;
  }
  d.push('notFound', msg('listNotFound', d.circular, value, d.rec.stats.comparisons), { path });
  return { ...d.rec.result(d.m), model };
}

/** Desenlaza `curr` (posición `index`, con su anterior `prev`) y libera el nodo. */
function unlink(d: Draft, index: number, prev: NodeId | null, curr: NodeId, path: NodeId[]): ListResult {
  const value = d.m.nodes[curr].value;
  const detached: Detached = { id: curr, at: index - 0.5 };
  const pointers = { prev, curr };
  const base = { detached, pointers, path };

  if (d.m.size === 1) {
    d.setHead(null);
    d.setTail(null);
    d.push('link', msg('listNowEmpty'), { ...base, focus: [curr], changed: ['head', 'tail'] });
  } else if (curr === d.m.head) {
    const newHead = d.m.nodes[curr].next as NodeId;
    const tail = d.m.tail as NodeId;
    d.setHead(newHead);
    d.push('link', msg('listHeadNext', d.val(newHead)), { ...base, focus: [newHead], changed: ['head'] });
    if (d.circular) {
      d.setNext(tail, newHead);
      d.push('link', msg('listTailNextSkip', d.val(newHead)), {
        ...base,
        focus: [tail],
        changed: [link(tail, 'next')],
      });
    }
    if (d.doubly) {
      d.setPrev(newHead, d.circular ? tail : null);
      d.push('link', d.circular ? msg('listHeadPrevTail', d.val(tail)) : msg('listHeadPrevNull'), {
        ...base,
        focus: [newHead],
        changed: [link(newHead, 'prev')],
      });
    }
  } else {
    const before = prev as NodeId;
    const after = d.m.nodes[curr].next;
    d.setNext(before, after);
    d.push('link', msg('listPrevNextSkip', d.val(after), d.val(before), value), {
      ...base,
      focus: [before],
      changed: [link(before, 'next')],
    });
    if (curr === d.m.tail) {
      d.setTail(before);
      d.push('link', msg('listTailPrev', d.val(before)), { ...base, focus: [before], changed: ['tail'] });
      if (d.doubly && d.circular) {
        const head = d.m.head as NodeId;
        d.setPrev(head, before);
        d.push('link', msg('listHeadPrevTailShort'), { ...base, focus: [head], changed: [link(head, 'prev')] });
      }
    } else if (d.doubly && after !== null) {
      d.setPrev(after, before);
      d.push('link', msg('listCurrNextPrevPrev', d.val(after), d.val(before)), {
        ...base,
        focus: [after],
        changed: [link(after, 'prev')],
      });
    }
  }

  d.m.size -= 1;
  d.push('remove', msg('listFree', value), { ...base, focus: [curr] });
  delete d.m.nodes[curr];
  return finish(d, msg('listRemovedAt', value, index, d.m.size), prev !== null && d.m.nodes[prev] ? [prev] : []);
}

export function removeValue(model: ListModel, value: number): ListResult {
  guardNotEmpty(model);
  const d = new Draft(model);
  let prev: NodeId | null = null;
  let curr = model.head as NodeId;
  const path: NodeId[] = [];
  for (let k = 0; ; k++) {
    path.push(curr);
    d.rec.stats.comparisons += 1;
    const current = d.m.nodes[curr].value;
    const match = current === value;
    d.push(match ? 'found' : 'compare', match ? msg('listFoundAt', value, k) : msg('listCompare', value, k, current), {
      path,
      pointers: { prev, curr },
      focus: [curr],
    });
    if (match) return unlink(d, k, prev, curr, path);
    const next = d.after(curr);
    if (next === null) break;
    prev = curr;
    curr = next;
    d.rec.stats.hops += 1;
  }
  d.push('notFound', msg('listNotInList', value), { path });
  return { ...d.rec.result(d.m), model };
}

export function removeAt(model: ListModel, index: number): ListResult {
  guardNotEmpty(model);
  if (!Number.isInteger(index) || index < 0 || index >= model.size) {
    throw new MsgError(msg('listRemoveRange', model.size - 1));
  }
  const d = new Draft(model);
  const { prev, curr, path } = walkTo(d, index, true);
  return unlink(d, index, prev, curr, path);
}

/**
 * Elimina el último nodo. En las dobles llega por `tail.prev` sin recorrer
 * (`O(1)`, el `popBack` de la deque); en las simples recorre hasta el penúltimo.
 */
export function removeTail(model: ListModel): ListResult {
  guardNotEmpty(model);
  const index = model.size - 1;
  if (!isDoubly(model.variant) || model.size === 1) return removeAt(model, index);
  const d = new Draft(model);
  const curr = model.tail as NodeId;
  const prev = model.nodes[curr].prev as NodeId;
  const path = [curr];
  d.push('traverse', msg('listCurrTail', d.val(curr), d.val(prev)), { path, pointers: { prev, curr }, focus: [curr] });
  return unlink(d, index, prev, curr, path);
}

export function reverse(model: ListModel): ListResult {
  const d = new Draft(model);
  if (model.size <= 1) {
    d.push('done', model.size === 0 ? msg('listReverseEmpty') : msg('listReverseSingle'));
    return { ...d.rec.result(d.m), model };
  }
  /* Los nodos conservan su casilla durante la traza; solo cambian las flechas. */
  const order = chainOrder(model);
  const oldHead = d.m.head as NodeId;
  const oldTail = d.m.tail as NodeId;

  if (d.doubly) {
    let curr: NodeId = oldHead;
    for (let k = 0; k < model.size; k++) {
      const node = d.m.nodes[curr];
      const next = node.next;
      const prevPtr = node.prev;
      d.setNext(curr, prevPtr);
      d.setPrev(curr, next);
      d.push('link', msg('listSwapLinks', node.value), {
        order,
        pointers: { curr },
        focus: [curr],
        changed: [link(curr, 'next'), link(curr, 'prev')],
      });
      if (k < model.size - 1) d.rec.stats.hops += 1;
      curr = next as NodeId;
    }
  } else {
    let prev: NodeId | null = d.circular ? oldTail : null;
    let curr: NodeId = oldHead;
    d.push('traverse', msg('listReverseStart', d.circular ? `tail (${d.val(oldTail)})` : 'NULL', d.val(oldHead)), {
      order,
      pointers: { prev, curr },
      focus: [curr],
    });
    for (let k = 0; k < model.size; k++) {
      const next = d.m.nodes[curr].next;
      d.push('traverse', msg('listNextCurrNext', d.val(next)), { order, pointers: { prev, curr, next }, focus: [curr] });
      d.setNext(curr, prev);
      const flipped = curr;
      prev = curr;
      curr = next as NodeId;
      if (k < model.size - 1) d.rec.stats.hops += 1;
      d.push('link', msg('listCurrNextPrev'), {
        order,
        pointers: { prev, curr: k < model.size - 1 ? curr : null },
        focus: [flipped],
        changed: [link(flipped, 'next')],
      });
    }
  }

  d.setHead(oldTail);
  d.setTail(oldHead);
  d.push('link', msg('listSwapEnds', d.val(oldTail), d.val(oldHead)), {
    order,
    focus: [oldTail, oldHead],
    changed: ['head', 'tail'],
  });
  return finish(d, msg('listReversed', d.rec.stats.relinks), [oldTail]);
}

/** Construye una lista con los valores en orden (sin traza). */
export function fromValues(variant: ListVariant, values: number[]): ListModel {
  let model = emptyList(variant);
  for (const value of values.slice(0, MAX_NODES)) model = insertTail(model, value).model;
  return model;
}

/** Valores de head a tail. */
export function valuesOf(model: ListModel): number[] {
  return chainOrder(model).map((id) => model.nodes[id].value);
}
