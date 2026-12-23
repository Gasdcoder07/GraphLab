/*
 * Banderas de desarrollo. Solo valen en `npm run dev` (`import.meta.env.DEV`);
 * en el build de producción quedan en `false` y el comportamiento normal sigue activo.
 */

/** La evaluación teórica se abre sin haber visto todas las lecciones del tema (DESIGN.md XIV.1). */
export const EVAL_ALWAYS_UNLOCKED = import.meta.env.DEV;
