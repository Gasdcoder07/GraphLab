import { describe, expect, it } from 'vitest';
import { DICTIONARIES } from '../i18n';
import { GUIDE_STOPS, guideCopyId, guideView, parseGuideSeen, placeGuide } from '../lib/labGuide';

const CARD = { width: 320, height: 200 };
const VIEW = { width: 1440, height: 900 };

describe('guía del laboratorio', () => {
  it('lectura tolerante de la marca de vista', () => {
    for (const raw of [null, '', '{roto', 'null', '1', '{"v":2,"seen":true}', '{"v":1,"seen":"sí"}']) {
      expect(parseGuideSeen(raw)).toBe(false);
    }
    expect(parseGuideSeen('{"v":1,"seen":true}')).toBe(true);
  });

  it('coloca la tarjeta a la derecha, izquierda, debajo o encima según el hueco', () => {
    expect(placeGuide({ left: 64, top: 88, width: 280, height: 700 }, CARD, VIEW)).toEqual({ side: 'right', x: 356, y: 88 });
    expect(placeGuide({ left: 986, top: 88, width: 390, height: 700 }, CARD, VIEW)).toEqual({ side: 'left', x: 654, y: 88 });
    expect(placeGuide({ left: 40, top: 100, width: 1360, height: 100 }, CARD, VIEW)).toEqual({ side: 'below', x: 40, y: 212 });
    expect(placeGuide({ left: 40, top: 700, width: 1360, height: 150 }, CARD, VIEW)).toEqual({ side: 'above', x: 40, y: 488 });
  });

  it('se acopla abajo si nada cabe o la retícula tiene una sola columna', () => {
    expect(placeGuide({ left: 40, top: 100, width: 1360, height: 700 }, CARD, VIEW)).toEqual({ side: 'dock' });
    expect(placeGuide({ left: 0, top: 0, width: 100, height: 100 }, CARD, { width: 980, height: 900 })).toEqual({ side: 'dock' });
    expect(placeGuide({ left: 0, top: 0, width: 100, height: 100 }, CARD, { width: 1440, height: 210 })).toEqual({ side: 'dock' });
  });

  it('no se sale de la ventana aunque la zona esté fuera de ella', () => {
    for (const top of [-2000, -50, 850, 3000]) {
      for (const [left, width] of [[64, 280], [986, 390], [40, 1360]]) {
        const p = placeGuide({ left, top, width, height: 300 }, CARD, VIEW);
        if (p.side === 'dock') continue;
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.x + CARD.width).toBeLessThanOrEqual(VIEW.width);
        expect(p.y).toBeGreaterThanOrEqual(0);
        expect(p.y + CARD.height).toBeLessThanOrEqual(VIEW.height);
      }
    }
  });

  it('adapta la parada 1 en lecciones y la 2 en grafos', () => {
    const ids = (lesson: boolean, graph?: boolean) => GUIDE_STOPS.map((s) => guideCopyId(s, { lesson, graph }));
    expect(ids(false)).toEqual(['context', 'operate', 'trace', 'analysis']);
    expect(ids(true)).toEqual(['contextLesson', 'operate', 'trace', 'analysis']);
    expect(ids(true, true)).toEqual(['contextLesson', 'operateGraph', 'trace', 'analysis']);
  });

  it('en una columna, cada parada abre la vista que contiene su zona', () => {
    expect(GUIDE_STOPS.map(guideView)).toEqual(['context', 'lab', 'lab', 'analysis']);
  });

  it('todas las paradas tienen texto en los dos idiomas', () => {
    for (const lang of ['es', 'en'] as const) {
      const stops = Object.values(DICTIONARIES[lang].guide.stops);
      expect(stops).toHaveLength(6);
      for (const { title, body } of stops) {
        expect(title.trim()).not.toBe('');
        expect(body.trim()).not.toBe('');
      }
    }
  });
});
