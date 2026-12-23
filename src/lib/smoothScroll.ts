/**
 * Desplazamiento guiado hasta un elemento (DESIGN.md §IV, nav de la home).
 *
 * Curva y duración propias en lugar de `behavior: 'smooth'`, cuyo ritmo depende del
 * navegador: arranca y frena con suavidad y dura algo más cuanto más lejos está el destino.
 * El usuario manda: rueda, toque, puntero o tecla lo interrumpen al instante.
 */

const MIN_MS = 650;
const MAX_MS = 1300;

/** Entrada y salida suaves (cúbica), con `t` en [0, 1]. */
export function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
}

/** Duración según la distancia en px, acotada a [650, 1300] ms. */
export function scrollDuration(distance: number): number {
  return Math.min(MAX_MS, MIN_MS + Math.abs(distance) * 0.35);
}

const INTERRUPTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

let cancelCurrent: (() => void) | null = null;

/** Posición de scroll que ancla el elemento arriba, con su `scroll-margin-top`. */
function anchorTop(el: HTMLElement): number {
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return Math.max(0, Math.min(max, window.scrollY + el.getBoundingClientRect().top - margin));
}

export function smoothScrollTo(el: HTMLElement) {
  cancelCurrent?.();

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top: anchorTop(el), behavior: 'instant' });
    return;
  }

  const from = window.scrollY;
  const duration = scrollDuration(anchorTop(el) - from);
  let start: number | null = null;
  let raf = 0;

  const stop = () => {
    cancelAnimationFrame(raf);
    INTERRUPTS.forEach((type) => window.removeEventListener(type, stop));
    cancelCurrent = null;
  };

  const frame = (now: number) => {
    // La sección desaparece si se cambia de página a mitad de camino.
    if (!el.isConnected) return stop();
    start ??= now;
    const t = Math.min(1, (now - start) / duration);
    // El destino se vuelve a medir: fuentes y contenido pueden mover la página.
    window.scrollTo({ top: from + (anchorTop(el) - from) * easeInOut(t), behavior: 'instant' });
    if (t < 1) raf = requestAnimationFrame(frame);
    else stop();
  };

  INTERRUPTS.forEach((type) => window.addEventListener(type, stop, { passive: true }));
  cancelCurrent = stop;
  raf = requestAnimationFrame(frame);
}
