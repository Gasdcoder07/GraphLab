import type { Messages } from '../i18n';

export type LabStatus = 'active' | 'design';

export type LabId = 'graphs' | 'linked-lists' | 'trees' | 'hash-maps';

/** Estructura de un módulo; el texto vive en el diccionario (`t.labs[id]`). */
export interface LabEntry {
  id: LabId;
  index: string;
  status: LabStatus;
  href?: string;
}

export interface LabModule extends LabEntry {
  name: string;
  domain: string;
  summary: string;
  detail: string;
  features: string[];
}

export const LAB_ENTRIES: LabEntry[] = [
  { id: 'graphs', index: '01', status: 'active', href: '#/grafos' },
  { id: 'linked-lists', index: '02', status: 'active', href: '#/listas' },
  { id: 'trees', index: '03', status: 'active', href: '#/arboles' },
  { id: 'hash-maps', index: '04', status: 'active', href: '#/hash' },
];

/** Módulos con el copy del idioma activo. */
export function localizeLabs(t: Messages): LabModule[] {
  return LAB_ENTRIES.map((entry) => ({ ...entry, ...t.labs[entry.id] }));
}
