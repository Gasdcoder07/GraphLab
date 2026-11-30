import { useEffect, useRef, useState } from 'react';
import { TreeRenderer, type TreeScene } from '../../lib/treeRenderer';
import type { Size } from '../../types';
import { heroCard } from '../../styles/ui';

interface TreeStageProps {
  scene: Omit<TreeScene, 'animate'>;
  animate: boolean;
  label: string;
}

/** Lienzo del árbol: layout automático, tween entre pasos y sin arrastre. */
export function TreeStage({ scene, animate, label }: TreeStageProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<TreeRenderer | null>(null);
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  const [reduceMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const update = () => {
      const rect = wrap.getBoundingClientRect();
      setSize({ width: Math.round(rect.width), height: Math.round(rect.height) });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!canvasRef.current || rendererRef.current) return;
    rendererRef.current = new TreeRenderer(canvasRef.current);
  }, []);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer || size.width <= 0 || size.height <= 0) return;
    renderer.resize(size.width, size.height, window.devicePixelRatio || 1);
  }, [size]);

  /* Cada cambio de escena arranca el bucle de cuadros mientras haya interpolación. */
  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const useAnimation = animate && !reduceMotion;
    renderer.setScene({ ...scene, animate: useAnimation }, performance.now());
    let frame = 0;
    const loop = (now: number) => {
      const busy = renderer.tick(now);
      if (busy) frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [scene, animate, reduceMotion, size]);

  return (
    <div className={`${heroCard} relative min-h-[420px] h-[min(60vh,560px)] overflow-hidden`} ref={wrapRef}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className="absolute inset-0 block"
      />
    </div>
  );
}
