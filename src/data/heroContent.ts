/**
 * Enlaces del hero DS/LAB. El copy vive en el diccionario (`t.home`); aquí solo
 * las rutas reales del proyecto: Temario / Método / GitHub. El CTA del hero apunta a la
 * primera lección con vista (se calcula en `Hero.tsx` desde el currículo).
 */

/** Ids de sección existentes en la home; la etiqueta sale de `t.home.nav.links`. */
export const HERO_NAV_LINKS = ['laboratorios', 'metodo'] as const;

export const HERO_TITLE = 'DS/LAB';
