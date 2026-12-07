import { h1, hashFormula, nextPrime, probeAt, probeFormula } from './hashing';
import { cloneModel, emptyTable, HashRecorder, keysOf } from './trace';
import type { HashModel, HashResult, HashVariant } from './types';
import { isOpen, MAX_CAPACITY, MAX_CHAIN_KEYS } from './types';
import { msg, MsgError } from '../msg';

/*
 * Operaciones de HASH/LAB con traza (DESIGN.md Parte X). Todas son inmutables
 * y el último paso de cada traza es la vista canónica del modelo resultante.
 * Cada paso es un cálculo de hash o la visita a una casilla.
 */

export { emptyTable };

/** Evaluaciones de función hash por clave: el doble hash calcula también `h₂`. */
const hashCost = (variant: HashVariant) => (variant === 'double' ? 2 : 1);

/* ------------------------------------------------------------ encadenamiento */

function chainInsert(model: HashModel, key: number): HashResult {
  const rec = new HashRecorder();
  const j = h1(key, model.m);
  const chain = model.chains[j];
  const formula = hashFormula(model.variant, key, model.m);
  rec.stats.hashes += 1;
  rec.push('hash', msg('hashBucket', key, j), model, { incoming: key, focus: j, probes: [j], formula });
  if (chain.length === 0) {
    rec.push('probe', msg('chainEmpty', j), model, { incoming: key, focus: j, probes: [j], formula });
  }
  for (let p = 0; p < chain.length; p += 1) {
    rec.stats.probes += 1;
    rec.stats.comparisons += 1;
    if (chain[p] === key) {
      rec.push('found', msg('hashDuplicate', key, j), model, { focus: j, chainFocus: p, probes: [j], formula });
      return rec.result(model);
    }
    rec.push('traverse', msg('chainCompare', j, p, chain[p], key), model, {
      incoming: key,
      focus: j,
      chainFocus: p,
      probes: [j],
      formula,
    });
  }
  if (model.size >= MAX_CHAIN_KEYS) throw new MsgError(msg('hashChainLimit', MAX_CHAIN_KEYS));
  const next = cloneModel(model);
  next.chains[j].push(key);
  next.size += 1;
  rec.push('place', msg('chainAppend', key, j, next.chains[j].length, next.size, next.m), next, {
    focus: j,
    chainFocus: next.chains[j].length - 1,
    probes: [j],
    formula,
    changed: [j],
  });
  return rec.result(next);
}

/** Búsqueda en la cadena; `remove` desenlaza el nodo encontrado. */
function chainFind(model: HashModel, key: number, remove: boolean): HashResult {
  const rec = new HashRecorder();
  const j = h1(key, model.m);
  const chain = model.chains[j];
  const formula = hashFormula(model.variant, key, model.m);
  rec.stats.hashes += 1;
  rec.push('hash', msg('hashBucket', key, j), model, { incoming: key, focus: j, probes: [j], formula });
  for (let p = 0; p < chain.length; p += 1) {
    rec.stats.probes += 1;
    rec.stats.comparisons += 1;
    if (chain[p] === key) {
      if (!remove) {
        rec.push('found', msg('chainFound', key, j, p, p + 1), model, { focus: j, chainFocus: p, probes: [j], formula });
        return rec.result(model);
      }
      rec.push('found', msg('chainFound', key, j, p, p + 1), model, {
        incoming: key,
        focus: j,
        chainFocus: p,
        probes: [j],
        formula,
      });
      const next = cloneModel(model);
      next.chains[j].splice(p, 1);
      next.size -= 1;
      rec.push('remove', msg('chainRemoved', key, j, next.size, next.m), next, {
        focus: j,
        probes: [j],
        formula,
        changed: [j],
      });
      return rec.result(next);
    }
    rec.push('traverse', msg('chainCompare', j, p, chain[p], key), model, {
      incoming: key,
      focus: j,
      chainFocus: p,
      probes: [j],
      formula,
    });
  }
  rec.push(
    'notFound',
    chain.length === 0 ? msg('chainNotFoundEmpty', key, j) : msg('chainNotFound', key, j, chain.length),
    model,
    { focus: j, probes: [j], formula },
  );
  return rec.result(model);
}

