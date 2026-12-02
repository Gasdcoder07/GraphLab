/**
 * Estructura de las secciones de la home bajo el hero (registro del hero, §IV).
 * El copy vive en el diccionario (`t.home`); aquí ids, índices y glifos.
 */

import { LAB_ENTRIES } from './labs';

export type HomeSectionKey = 'labs' | 'method' | 'roadmap';

/** Ids de ancla de cada sección (estables entre idiomas). */
export const HOME_SECTION_IDS: Record<HomeSectionKey, string> = {
  labs: 'laboratorios',
  method: 'metodo',
  roadmap: 'hoja-de-ruta',
};

/** Glifos de la hoja de ruta, en el orden de `t.home.roadmap.items`. */
export const ROADMAP_GLYPHS = ['∪', '≺', 'A', 'Σ'];

export const REPO = {
  label: 'GITHUB / GASDCODER07/GRAPHLAB',
  href: 'https://github.com/gasdcoder07/GraphLab',
};

export const pad2 = (n: number) => String(n).padStart(2, '0');

/** Conteos del footer, derivados de los módulos (nunca escritos a mano). */
export const LAB_COUNTS = {
  total: LAB_ENTRIES.length,
  active: LAB_ENTRIES.filter((lab) => lab.status === 'active').length,
  design: LAB_ENTRIES.filter((lab) => lab.status === 'design').length,
};
