import { KEY_RANGE } from '../trees/keys';
import { msg, type Msg } from '../msg';

export type Parsed = { ok: true; value: number } | { ok: false; error: Msg };

/** Valor de un nodo: entero en −999…999 (DESIGN.md Parte VIII). */
export function parseValue(text: string): Parsed {
  const raw = text.trim();
  if (!/^-?\d+$/.test(raw)) {
    return { ok: false, error: msg('listValue', KEY_RANGE) };
  }
  const value = Number(raw);
  if (Math.abs(value) > KEY_RANGE) {
    return { ok: false, error: msg('listValueRange', KEY_RANGE) };
  }
  return { ok: true, value };
}

/** Posición: entero no negativo; el rango exacto depende de la operación y lo valida `ops.ts`. */
export function parseIndex(text: string): Parsed {
  const raw = text.trim();
  if (!/^\d+$/.test(raw)) {
    return { ok: false, error: msg('listIndex') };
  }
  return { ok: true, value: Number(raw) };
}
