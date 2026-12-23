import { useEffect, useRef, type RefObject } from 'react';
import { createFrameLoop, type FrameLoop } from '../lib/frameLoop';

/**
 * Dibuja un lienzo con `createFrameLoop`: un cuadro tras cada render del
 * componente y los que pida el propio dibujo (devuelve true si sigue en
 * movimiento). Se pausa con `targetRef` fuera de la vista.
 */
export function useFrameLoop(targetRef: RefObject<HTMLElement | null>, draw: (now: number) => boolean): void {
  const drawRef = useRef(draw);
  const loopRef = useRef<FrameLoop | null>(null);

  useEffect(() => {
    drawRef.current = draw;
    loopRef.current?.invalidate();
  });

  useEffect(() => {
    const target = targetRef.current;
    const loop = createFrameLoop((now) => drawRef.current(now));
    loopRef.current = loop;
    loop.invalidate();

    let observer: IntersectionObserver | null = null;
    if (target && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver((entries) => loop.setVisible(entries[entries.length - 1].isIntersecting));
      observer.observe(target);
    }
    /* El primer cuadro puede salir con la fuente de reserva: se repite al llegar la buena. */
    document.fonts?.addEventListener('loadingdone', loop.invalidate);
    return () => {
      document.fonts?.removeEventListener('loadingdone', loop.invalidate);
      observer?.disconnect();
      loop.destroy();
      loopRef.current = null;
    };
  }, [targetRef]);
}
