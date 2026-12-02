import { describe, expect, it } from 'vitest';
import {
  EDGES,
  LAYOUTS,
  NODE_IDS,
  PHASE_ORDER,
} from '../lib/specimenRenderer';
import { DICTIONARIES } from '../i18n';

describe('datos de la escena del espécimen', () => {
  it('define las tres estructuras en el ciclo', () => {
    expect(PHASE_ORDER).toEqual(['graph', 'list', 'tree']);
    for (const phase of PHASE_ORDER) {
      expect(DICTIONARIES.es.home.specimen.label[phase]).toBeTruthy();
      expect(DICTIONARIES.en.home.specimen.label[phase]).toBeTruthy();
      expect(LAYOUTS[phase]).toHaveLength(NODE_IDS.length);
    }
  });

  it('usa los mismos seis nodos en todas las fases', () => {
    for (const phase of PHASE_ORDER) {
      expect(LAYOUTS[phase].length).toBe(6);
      expect(EDGES[phase].length).toBeGreaterThan(0);
    }
  });

  it('solo referencia nodos existentes y no repite aristas', () => {
    for (const phase of PHASE_ORDER) {
      const seen = new Set<string>();
      for (const [u, v] of EDGES[phase]) {
        expect(u).toBeGreaterThanOrEqual(0);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(u).toBeLessThan(LAYOUTS[phase].length);
        expect(v).toBeLessThan(LAYOUTS[phase].length);
        expect(u).not.toBe(v);
        const key = u < v ? `${u}-${v}` : `${v}-${u}`;
        expect(seen.has(key)).toBe(false);
        seen.add(key);
      }
    }
  });

  it('mantiene el número de aristas esperado por estructura', () => {
    expect(EDGES.graph).toHaveLength(7);
    expect(EDGES.list).toHaveLength(5);
    expect(EDGES.tree).toHaveLength(5);
  });
});
