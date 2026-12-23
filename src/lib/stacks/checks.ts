import { checkList } from '../lists/checks';
import { msg } from '../msg';
import { rearOf, type InvariantCheck, type InvariantReport, type StackModel } from './types';

/**
 * Invariantes en vivo. Sobre lista: los de la lista que la implementa. Sobre
 * arreglo: capacidad y ocupación (la pila, contigua desde 0; la cola, los
 * `size` casilleros desde `front` dando la vuelta y vacío el resto).
 */
export function checkStack(model: StackModel): InvariantReport {
  if (model.repr === 'list') return checkList(model.list);
  const { cells, front, size } = model.array;
  const m = cells.length;
  const occupied = new Set<number>();
  for (let k = 0; k < size; k += 1) occupied.add(model.variant === 'stack-array' ? k : (front + k) % m);
  const layoutOk = cells.every((cell, i) => (occupied.has(i) ? cell !== null : cell === null));
  const checks: InvariantCheck[] = [
    {
      id: 'capacity',
      label: msg('stackCapacity'),
      ok: size <= m,
      value: msg('stackCapacityValue', size, m),
    },
    model.variant === 'stack-array'
      ? { id: 'layout', label: msg('stackContiguous'), ok: layoutOk, value: layoutOk ? msg('heldF') : msg('violatedF') }
      : {
          id: 'layout',
          label: msg('ringIndexes'),
          ok: layoutOk && front < m,
          value: msg('ringIndexesValue', front, rearOf(model.array)),
        },
  ];
  return { ok: checks.every((c) => c.ok), checks };
}
