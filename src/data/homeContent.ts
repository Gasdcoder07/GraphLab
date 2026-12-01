/**
 * Copy editorial de las secciones de la home bajo el hero (registro del hero, §IV).
 * Los módulos del selector viven en `labs.ts`; aquí solo el resto.
 */

import { LABS, STATUS_LABEL } from './labs';

export interface HomeSectionHead {
  id: string;
  kicker: string;
  title: string;
  /** Entradilla junto al titular. */
  lede: string;
}

/** Numeración continua tras el hero (el hero no lleva kicker, §III.10). */
export const HOME_SECTIONS = {
  labs: {
    id: 'laboratorios',
    kicker: '01 / Laboratorios',
    title: 'Selector de laboratorio',
    lede: 'Cada laboratorio aísla una estructura. Grafos, Listas enlazadas y Árboles ya están operativos; el resto se diseña sobre la misma base.',
  },
  method: {
    id: 'metodo',
    kicker: '02 / Método',
    title: 'Método en tres pasos',
    lede: 'El mismo ciclo en todos los laboratorios: construir la estructura, medirla y contrastar el resultado.',
  },
  roadmap: {
    id: 'hoja-de-ruta',
    kicker: '03 / Hoja de ruta',
    title: 'Estructuras matemáticas',
    lede: 'Módulos de matemáticas discretas previstos tras los laboratorios de estructuras de datos.',
  },
} satisfies Record<string, HomeSectionHead>;

export const LAB_DETAIL_COPY = {
  kicker: 'FICHA',
  featuresLabel: 'INCLUYE',
  designNote: 'Módulo en diseño. Su laboratorio todavía no está implementado.',
};

export interface MethodStep {
  index: string;
  title: string;
  description: string;
}

export const METHOD_STEPS: MethodStep[] = [
  {
    index: '01',
    title: 'Construir',
    description: 'Define la estructura con presets, parámetros y edición directa.',
  },
  {
    index: '02',
    title: 'Medir',
    description: 'Obtén propiedades, grados, conectividad y métricas derivadas.',
  },
  {
    index: '03',
    title: 'Verificar',
    description: 'Contrasta los resultados con matrices, fórmulas y estados visuales.',
  },
];

export interface RoadmapItem {
  glyph: string;
  name: string;
  description: string;
}

export const ROADMAP_ITEMS: RoadmapItem[] = [
  {
    glyph: '∪',
    name: 'Conjuntos',
    description: 'Unión, intersección, diferencia y complemento.',
  },
  {
    glyph: '≺',
    name: 'Relaciones',
    description: 'Reflexividad, simetría y transitividad.',
  },
  {
    glyph: 'A',
    name: 'Matrices',
    description: 'Operaciones sobre matrices de adyacencia e incidencia.',
  },
  {
    glyph: 'Σ',
    name: 'Combinatoria',
    description: 'Conteo de subgrafos, recorridos y configuraciones.',
  },
];

export const ROADMAP_STATUS = STATUS_LABEL.design;

export const ROADMAP_NOTE =
  'Las matrices A y M ya operan en el laboratorio de grafos; su estudio formal continúa en la hoja de ruta.';

export const REPO = {
  label: 'GITHUB / GASDCODER07/GRAPHLAB',
  href: 'https://github.com/gasdcoder07/GraphLab',
};

const pad = (n: number) => String(n).padStart(2, '0');
const activeCount = LABS.filter((lab) => lab.status === 'active').length;
const designCount = LABS.filter((lab) => lab.status === 'design').length;

/** Resumen global del footer, derivado de `LABS` (nunca escrito a mano). */
export const FOOTER_ITEMS = [
  'DSLAB · LABORATORIO DE ESTRUCTURAS',
  `${pad(LABS.length)} MÓDULOS · ${pad(activeCount)} ACTIVO · ${pad(designCount)} EN DISEÑO`,
  'REACT · TYPESCRIPT · VITE',
];
