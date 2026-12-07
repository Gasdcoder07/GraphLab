import { alphaMaxOf } from './analysis';
import { h1 } from './hashing';
import { probePathOf } from './representations';
import { keysOf } from './trace';
import type { HashModel, InvariantCheck, InvariantReport } from './types';
import { isOpen } from './types';
import { msg, raw } from '../msg';

/** Invariantes de la tabla, como badges (DESIGN.md Parte X). */
export function checkHash(model: HashModel): InvariantReport {
  const open = isOpen(model.variant);
  const keys = keysOf(model);
  const checks: InvariantCheck[] = [];

  const sizeOk = keys.length === model.size;
  checks.push({
    id: 'size',
    label: msg('hashSizeCheck'),
    ok: sizeOk,
    value: sizeOk ? msg('hashKeysCount', model.size) : raw(`${keys.length} ≠ ${model.size}`),
  });

  const unique = new Set(keys).size === keys.length;
  checks.push({ id: 'unique', label: msg('hashUnique'), ok: unique, value: unique ? msg('hashNoDuplicates') : msg('hashDuplicates') });

  const reachable = keys.every((key) =>
    open ? probePathOf(model, key) !== null : model.chains[h1(key, model.m)].includes(key),
  );
  checks.push({
    id: 'reach',
    label: msg('hashReachable'),
    ok: reachable,
    value: reachable ? msg(open ? 'hashFromHome' : 'hashInHomeBucket') : msg('hashLost'),
  });

  const alpha = model.m > 0 ? model.size / model.m : 0;
  const alphaMax = alphaMaxOf(model.variant);
  checks.push({ id: 'load', label: msg('hashLoad'), ok: alpha <= alphaMax, value: msg('hashAlphaVs', alpha, alphaMax) });

  if (open) {
    const tombs = model.slots.filter((slot) => slot.kind === 'tombstone').length;
    const ok = tombs === model.tombstones;
    checks.push({ id: 'tombs', label: msg('hashTombsCheck'), ok, value: ok ? msg('hashTombsCount', tombs) : raw(`${tombs} ≠ ${model.tombstones}`) });
  }

  return { ok: checks.every((c) => c.ok), checks };
}
