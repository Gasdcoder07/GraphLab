/*
 * Paleta de los lienzos (GRAFO/LAB, ÁRBOL/LAB, LISTA/LAB y espécimen del hero).
 * Los valores viven en `tokens.css` como `--canvas-*` (uno por clave, en
 * kebab-case) para los dos temas; aquí solo se leen. `DARK_PALETTE` replica el
 * tema oscuro y sirve de respaldo sin DOM (tests en node) o si falta un token.
 *
 * La semántica es de polaridad, no de valor: `fg` es la tinta de máximo
 * contraste, `cutout` el color del fondo usado para recortar sobre la tinta,
 * `onSphere` el texto sobre la esfera «clara».
 */

export interface CanvasPalette {
  /** Fondo del lienzo y su viñeta / retícula de puntos. */
  surface: string;
  glow: string;
  grid: string;
  /** Tinta: texto y trazos principales. */
  fg: string;
  fgStrong: string;
  fgSoft: string;
  fgMuted: string;
  fgDim: string;
  /** Recorte (color del fondo) y texto sobre esfera clara. */
  cutout: string;
  onSphere: string;
  label: string;
  /** Aristas y reglas. */
  edge: string;
  edgeFaint: string;
  rule: string;
  /** Halo, velo y contornos de foco. */
  halo: string;
  wash: string;
  rim: string;
  rimActive: string;
  rimOnDark: string;
  badge: string;
  divider: string;
  dividerStrong: string;
  /** Degradados de esfera (luz → sombra). */
  sphere0: string;
  sphere1: string;
  sphere2: string;
  sphereDark0: string;
  sphereDark1: string;
  sphereDark2: string;
  box0: string;
  box1: string;
  box2: string;
  /** Espécimen del hero. */
  specimenEdge: string;
  specimenFog: string;
  /** Canales `r, g, b` de la mancha del espécimen. */
  specimenBloom: string;
}

export const DARK_PALETTE: CanvasPalette = {
  surface: '#080808',
  glow: 'rgba(255, 255, 255, 0.07)',
  grid: 'rgba(255, 255, 255, 0.075)',
  fg: '#f2f2f2',
  fgStrong: '#ffffff',
  fgSoft: '#e8e8e8',
  fgMuted: '#d8d8d8',
  fgDim: '#8a8a8a',
  cutout: '#050505',
  onSphere: '#0b0b0b',
  label: 'rgba(242, 242, 242, 0.62)',
  edge: 'rgba(255, 255, 255, 0.74)',
  edgeFaint: 'rgba(255, 255, 255, 0.4)',
  rule: 'rgba(125, 125, 125, 0.7)',
  halo: 'rgba(255, 255, 255, 0.22)',
  wash: 'rgba(255, 255, 255, 0.12)',
  rim: 'rgba(255, 255, 255, 0.35)',
  rimActive: 'rgba(255, 255, 255, 0.85)',
  rimOnDark: 'rgba(255, 255, 255, 0.7)',
  badge: 'rgba(5, 5, 5, 0.94)',
  divider: 'rgba(5, 5, 5, 0.55)',
  dividerStrong: 'rgba(5, 5, 5, 0.75)',
  sphere0: '#e6e6e6',
  sphere1: '#8a8a8a',
  sphere2: '#2a2a2a',
  sphereDark0: '#5a5a5a',
  sphereDark1: '#262626',
  sphereDark2: '#0b0b0b',
  box0: '#e6e6e6',
  box1: '#9a9a9a',
  box2: '#4a4a4a',
  specimenEdge: '#cfd8b0',
  specimenFog: '#050505',
  specimenBloom: '242, 242, 238',
};

const KEYS = Object.keys(DARK_PALETTE) as (keyof CanvasPalette)[];

export function cssVarName(key: keyof CanvasPalette): string {
  return `--canvas-${key.replace(/[A-Z0-9]/g, (c) => `-${c.toLowerCase()}`)}`;
}

/** Lee la paleta del tema activo desde los tokens; sin DOM devuelve la oscura. */
export function readCanvasPalette(): CanvasPalette {
  if (typeof document === 'undefined' || typeof getComputedStyle === 'undefined') return DARK_PALETTE;
  const style = getComputedStyle(document.documentElement);
  const palette = { ...DARK_PALETTE };
  for (const key of KEYS) {
    const value = style.getPropertyValue(cssVarName(key)).trim();
    if (value) palette[key] = value;
  }
  return palette;
}
