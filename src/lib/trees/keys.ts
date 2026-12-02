import type { TreeKey, TreeVariant } from './types';
import { WORD_PATTERN } from './trie';
import { msg, type Msg } from '../msg';

export type ParsedKey = { ok: true; key: TreeKey } | { ok: false; error: Msg };

export const KEY_RANGE = 999;

/** Valida el texto del campo de operación según la variante (DESIGN.md Parte VII). */
export function parseKey(variant: TreeVariant, text: string): ParsedKey {
  const raw = text.trim();
  if (variant === 'trie') {
    if (!WORD_PATTERN.test(raw)) {
      return { ok: false, error: msg('keyWord') };
    }
    return { ok: true, key: raw };
  }
  if (!/^-?\d+$/.test(raw)) {
    return { ok: false, error: msg('keyInteger', KEY_RANGE) };
  }
  const value = Number(raw);
  if (Math.abs(value) > KEY_RANGE) {
    return { ok: false, error: msg('keyRange', KEY_RANGE) };
  }
  return { ok: true, key: value };
}
