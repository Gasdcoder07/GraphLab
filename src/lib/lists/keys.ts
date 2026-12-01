import { KEY_RANGE } from '../trees/keys';

export type Parsed = { ok: true; value: number } | { ok: false; error: string };

/** Valor de un nodo: entero en −999…999 (DESIGN.md Parte VIII). */
export function parseValue(text: string): Parsed {
  const raw = text.trim();
  if (!/^-?\d+$/.test(raw)) {
    return { ok: false, error: `Introduce un valor entero entre −${KEY_RANGE} y ${KEY_RANGE}.` };
  }
  const value = Number(raw);
  if (Math.abs(value) > KEY_RANGE) {
    return { ok: false, error: `El valor debe estar entre −${KEY_RANGE} y ${KEY_RANGE}.` };
  }
  return { ok: true, value };
}

/** Posición: entero no negativo; el rango exacto depende de la operación y lo valida `ops.ts`. */
export function parseIndex(text: string): Parsed {
  const raw = text.trim();
  if (!/^\d+$/.test(raw)) {
    return { ok: false, error: 'Introduce una posición entera mayor o igual que 0.' };
  }
  return { ok: true, value: Number(raw) };
}
