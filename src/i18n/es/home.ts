/** Home: hero, nav, secciones bajo el hero, espécimen y footer. */
export const home = {
  nav: {
    brand: 'DS/LAB — inicio',
    sections: 'Secciones de la home',
    links: { laboratorios: 'Temario', metodo: 'Método' } as Record<string, string>,
  },
  main: 'Temario y método',
  /** Propuesta y CTA principal bajo el título (DESIGN.md §III.1). */
  hero: {
    title: 'Ve la estructura antes de escribir el código.',
    body: 'Listas, pilas, árboles y grafos que se mueven paso a paso, con la teoría al lado de cada operación.',
    cta: 'Empezar el temario',
  },
  sections: {
    labs: {
      kicker: '01 / Temario',
      title: 'Mapa de temas',
      lede: 'Siete temas en orden de estudio, de los fundamentos a los grafos. Cada tema reúne sus lecciones y, si está activo, un laboratorio libre.',
    },
    method: {
      kicker: '02 / Método',
      title: 'Cómo se estudia un tema',
      lede: 'El mismo ciclo en cada lección: leer la idea, ejecutarla paso a paso y probarla por tu cuenta.',
    },
  },
  selector: {
    group: 'Temas del currículo',
    modules: (n: string) => `${n} temas`,
    kicker: 'TEMA',
    lessons: (n: number) => `${n} lecciones`,
    features: 'OBJETIVOS',
    designNote: 'Tema en diseño: su laboratorio todavía no está implementado.',
    theoryNote: 'Tema de teoría: sus lecciones con laboratorio usan el de otro tema.',
    view: 'Ver tema',
    open: 'Abrir laboratorio',
  },
  method: {
    steps: (n: string) => `${n} pasos`,
    step: (i: string) => `Paso ${i}`,
    items: [
      { title: 'Leer', description: 'Cada lección explica la estructura con texto, código y tablas, con el laboratorio al lado.' },
      { title: 'Ejecutar', description: 'La operación llega preparada: la lanzas y avanzas paso a paso sobre la estructura.' },
      { title: 'Experimentar', description: 'En el laboratorio libre cambias variantes, valores y semillas, y contrastas con sus representaciones.' },
    ],
  },
  footer: {
    brand: 'DSLAB · LABORATORIO DE ESTRUCTURAS',
    summary: (topics: string, lessons: string, labs: string) =>
      `${topics} TEMAS · ${lessons} LECCIONES · ${labs} LABORATORIOS`,
    newTab: (label: string) => `${label} (abre en una pestaña nueva)`,
    aboutKicker: '03 / Sobre el proyecto',
    aboutTitle: 'Hecho para aprender',
    about:
      'Proyecto personal, libre y gratuito para aprender estructuras de datos viéndolas moverse paso a paso. Hecho por un estudiante, para estudiantes. Sin cuentas, sin anuncios, sin rastreo.',
    madeBy: (author: string) => `Hecho por ${author}`,
    contactKicker: 'Contacto',
    contactLabel: 'Contacto del autor',
    contact: { email: 'Email', github: 'GitHub', linkedin: 'LinkedIn', web: 'Web' },
  },
};
