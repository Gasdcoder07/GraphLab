/** Home: hero, nav, secciones bajo el hero, espécimen y footer. */
export const home = {
  nav: {
    brand: 'DS/LAB — inicio',
    sections: 'Secciones de la home',
    links: { laboratorios: 'Laboratorios', metodo: 'Método' } as Record<string, string>,
    cta: 'Entrar al laboratorio',
  },
  main: 'Laboratorios y método',
  leetcode: {
    label: 'Ayuda para LeetCode',
    title: 'Ve la estructura antes de escribir el código.',
    body: 'Listas enlazadas, árboles y grafos se mueven y se transforman en 3D para que entiendas qué hace cada puntero, cada arista y cada recorrido.',
  },
  why: {
    label: 'Por qué importa',
    body: 'Casi todo problema de entrevista es una estructura de datos disfrazada. Si la reconoces, la solución se vuelve un patrón.',
    link: 'Explorar estructuras',
  },
  sections: {
    labs: {
      kicker: '01 / Laboratorios',
      title: 'Selector de laboratorio',
      lede: 'Cada laboratorio aísla una estructura. Grafos, Listas enlazadas y Árboles ya están operativos; el resto se diseña sobre la misma base.',
    },
    method: {
      kicker: '02 / Método',
      title: 'Método en tres pasos',
      lede: 'El mismo ciclo en todos los laboratorios: construir la estructura, medirla y contrastar el resultado.',
    },
    roadmap: {
      kicker: '03 / Hoja de ruta',
      title: 'Estructuras matemáticas',
      lede: 'Módulos de matemáticas discretas previstos tras los laboratorios de estructuras de datos.',
    },
  },
  selector: {
    group: 'Laboratorios del proyecto',
    modules: (n: string) => `${n} módulos`,
    kicker: 'FICHA',
    features: 'INCLUYE',
    designNote: 'Módulo en diseño. Su laboratorio todavía no está implementado.',
    open: 'Abrir laboratorio',
  },
  method: {
    steps: (n: string) => `${n} pasos`,
    step: (i: string) => `Paso ${i}`,
    items: [
      { title: 'Construir', description: 'Define la estructura con presets, parámetros y edición directa.' },
      { title: 'Medir', description: 'Obtén propiedades, grados, conectividad y métricas derivadas.' },
      { title: 'Verificar', description: 'Contrasta los resultados con matrices, fórmulas y estados visuales.' },
    ],
  },
  roadmap: {
    items: [
      { name: 'Conjuntos', description: 'Unión, intersección, diferencia y complemento.' },
      { name: 'Relaciones', description: 'Reflexividad, simetría y transitividad.' },
      { name: 'Matrices', description: 'Operaciones sobre matrices de adyacencia e incidencia.' },
      { name: 'Combinatoria', description: 'Conteo de subgrafos, recorridos y configuraciones.' },
    ],
    note: 'Las matrices A y M ya operan en el laboratorio de grafos; su estudio formal continúa en la hoja de ruta.',
  },
  specimen: {
    label: { graph: 'Grafo', list: 'Lista enlazada', tree: 'Árbol binario' },
    short: { graph: 'GRAFO', list: 'LISTA', tree: 'ÁRBOL' },
    description: {
      graph: 'Grafo de seis vértices y siete aristas, en perspectiva.',
      list: 'Lista enlazada de seis nodos y cinco enlaces, en perspectiva.',
      tree: 'Árbol binario de seis nodos, en perspectiva.',
    },
  },
  footer: {
    brand: 'DSLAB · LABORATORIO DE ESTRUCTURAS',
    summary: (total: string, active: string, design: string) =>
      `${total} MÓDULOS · ${active} ACTIVO · ${design} EN DISEÑO`,
    newTab: (label: string) => `${label} (abre en una pestaña nueva)`,
  },
};
