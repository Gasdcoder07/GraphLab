import { describe, expect, it } from 'vitest';
import { createFrameLoop } from '../lib/frameLoop';

/** Monitor simulado: ejecuta los cuadros pedidos cada `period` ms. */
function screen(hz: number) {
  let queued: ((now: number) => void) | null = null;
  let now = 1000;
  return {
    scheduler: {
      request: (callback: (now: number) => void) => {
        queued = callback;
        return 1;
      },
      cancel: () => {
        queued = null;
      },
    },
    run(ms: number) {
      for (const end = now + ms; now < end; now += 1000 / hz) {
        const callback = queued;
        queued = null;
        callback?.(now);
      }
    },
    idle: () => queued === null,
  };
}

describe('bucle de dibujo', () => {
  it('dibuja una vez por cambio y se detiene en reposo', () => {
    const s = screen(60);
    let draws = 0;
    const loop = createFrameLoop(() => (draws++, false), s.scheduler);
    s.run(500);
    expect(draws).toBe(0);
    loop.invalidate();
    loop.invalidate();
    s.run(500);
    expect(draws).toBe(1);
    expect(s.idle()).toBe(true);
    loop.invalidate();
    s.run(500);
    expect(draws).toBe(2);
  });

  it('en movimiento va a 60 fps en monitores de 60, 120 y 144 Hz', () => {
    for (const hz of [60, 120, 144]) {
      const s = screen(hz);
      let draws = 0;
      const loop = createFrameLoop(() => (draws++, true), s.scheduler);
      loop.invalidate();
      s.run(1000);
      expect(draws).toBeGreaterThanOrEqual(58);
      expect(draws).toBeLessThanOrEqual(61);
    }
  });

  it('se pausa fuera de la vista y conserva el cambio pendiente', () => {
    const s = screen(60);
    let draws = 0;
    const loop = createFrameLoop(() => (draws++, false), s.scheduler);
    loop.setVisible(false);
    loop.invalidate();
    s.run(200);
    expect(draws).toBe(0);
    loop.setVisible(true);
    s.run(200);
    expect(draws).toBe(1);
  });

  it('un cambio hecho durante el dibujo no se pierde, y destruido no dibuja', () => {
    const s = screen(60);
    let draws = 0;
    const loop = createFrameLoop(() => {
      draws += 1;
      if (draws === 1) loop.invalidate();
      return false;
    }, s.scheduler);
    loop.invalidate();
    s.run(200);
    expect(draws).toBe(2);
    loop.invalidate();
    loop.destroy();
    s.run(200);
    expect(draws).toBe(2);
  });
});
