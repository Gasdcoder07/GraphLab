import { describe, expect, it } from 'vitest';
import { resolveLang, resolveTheme } from '../prefs/prefs';

describe('resolveTheme', () => {
  it('respeta el valor guardado', () => {
    expect(resolveTheme('light', false)).toBe('light');
    expect(resolveTheme('dark', true)).toBe('dark');
  });
  it('sigue al sistema sin valor guardado', () => {
    expect(resolveTheme(null, true)).toBe('light');
    expect(resolveTheme(undefined, false)).toBe('dark');
  });
  it('ignora valores inválidos', () => {
    expect(resolveTheme('sepia', true)).toBe('light');
  });
});

describe('resolveLang', () => {
  it('respeta el valor guardado', () => {
    expect(resolveLang('en', 'es-ES')).toBe('en');
    expect(resolveLang('es', 'en-US')).toBe('es');
  });
  it('usa inglés solo con navegador en inglés', () => {
    expect(resolveLang(null, 'en-GB')).toBe('en');
    expect(resolveLang(null, 'EN')).toBe('en');
    expect(resolveLang(null, 'fr-FR')).toBe('es');
    expect(resolveLang(null, undefined)).toBe('es');
  });
  it('ignora valores inválidos', () => {
    expect(resolveLang('de', 'es')).toBe('es');
  });
});
