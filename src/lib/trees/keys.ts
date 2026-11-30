import type { TreeKey, TreeVariant } from './types';
import { WORD_PATTERN } from './trie';

export type ParsedKey = { ok: true; key: TreeKey } | { ok: false; error: string };

export const KEY_RANGE = 999;

/** Valida el texto del campo de operación según la variante (DESIGN.md Parte VII). */
export function parseKey(variant: TreeVariant, text: string): ParsedKey {
  const raw = text.trim();
  if (variant === 'trie') {
    if (!WORD_PATTERN.test(raw)) {
      return { ok: false, error: 'Usa de 1 a 12 letras minúsculas sin acentos.' };
    }
    return { ok: true, key: raw };
  }
  if (!/^-?\d+$/.test(raw)) {
    return { ok: false, error: `Introduce un entero entre −${KEY_RANGE} y ${KEY_RANGE}.` };
  }
  const value = Number(raw);
  if (Math.abs(value) > KEY_RANGE) {
    return { ok: false, error: `La clave debe estar entre −${KEY_RANGE} y ${KEY_RANGE}.` };
  }
  return { ok: true, key: value };
}
