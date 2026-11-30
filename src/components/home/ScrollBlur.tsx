import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
 * Desenfoque progresivo en el borde superior del viewport (estilo iOS).
 *
 * Franja fija con capas `backdrop-filter` apiladas (radio doble en cada capa,
 * cada una enmascarada a su tramo; ver `.scroll-blur` en base.css): lo que sale
 * por arriba al hacer scroll se difumina de forma gradual.
 *
 * En reposo (scrollY = 0) es invisible para no desenfocar la navegación; aparece
 * en proporción directa al scroll durante los primeros píxeles. No es movimiento,
 * así que también rige con prefers-reduced-motion.
 */

const LAYERS = 6;
const FADE_IN_PX = 120;

export function ScrollBlur() {
  const ref = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      gsap.fromTo(
        el,
        { autoAlpha: 0 },
        {
          autoAlpha: 1,
          ease: 'none',
          scrollTrigger: { start: 0, end: FADE_IN_PX, scrub: true },
        },
      );
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="scroll-blur fixed inset-x-0 top-0 z-40 h-[clamp(72px,12vh,140px)] pointer-events-none invisible opacity-0"
    >
      {Array.from({ length: LAYERS }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}
