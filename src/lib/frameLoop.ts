/**
 * Bucle de dibujo bajo demanda, compartido por los lienzos de los laboratorios
 * (DESIGN.md VI.13). Solo pide cuadros si hay un cambio pendiente (`invalidate`)
 * o si el último dibujo dice que sigue en movimiento; se detiene con el lienzo
 * fuera de la vista y no pasa de 60 fps en monitores rápidos.
 */

const FRAME_MS = 1000 / 60;
/** Holgura para no saltarse cuadros en un monitor de 60 Hz con temblor. */
const TOLERANCE_MS = 2;

/** Tope de densidad: por encima de 2 no se aprecia y el coste crece al cuadrado. */
export const MAX_DPR = 2;
export const canvasDpr = (): number => Math.min(window.devicePixelRatio || 1, MAX_DPR);

export interface FrameLoop {
  /** Pide un cuadro: algo de lo dibujado cambió. */
  invalidate: () => void;
  setVisible: (visible: boolean) => void;
  destroy: () => void;
}

export interface FrameScheduler {
  request: (callback: (now: number) => void) => number;
  cancel: (handle: number) => void;
}

const browserScheduler: FrameScheduler = {
  request: (callback) => window.requestAnimationFrame(callback),
  cancel: (handle) => window.cancelAnimationFrame(handle),
};

/** `draw` devuelve true mientras quede movimiento. */
export function createFrameLoop(
  draw: (now: number) => boolean,
  scheduler: FrameScheduler = browserScheduler,
): FrameLoop {
  let handle: number | null = null;
  let pending = false;
  let visible = true;
  let destroyed = false;
  let due = 0;

  const schedule = () => {
    if (handle === null && pending && visible && !destroyed) handle = scheduler.request(frame);
  };

  const frame = (now: number) => {
    handle = null;
    if (now >= due - TOLERANCE_MS) {
      /* Cadencia fija; tras una pausa se reancla, sin cuadros de recuperación. */
      due = now - due > FRAME_MS ? now + FRAME_MS : due + FRAME_MS;
      pending = false;
      if (draw(now)) pending = true;
    }
    schedule();
  };

  return {
    invalidate: () => {
      pending = true;
      schedule();
    },
    setVisible: (next) => {
      visible = next;
      if (visible) schedule();
      else if (handle !== null) {
        scheduler.cancel(handle);
        handle = null;
      }
    },
    destroy: () => {
      destroyed = true;
      if (handle !== null) scheduler.cancel(handle);
      handle = null;
    },
  };
}
