import { KEY_RANGE } from '../trees/keys';
import { msg, type Msg } from '../msg';

export type ParsedKey = { ok: true; value: number } | { ok: false; error: Msg };

/** Clave de la tabla: entero en −999…999 (DESIGN.md Parte X). */
export function parseHashKey(text: string): ParsedKey {
  const raw = text.trim();
  if (!/^-?\d+$/.test(raw) || Math.abs(Number(raw)) > KEY_RANGE) {
    return { ok: false, error: msg('keyInteger', KEY_RANGE) };
  }
  return { ok: true, value: Number(raw) };
}
