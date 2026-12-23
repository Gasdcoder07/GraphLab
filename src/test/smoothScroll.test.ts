import { describe, expect, it } from 'vitest';
import { easeInOut, scrollDuration } from '../lib/smoothScroll';

describe('desplazamiento guiado', () => {
  it('la curva va de 0 a 1 sin retroceder y pasa por la mitad', () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(0.5)).toBe(0.5);
    expect(easeInOut(1)).toBe(1);
    for (let i = 1; i <= 100; i += 1) {
      expect(easeInOut(i / 100)).toBeGreaterThan(easeInOut((i - 1) / 100));
    }
  });

  it('la duración crece con la distancia, en ambos sentidos y con tope', () => {
    expect(scrollDuration(0)).toBe(650);
    expect(scrollDuration(1000)).toBe(1000);
    expect(scrollDuration(-1000)).toBe(1000);
    expect(scrollDuration(20000)).toBe(1300);
  });
});
