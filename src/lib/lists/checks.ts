import type { InvariantCheck, InvariantReport, ListModel, NodeId } from './types';
import { isCircular, isDoubly } from './types';

/** Recorre `next` desde head hasta NULL, hasta repetir un nodo o hasta `limit` pasos. */
function walk(model: ListModel, limit: number): { visited: NodeId[]; end: NodeId | null; repeated: boolean } {
  const visited: NodeId[] = [];
  const seen = new Set<NodeId>();
  let current = model.head;
  while (current !== null && visited.length <= limit) {
    if (seen.has(current) || !model.nodes[current]) return { visited, end: current, repeated: true };
    seen.add(current);
    visited.push(current);
    current = model.nodes[current].next;
  }
  return { visited, end: current, repeated: false };
}

/** Invariantes estructurales de la lista, como badges (DESIGN.md Parte VIII). */
export function checkList(model: ListModel): InvariantReport {
  const doubly = isDoubly(model.variant);
  const circular = isCircular(model.variant);
  const total = Object.keys(model.nodes).length;
  const { visited, end, repeated } = walk(model, total + 1);
  const checks: InvariantCheck[] = [];
  const empty = model.head === null;

  const lengthOk = visited.length === model.size && total === model.size;
  checks.push({ id: 'length', label: 'Longitud', ok: lengthOk, value: lengthOk ? `${model.size} alcanzables` : `${visited.length} ≠ ${model.size}` });

  const tailNode = model.tail !== null ? model.nodes[model.tail] : undefined;
  if (circular) {
    const closed = empty ? model.tail === null : repeated && end === model.head && tailNode?.next === model.head;
    checks.push({ id: 'closure', label: 'Cierre', ok: closed, value: empty ? 'vacía' : closed ? 'tail.next = head' : 'ciclo abierto' });
  } else {
    const terminated = empty ? model.tail === null : !repeated && end === null && tailNode?.next === null;
    checks.push({ id: 'closure', label: 'Fin', ok: terminated, value: empty ? 'vacía' : terminated ? 'tail.next = NULL' : 'ciclo inesperado' });
  }

  const lastOk = empty ? model.tail === null : visited[visited.length - 1] === model.tail;
  checks.push({ id: 'tail', label: 'Puntero tail', ok: lastOk, value: empty ? 'NULL' : lastOk ? 'último nodo' : 'desfasado' });

  if (doubly) {
    let consistent = true;
    for (const id of visited) {
      const next = model.nodes[id].next;
      if (next !== null && model.nodes[next]?.prev !== id) consistent = false;
    }
    const headNode = model.head !== null ? model.nodes[model.head] : undefined;
    const headPrevOk = empty || headNode?.prev === (circular ? model.tail : null);
    const ok = consistent && headPrevOk;
    checks.push({ id: 'links', label: 'Enlaces dobles', ok, value: ok ? 'next.prev = x' : 'prev incoherente' });
  } else {
    const noPrev = Object.values(model.nodes).every((node) => node.prev === null);
    checks.push({ id: 'links', label: 'Un sentido', ok: noPrev, value: noPrev ? 'solo next' : 'prev presente' });
  }

  return { ok: checks.every((c) => c.ok), checks };
}
