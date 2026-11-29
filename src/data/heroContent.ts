/**
 * Copy y enlaces del hero DS/LAB.
 *
 * Los textos de los bloques son provisionales (documento DESIGNHERO.md); se
 * editan aquí sin tocar los componentes. Las rutas del nav son las reales del
 * proyecto: Laboratorios / Método / GitHub.
 */

export interface HeroNavLink {
  /** Id de sección existente en la home. */
  id: string;
  label: string;
}

export const HERO_NAV_LINKS: HeroNavLink[] = [
  { id: 'laboratorios', label: 'Laboratorios' },
  { id: 'metodo', label: 'Método' },
];

export const HERO_CTA = {
  label: 'Entrar al laboratorio',
  href: '#/grafos',
};

export const HERO_BRAND = {
  name: 'DS/LAB',
  tagline: 'Estructuras de datos y matemáticas',
  title: 'DS/LAB',
};

export const LEETCODE_BLOCK = {
  label: 'Ayuda para LeetCode',
  title: 'Ve la estructura antes de escribir el código.',
  body: 'Listas enlazadas, árboles y grafos se mueven y se transforman en 3D para que entiendas qué hace cada puntero, cada arista y cada recorrido.',
};

export const WHY_BLOCK = {
  label: 'Por qué importa',
  body: 'Casi todo problema de entrevista es una estructura de datos disfrazada. Si la reconoces, la solución se vuelve un patrón.',
  linkLabel: 'Explorar estructuras',
  linkHref: '#laboratorios',
};
