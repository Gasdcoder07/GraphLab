import { describe, expect, it } from 'vitest';
import { parseKey } from '../../lib/trees/keys';

describe('parseKey', () => {
  it('acepta enteros en rango para variantes numéricas', () => {
    expect(parseKey('bst', ' 42 ')).toEqual({ ok: true, key: 42 });
    expect(parseKey('avl', '-999')).toEqual({ ok: true, key: -999 });
  });
  it('rechaza decimales, texto y fuera de rango', () => {
    expect(parseKey('bst', '3.5').ok).toBe(false);
    expect(parseKey('rb', 'abc').ok).toBe(false);
    expect(parseKey('btree', '1000').ok).toBe(false);
  });
  it('acepta palabras minúsculas para el trie', () => {
    expect(parseKey('trie', 'casa')).toEqual({ ok: true, key: 'casa' });
    expect(parseKey('trie', 'Casa').ok).toBe(false);
    expect(parseKey('trie', 'año').ok).toBe(false);
  });
});
