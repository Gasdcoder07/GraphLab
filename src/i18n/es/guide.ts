import type { GuideCopyId } from '../../lib/labGuide';

/** Guía de uso del laboratorio (DESIGN.md Parte XV). */
export const guide = {
  open: 'Guía de uso',
  openTitle: 'Guía de uso del laboratorio',
  kicker: (i: number, total: number) => `Guía · ${i}/${total}`,
  next: 'Siguiente',
  prev: 'Atrás',
  skip: 'Saltar',
  finish: 'Terminar',
  stops: {
    context: {
      title: 'Elige una estructura',
      body: 'Cambia de variante o carga un ejemplo. El lienzo se actualiza al momento.',
    },
    contextLesson: {
      title: 'Lee y prueba',
      body: 'La teoría queda a la vista. El laboratorio ya está preparado con el ejemplo de la lección.',
    },
    operate: {
      title: 'Ejecuta una operación',
      body: 'Elige la operación, escribe el valor y pulsa Enter. Debajo verás qué hará antes de ejecutarla.',
    },
    operateGraph: {
      title: 'Edita el grafo',
      body: 'Elige un modo y actúa sobre el lienzo: mover, añadir vértices, unir aristas o eliminar.',
    },
    trace: {
      title: 'Recorre la traza',
      body: 'Cada ejecución se divide en pasos. Avanza con ← y →, reproduce con Espacio.',
    },
    analysis: {
      title: 'Comprueba el análisis',
      body: 'Las propiedades y los costes se recalculan con cada cambio. Reabre esta guía con el botón «?».',
    },
  } satisfies Record<GuideCopyId, { title: string; body: string }>,
};
