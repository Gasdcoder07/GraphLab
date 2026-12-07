import { describe, expect, it } from 'vitest';
import { parseRoute } from '../lib/router';

describe('parseRoute', () => {
  it('resuelve la ruta inicial como home', () => {
    expect(parseRoute('')).toEqual({ name: 'home' });
    expect(parseRoute('#/')).toEqual({ name: 'home' });
  });

  it('resuelve el laboratorio de grafos', () => {
    expect(parseRoute('#/grafos')).toEqual({ name: 'graph' });
    expect(parseRoute('#/grafos/')).toEqual({ name: 'graph' });
  });

  it('resuelve el laboratorio de árboles', () => {
    expect(parseRoute('#/arboles')).toEqual({ name: 'tree' });
    expect(parseRoute('#/trees/')).toEqual({ name: 'tree' });
  });

  it('resuelve el laboratorio de listas enlazadas', () => {
    expect(parseRoute('#/listas')).toEqual({ name: 'list' });
    expect(parseRoute('#/lists/')).toEqual({ name: 'list' });
  });

  it('resuelve el laboratorio de tablas hash', () => {
    expect(parseRoute('#/hash')).toEqual({ name: 'hash' });
    expect(parseRoute('#/hashes/')).toEqual({ name: 'hash' });
  });

  it('resuelve rutas desconocidas como home', () => {
    expect(parseRoute('#/varios')).toEqual({ name: 'home' });
  });
});
