import type { RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
 * Entradas al hacer scroll bajo el hero (§IV).
 *
 * Marcado declarativo:
 *   - `data-reveal-group`: contenedor que dispara su secuencia una sola vez
 *     al entrar en el viewport (no se repite al volver a subir). Si no tiene
 *     descendientes marcados se anima él mismo con el tipo indicado en su valor.
 *   - `data-reveal="up" | "title" | "line" | "fade"` en los descendientes,
 *     escalonados en orden de documento.
 *
 * Movimiento corto y sobrio: desplazamientos ≤ 24px, ≤ 0.9s, sin rebotes.
 * Con prefers-reduced-motion no se aplica ningún estado inicial: todo queda
 * visible y estático. Los estados iniciales se fijan en layout effect, antes
 * del primer paint, así que no hay parpadeo.
 */

type RevealKind = 'up' | 'title' | 'line' | 'fade';

const STAGGER = 0.08;
const EASE = 'power3.out';

/* Recorte del titular: entra de abajo arriba; el margen negativo evita cortar ascendentes. */
const CLIP_HIDDEN = 'inset(-12% -4% 100% -4%)';
const CLIP_SHOWN = 'inset(-12% -4% -12% -4%)';

function addReveal(tl: gsap.core.Timeline, el: Element, kind: RevealKind, at: number) {
  switch (kind) {
    case 'title':
      tl.fromTo(
        el,
        { y: 24, opacity: 0, clipPath: CLIP_HIDDEN },
        {
          y: 0,
          opacity: 1,
          clipPath: CLIP_SHOWN,
          duration: 0.9,
          ease: 'expo.out',
          clearProps: 'clipPath,transform,opacity',
        },
        at,
      );
      break;
    case 'line':
      // Las líneas se trazan un instante después de su bloque.
      tl.fromTo(
        el,
        { scaleX: 0, transformOrigin: '0% 50%' },
        { scaleX: 1, duration: 0.8, ease: 'power2.inOut', clearProps: 'transform' },
        at + 0.15,
      );
      break;
    case 'fade':
      tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: 'power1.out', clearProps: 'opacity' }, at);
      break;
    default:
      tl.fromTo(
        el,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: EASE, clearProps: 'transform,opacity' },
        at,
      );
  }
}

export function useScrollReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const root = scope.current;
        if (!root) return;
        const groups = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal-group]'));

        groups.forEach((group) => {
          // Sin descendientes marcados, el propio grupo se anima (`data-reveal-group="fade"`).
          const marked = Array.from(group.querySelectorAll<HTMLElement>('[data-reveal]'));
          const items = marked.length > 0 ? marked : [group];

          const tl = gsap.timeline({
            // clamp(): los grupos al final de la página (footer, nota del roadmap)
            // nunca alcanzan el 86% del viewport; así se disparan al llegar al fondo.
            scrollTrigger: { trigger: group, start: 'clamp(top 86%)', once: true },
          });

          let slot = 0;
          items.forEach((el) => {
            const kind = ((el === group ? el.dataset.revealGroup : el.dataset.reveal) || 'up') as RevealKind;
            // Las líneas acompañan a su bloque y no consumen turno en el escalonado.
            addReveal(tl, el, kind, (kind === 'line' ? Math.max(slot - 1, 0) : slot) * STAGGER);
            if (kind !== 'line') slot += 1;
          });
        });

        // Las fuentes web cambian alturas tras el primer layout: recalcula disparadores.
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
      });
    },
    { scope },
  );
}
