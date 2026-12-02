import { describe, expect, it } from 'vitest';
import { TREE_ALGORITHMS } from '../../lib/trees/registry';
import { TREE_VARIANTS } from '../../lib/trees/registry';
import { mulberry32 } from '../../lib/trees/seeds';
import type { TreeKey, TreeParams } from '../../lib/trees/types';
import { formatMsg } from '../../lib/msg';
import { DICTIONARIES } from '../../i18n';

const PARAMS: TreeParams = { n: 0, heapKind: 'min', t: 3 };

const keyFor = (variant: string, rand: () => number): TreeKey =>
  variant === 'trie'
    ? ['sol', 'solo', 'sofa', 'casa', 'cara', 'mar', 'marca', 'tren'][Math.floor(rand() * 8)]
    : 1 + Math.floor(rand() * 40);

describe.each(TREE_VARIANTS)('%s: trazas', (variant) => {
  const alg = TREE_ALGORITHMS[variant];

  it('el último paso coincide con la vista del modelo final y ningún mensaje está vacío', () => {
    const rand = mulberry32(99);
    let model = alg.empty(PARAMS);
    for (let i = 0; i < 80; i += 1) {
      const key = keyFor(variant, rand);
      const op = rand() < 0.7 ? 'insert' : 'remove';
      const result = op === 'insert' ? alg.insert(model, key) : alg.remove(model, key);
      expect(result.steps.length).toBeGreaterThan(0);
      for (const step of result.steps) {
        for (const lang of ['es', 'en'] as const) {
          expect(formatMsg(DICTIONARIES[lang].lib, step.message).trim().length).toBeGreaterThan(0);
        }
      }
      expect(result.steps.at(-1)?.view).toEqual(alg.toView(result.model));
      model = result.model;
    }
  });

  it('buscar no modifica el modelo', () => {
    const rand = mulberry32(4);
    let model = alg.empty(PARAMS);
    for (let i = 0; i < 10; i += 1) model = alg.insert(model, keyFor(variant, rand)).model;
    const snapshot = JSON.stringify(model);
    const r = alg.search(model, keyFor(variant, rand));
    expect(r.model).toBe(model);
    expect(JSON.stringify(model)).toBe(snapshot);
  });

  it('insertar una clave repetida no cambia el modelo (salvo el heap)', () => {
    if (variant === 'heap' || variant === 'trie') return;
    let model = alg.empty(PARAMS);
    model = alg.insert(model, 7).model;
    model = alg.insert(model, 3).model;
    const r = alg.insert(model, 7);
    expect(r.model).toBe(model);
    expect(r.steps.some((s) => s.kind === 'found')).toBe(true);
  });
});
