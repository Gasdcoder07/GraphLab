/**
 * Estructura de las secciones de la home bajo el hero (registro del hero, §IV).
 * El copy vive en el diccionario (`t.home`); aquí ids, índices y glifos.
 */

import { CURRICULUM } from "./curriculum";

export type HomeSectionKey = "labs" | "method";

/** Ids de ancla de cada sección (estables entre idiomas). */
export const HOME_SECTION_IDS: Record<HomeSectionKey, string> = {
  labs: "laboratorios",
  method: "metodo",
};

export const REPO = {
  label: "GITHUB / GASDCODER07/GRAPHLAB",
  href: "https://github.com/gasdcoder07/GraphLab",
};

export const pad2 = (n: number) => String(n).padStart(2, "0");

/** Conteos del footer, derivados del currículo (nunca escritos a mano). */
export const LAB_COUNTS = {
  topics: CURRICULUM.length,
  lessons: CURRICULUM.reduce((sum, topic) => sum + topic.lessons.length, 0),
  labs: CURRICULUM.filter((topic) => topic.lab !== null).length,
};

export type ContactId = "email" | "github" | "linkedin" | "web";

/**
 * Autoría y contacto del footer. `label` es el valor visible (dato, no copy:
 * no se traduce). Sin `href` se muestra como texto, sin enlace. TODO: sustituir los placeholders por los datos reales.
 */
export const CONTACT: {
  author: string;
  links: { id: ContactId; href?: string; label: string }[];
} = {
  author: "gasdcoder07",
  links: [
    {
      id: "email",
      label: "greco.2007.serna@gmail.com",
    }, // TODO: rellenar
    {
      id: "github",
      href: "https://github.com/gasdcoder07",
      label: "github.com/gasdcoder07",
    },
    {
      id: "linkedin",
      href: "https://www.linkedin.com/in/gasdcoder07",
      label: "linkedin.com/in/gasdcoder07",
    }, // TODO: rellenar
    {
      id: "web",
      href: "https://gasdcoder07.vercel.app",
      label: "gasdcoder07.vercep.app",
    }, // TODO: rellenar
  ],
};
