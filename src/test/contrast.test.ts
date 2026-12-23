import { describe, expect, it } from 'vitest';
import css from '../styles/tokens.css?raw';

/*
 * Contraste WCAG de los tokens (ACCESIBILIDAD.md). Las superficies se componen
 * como en la página: tarjeta = `--hero-block-bg` sobre `--hero-ink`, filas =
 * `--hero-block-bg-hover/active` sobre la tarjeta, inset sobre la tarjeta.
 */

type RGB = [number, number, number];
type RGBA = [number, number, number, number];

function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`sin bloque ${selector}`);
  const body = css.slice(start, css.indexOf('\n}', start));
  const vars: Record<string, string> = {};
  for (const m of body.matchAll(/(--[\w-]+):\s*([^;]+);/g)) vars[m[1]] = m[2].trim();
  return vars;
}

const dark = block(':root');
const light = { ...dark, ...block(":root[data-theme='light']") };

function parse(value: string): RGBA {
  const hex = value.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const h = hex[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(1) as RGBA;
  }
  const rgba = value.match(/^rgba?\(([^)]+)\)$/);
  if (rgba) {
    const [r, g, b, a = 1] = rgba[1].split(',').map((s) => Number(s.trim()));
    return [r, g, b, a];
  }
  throw new Error(`color no soportado: ${value}`);
}

const over = (fg: RGBA, bg: RGB): RGB => [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3])) as RGB;

function luminance(c: RGB): number {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: RGB, b: RGB): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function surfaces(t: Record<string, string>): Record<string, RGB> {
  const solid = (name: string) => over(parse(t[name]), [0, 0, 0]);
  const ink = solid('--hero-ink');
  const card = over(parse(t['--hero-block-bg']), ink);
  return {
    ink,
    card,
    row: over(parse(t['--hero-block-bg-hover']), card),
    rowActive: over(parse(t['--hero-block-bg-active']), card),
    inset: over(parse(t['--hero-inset']), card),
    pill: over(parse(t['--hero-cta-bg']), ink),
  };
}

const THEMES = { dark, light } as const;

describe.each(Object.entries(THEMES))('contraste · tema %s', (_name, t) => {
  const bgs = surfaces(t);
  const worst = (token: string) => {
    const fg = over(parse(t[token]), [0, 0, 0]);
    return Math.min(...Object.values(bgs).map((bg) => ratio(fg, bg)));
  };

  it.each([
    '--hero-text',
    '--hero-text-secondary',
    '--hero-text-tertiary',
    '--hero-text-muted',
    '--hero-text-faint',
    '--hero-accent',
  ])('%s ≥ 4.5:1 (AA) en toda superficie', (token) => {
    expect(worst(token)).toBeGreaterThanOrEqual(4.5);
  });

  it('índice invertido: --hero-ink sobre --hero-accent ≥ 4.5:1 (AA)', () => {
    const solid = (name: string) => over(parse(t[name]), [0, 0, 0]);
    expect(ratio(solid('--hero-ink'), solid('--hero-accent'))).toBeGreaterThanOrEqual(4.5);
  });

  it('el cuerpo de la teoría (secondary) ≥ 7:1 (AAA)', () => {
    expect(worst('--hero-text-secondary')).toBeGreaterThanOrEqual(7);
  });

  it('la jerarquía de texto se conserva (muted más contrastado que faint)', () => {
    const vs = (token: string) => ratio(over(parse(t[token]), [0, 0, 0]), bgs.card);
    expect(vs('--hero-text-secondary')).toBeGreaterThan(vs('--hero-text-tertiary'));
    expect(vs('--hero-text-tertiary')).toBeGreaterThan(vs('--hero-text-muted'));
    expect(vs('--hero-text-muted')).toBeGreaterThan(vs('--hero-text-faint'));
  });

  it.each(['--canvas-rule', '--canvas-edge-faint'])('%s ≥ 3:1 (gráficos) sobre el lienzo', (token) => {
    const surface = over(parse(t['--canvas-surface']), [0, 0, 0]);
    expect(ratio(over(parse(t[token]), surface), surface)).toBeGreaterThanOrEqual(3);
  });

  it.each(['--canvas-label', '--canvas-fg-dim'])('%s ≥ 4.5:1 (texto del lienzo)', (token) => {
    const surface = over(parse(t['--canvas-surface']), [0, 0, 0]);
    expect(ratio(over(parse(t[token]), surface), surface)).toBeGreaterThanOrEqual(4.5);
  });
});