/* ----------------------------------------------------- direccionamiento abierto */

function openInsert(model: HashModel, key: number): HashResult {
  if (model.size >= model.m) throw new MsgError(msg('hashTableFull', model.size));
  const rec = new HashRecorder();
  const { variant, m } = model;
  const probes: number[] = [];
  rec.stats.hashes += hashCost(variant);
  const h = h1(key, m);
  rec.push('hash', msg('hashSlot', key, h), model, { incoming: key, focus: h, formula: hashFormula(variant, key, m) });

  let tomb: number | null = null;
  let target: number | null = null;
  for (let i = 0; i < m; i += 1) {
    const j = probeAt(variant, key, i, m);
    const formula = probeFormula(variant, key, i, m);
    probes.push(j);
    rec.stats.probes += 1;
    const slot = model.slots[j];
    const opts = { incoming: key, focus: j, probes, formula };
    if (slot.kind === 'empty') {
      rec.push('probe', msg('probeEmpty', i, j), model, opts);
      target = tomb ?? j;
      break;
    }
    if (slot.kind === 'tombstone') {
      rec.push('tombstone', msg(tomb === null ? 'probeTombRemember' : 'probeTombAgain', i, j), model, opts);
      tomb ??= j;
      continue;
    }
    rec.stats.comparisons += 1;
    if (slot.key === key) {
      rec.push('found', msg('hashDuplicate', key, j), model, { focus: j, probes, formula });
      return rec.result(model);
    }
    rec.push('compare', msg('probeCollision', i, j, slot.key, key), model, opts);
  }
  target ??= tomb;

  if (target === null) {
    rec.push('full', msg(variant === 'quadratic' ? 'hashNoSlotQuadratic' : 'hashNoSlot', key, probes.length), model, {
      probes,
    });
    return rec.result(model);
  }

  const next = cloneModel(model);
  const reused = next.slots[target].kind === 'tombstone';
  next.slots[target] = { kind: 'key', key };
  next.size += 1;
  if (reused) next.tombstones -= 1;
  rec.push(
    'place',
    msg(reused ? 'hashPlacedTomb' : 'hashPlaced', key, target, probes.length, next.size, next.m),
    next,
    { focus: target, probes, changed: [target] },
  );
  return rec.result(next);
}

/** Búsqueda por sondeo: salta lápidas y para en una casilla vacía. `remove` deja una lápida. */
function openFind(model: HashModel, key: number, remove: boolean): HashResult {
  const rec = new HashRecorder();
  const { variant, m } = model;
  const probes: number[] = [];
  rec.stats.hashes += hashCost(variant);
  const h = h1(key, m);
  rec.push('hash', msg('hashSlot', key, h), model, { incoming: key, focus: h, formula: hashFormula(variant, key, m) });

  for (let i = 0; i < m; i += 1) {
    const j = probeAt(variant, key, i, m);
    const formula = probeFormula(variant, key, i, m);
    probes.push(j);
    rec.stats.probes += 1;
    const slot = model.slots[j];
    const opts = { incoming: key, focus: j, probes, formula };
    if (slot.kind === 'empty') {
      rec.push('notFound', msg('hashNotFoundEmpty', i, j, key), model, { focus: j, probes, formula });
      return rec.result(model);
    }
    if (slot.kind === 'tombstone') {
      rec.push('tombstone', msg('probeTombSkip', i, j), model, opts);
      continue;
    }
    rec.stats.comparisons += 1;
    if (slot.key === key) {
      if (!remove) {
        rec.push('found', msg('hashFound', key, j, probes.length), model, { focus: j, probes, formula });
        return rec.result(model);
      }
      rec.push('found', msg('hashFound', key, j, probes.length), model, opts);
      const next = cloneModel(model);
      next.slots[j] = { kind: 'tombstone' };
      next.size -= 1;
      next.tombstones += 1;
      rec.push('remove', msg('hashTombstoned', key, j, next.size, next.m), next, { focus: j, probes, changed: [j] });
      return rec.result(next);
    }
    rec.push('compare', msg('probeCollision', i, j, slot.key, key), model, opts);
  }
  rec.push('notFound', msg('hashNotFoundAll', key, probes.length), model, { probes });
  return rec.result(model);
}

