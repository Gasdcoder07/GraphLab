import { describe, expect, it } from 'vitest';
import { DICTIONARIES } from '../i18n';
import { DARK_PALETTE, readCanvasPalette } from '../lib/canvasPalette';
import { formatMsg, MsgError, type Msg } from '../lib/msg';
import { complexityOf } from '../lib/lists/analysis';
import { checkList } from '../lib/lists/checks';
import { parseIndex, parseValue } from '../lib/lists/keys';
import { insertAt, insertHead, insertTail, removeAt, removeValue, reverse, search, emptyList } from '../lib/lists/ops';
import { circularNote } from '../lib/lists/representations';
import { buildListSeed, LIST_VARIANT_IDS } from '../lib/lists/seeds';
import { toView } from '../lib/lists/trace';
import { parseKey } from '../lib/trees/keys';
import { TREE_ALGORITHMS, TREE_VARIANTS } from '../lib/trees/registry';
import { mulberry32 } from '../lib/trees/seeds';
import type { TreeKey, TreeParams } from '../lib/trees/types';

const LANGS = ['es', 'en'] as const;
const PARAMS: TreeParams = { n: 8, t: 2, heapKind: 'min' };
const WORDS = ['casa', 'cama', 'cal', 'sol', 'solar', 'luna', 'lunes', 'mar'];

/** Formatea en los dos idiomas y comprueba que el texto existe y no deja huecos sin resolver. */
function expectRendered(message: Msg): void {
  for (const lang of LANGS) {
    const text = formatMsg(DICTIONARIES[lang].lib, message);
    expect(text.trim().length, `${lang}:${message.id}`).toBeGreaterThan(0);
    expect(text, `${lang}:${message.id}`).not.toMatch(/undefined|NaN|\[object/);
  }
}

function caught(fn: () => unknown): Msg {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(MsgError);
    return (error as MsgError).msg;
  }
  throw new Error('se esperaba un MsgError');
}

describe('i18n: trazas de árboles', () => {
  for (const variant of TREE_VARIANTS) {
    it(`${variant}: todas las operaciones se traducen a ES y EN`, () => {
      const alg = TREE_ALGORITHMS[variant];
      const rand = mulberry32(7);
      const keyFor = (): TreeKey => (variant === 'trie' ? WORDS[Math.floor(rand() * WORDS.length)] : Math.floor(rand() * 40));
      let model = alg.empty(PARAMS);
      for (let i = 0; i < 60; i += 1) {
        const r = rand();
        const key = keyFor();
        const result = r < 0.55 ? alg.insert(model, key) : r < 0.8 ? alg.remove(model, key) : alg.search(model, key);
        result.steps.forEach((step) => expectRendered(step.message));
        model = result.model;
        for (const check of alg.check(model).checks) {
          expectRendered(check.label);
          expectRendered(check.value);
        }
      }
    });
  }

  it('los errores de entrada se traducen', () => {
    expectRendered((parseKey('bst', 'abc') as { error: Msg }).error);
    expectRendered((parseKey('bst', '5000') as { error: Msg }).error);
    expectRendered((parseKey('trie', 'Árbol') as { error: Msg }).error);
    expectRendered(caught(() => TREE_ALGORITHMS.trie.insert(TREE_ALGORITHMS.trie.empty(PARAMS), 3)));
  });
});

describe('i18n: trazas de listas', () => {
  for (const variant of LIST_VARIANT_IDS) {
    it(`${variant}: todas las operaciones se traducen a ES y EN`, () => {
      const results = [];
      let model = emptyList(variant);
      results.push(search(model, 1), reverse(model));
      expectRendered(caught(() => removeValue(model, 3)));
      for (const step of [insertHead, insertTail]) {
        const r = step(model, 4);
        results.push(r);
        model = r.model;
      }
      model = buildListSeed(variant, 'canonical', { n: 5 });
      for (const r of [
        insertHead(model, 1),
        insertTail(model, 2),
        insertAt(model, 2, 9),
        search(model, 25),
        search(model, 404),
        removeValue(model, 7),
        removeValue(model, 404),
        removeAt(model, 0),
        removeAt(model, model.size - 1),
        reverse(model),
      ]) {
        results.push(r);
      }
      for (const r of results) r.steps.forEach((s) => expectRendered(s.message));
      for (const c of checkList(model).checks) {
        expectRendered(c.label);
        expectRendered(c.value);
      }
      for (const row of complexityOf(variant)) expectRendered(row.label);
      const note = circularNote(toView(model));
      if (note) expectRendered(note);
      expectRendered(caught(() => removeAt(emptyList(variant), 0)));
      expectRendered(caught(() => insertAt(model, 99, 1)));
    });
  }

  it('los errores de entrada se traducen', () => {
    expectRendered((parseValue('x') as { error: Msg }).error);
    expectRendered((parseValue('5000') as { error: Msg }).error);
    expectRendered((parseIndex('-1') as { error: Msg }).error);
  });
});

describe('i18n: diccionarios', () => {
  it('EN no usa las comillas angulares del español', () => {
    expect(formatMsg(DICTIONARIES.en.lib, { id: 'keyExists', args: ['sol'] })).toContain('"sol"');
    expect(formatMsg(DICTIONARIES.es.lib, { id: 'keyExists', args: ['sol'] })).toContain('«sol»');
  });
});

describe('canvasPalette', () => {
  it('sin DOM devuelve la paleta oscura', () => {
    expect(readCanvasPalette()).toEqual(DARK_PALETTE);
  });
});
