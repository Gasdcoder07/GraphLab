import type { InvariantCheck, InvariantReport, ListModel, NodeId } from './types';
import { isCircular, isDoubly } from './types';
import { msg, raw } from '../msg';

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
  checks.push({ id: 'length', label: msg('listLength'), ok: lengthOk, value: lengthOk ? msg('listReachable', model.size) : raw(`${visited.length} ≠ ${model.size}`) });

  const tailNode = model.tail !== null ? model.nodes[model.tail] : undefined;
  if (circular) {
    const closed = empty ? model.tail === null : repeated && end === model.head && tailNode?.next === model.head;
    checks.push({ id: 'closure', label: msg('listClosure'), ok: closed, value: empty ? msg('listEmptyValue') : closed ? raw('tail.next = head') : msg('listOpenCycle') });
  } else {
    const terminated = empty ? model.tail === null : !repeated && end === null && tailNode?.next === null;
    checks.push({ id: 'closure', label: msg('listEnd'), ok: terminated, value: empty ? msg('listEmptyValue') : terminated ? raw('tail.next = NULL') : msg('listUnexpectedCycle') });
  }

  const lastOk = empty ? model.tail === null : visited[visited.length - 1] === model.tail;
  checks.push({ id: 'tail', label: msg('listTailPointer'), ok: lastOk, value: empty ? raw('NULL') : lastOk ? msg('listLastNode') : msg('listOffset') });

  if (doubly) {
    let consistent = true;
    for (const id of visited) {
      const next = model.nodes[id].next;
      if (next !== null && model.nodes[next]?.prev !== id) consistent = false;
    }
    const headNode = model.head !== null ? model.nodes[model.head] : undefined;
    const headPrevOk = empty || headNode?.prev === (circular ? model.tail : null);
    const ok = consistent && headPrevOk;
    checks.push({ id: 'links', label: msg('listDoubleLinks'), ok, value: ok ? raw('next.prev = x') : msg('listPrevBad') });
  } else {
    const noPrev = Object.values(model.nodes).every((node) => node.prev === null);
    checks.push({ id: 'links', label: msg('listOneWay'), ok: noPrev, value: noPrev ? msg('listOnlyNext') : msg('listPrevPresent') });
  }

  return { ok: checks.every((c) => c.ok), checks };
}
