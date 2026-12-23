import { useEffect, useRef } from 'react';

/** Avance de la deriva: a ~14 px/s, 6 pasos por segundo son ~2 px, menos de un nivel de gris en un degradado tan suave. */
const STEP_MS = 1000 / 6;

/**
 * Fondo ambiental «lava» de los laboratorios (DESIGN.md §VI.1).
 * Manchas radiales en `--lab-lava` que derivan despacio en la capa más
 * profunda: tras el radial `--hero-bg` y bajo cabecera, tarjetas y footer.
 * Las trayectorias son CSS (`.lab-lava` en base.css), pero el tiempo avanza a
 * pasos: a la frecuencia del monitor, componer cuatro capas de pantalla
 * completa sería lo más caro del laboratorio. Estático en táctil, con la
 * pestaña oculta y con prefers-reduced-motion.
 */
export function LabLava() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || typeof root.getAnimations !== 'function') return;
    const animations = root.getAnimations({ subtree: true });
    for (const animation of animations) animation.pause();
    if (animations.length === 0 || window.matchMedia('(pointer: coarse)').matches) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      for (const animation of animations) {
        animation.currentTime = Number(animation.currentTime ?? 0) + STEP_MS;
      }
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div ref={ref} className="lab-lava" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}