/* ------------------------------------------------------------------- públicas */

/** Inserta `key`. Una clave repetida o una tabla sin hueco alcanzable dejan el modelo igual. */
export function insert(model: HashModel, key: number): HashResult {
  return isOpen(model.variant) ? openInsert(model, key) : chainInsert(model, key);
}

export function search(model: HashModel, key: number): HashResult {
  return isOpen(model.variant) ? openFind(model, key, false) : chainFind(model, key, false);
}

/** Elimina `key`: desenlaza el nodo (encadenamiento) o deja una lápida (abierto). */
export function remove(model: HashModel, key: number): HashResult {
  if (model.size === 0) throw new MsgError(msg('hashEmptyRemove'));
  return isOpen(model.variant) ? openFind(model, key, true) : chainFind(model, key, true);
}

/** Capacidad tras redimensionar: el primo siguiente a `2m`. */
export const resizedCapacity = (m: number): number => nextPrime(2 * m);

/** Rehash a `nextPrime(2m)`: reinserta cada clave; las lápidas desaparecen. */
export function resize(model: HashModel): HashResult {
  const m2 = resizedCapacity(model.m);
  if (m2 > MAX_CAPACITY) throw new MsgError(msg('hashResizeMax', MAX_CAPACITY));
  const rec = new HashRecorder();
  const keys = keysOf(model);
  let next = emptyTable(model.variant, m2);
  rec.push('hash', msg('hashResizeStart', model.m, m2, keys.length, model.tombstones), next, { pending: keys });

  keys.forEach((key, index) => {
    const placed = silentInsert(next, key);
    rec.stats.hashes += hashCost(model.variant);
    rec.stats.probes += placed.probes.length;
    rec.stats.moves += 1;
    next = placed.model;
    const target = placed.probes[placed.probes.length - 1];
    rec.push('move', msg('hashMove', key, target, placed.probes.length), next, {
      pending: keys.slice(index + 1),
      focus: target,
      chainFocus: isOpen(next.variant) ? null : next.chains[target].length - 1,
      probes: placed.probes,
      formula: hashFormula(next.variant, key, m2),
      changed: [target],
    });
  });
  return rec.result(next);
}

/** Inserción sin traza (semillas y rehash). Devuelve las casillas sondeadas; sin hueco, el modelo no cambia. */
export function silentInsert(model: HashModel, key: number): { model: HashModel; probes: number[] } {
  const next = cloneModel(model);
  if (!isOpen(model.variant)) {
    const j = h1(key, model.m);
    if (next.chains[j].includes(key) || next.size >= MAX_CHAIN_KEYS) return { model, probes: [j] };
    next.chains[j].push(key);
    next.size += 1;
    return { model: next, probes: [j] };
  }
  const probes: number[] = [];
  let tomb: number | null = null;
  for (let i = 0; i < model.m; i += 1) {
    const j = probeAt(model.variant, key, i, model.m);
    probes.push(j);
    const slot = model.slots[j];
    if (slot.kind === 'key' && slot.key === key) return { model, probes };
    if (slot.kind === 'tombstone') tomb ??= j;
    if (slot.kind === 'empty') {
      const target = tomb ?? j;
      if (next.slots[target].kind === 'tombstone') next.tombstones -= 1;
      next.slots[target] = { kind: 'key', key };
      next.size += 1;
      return { model: next, probes: tomb === null ? probes : probes.slice(0, probes.indexOf(tomb) + 1) };
    }
  }
  if (tomb === null) return { model, probes };
  next.slots[tomb] = { kind: 'key', key };
  next.size += 1;
  next.tombstones -= 1;
  return { model: next, probes: probes.slice(0, probes.indexOf(tomb) + 1) };
}

/** Tabla con las claves dadas (las que no caben se descartan). */
export function fromKeys(variant: HashVariant, m: number, keys: number[]): HashModel {
  let model = emptyTable(variant, m);
  for (const key of keys) model = silentInsert(model, key).model;
  return model;
}
