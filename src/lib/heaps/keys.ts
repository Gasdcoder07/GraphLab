import { parseValue } from '../lists/keys';
import { msg, type Msg } from '../msg';
import { MAX_HEAP } from './types';

export { parseValue as parseHeapKey };

export type ParsedList = { ok: true; values: number[] } | { ok: false; error: Msg };

/**
 * Lista de valores para `build`, separados por espacios, comas o punto y coma.
 * Vacía = reconstruir el arreglo actual.
 */
export function parseValueList(text: string): ParsedList {
  const parts = text.split(/[\s,;]+/).filter(Boolean);
  if (parts.length > MAX_HEAP) return { ok: false, error: msg('heapListTooLong', MAX_HEAP) };
  const values: number[] = [];
  for (const part of parts) {
    const parsed = parseValue(part);
    if (!parsed.ok) return { ok: false, error: parsed.error };
    values.push(parsed.value);
  }
  return { ok: true, values };
}
