/*
 * Preferencias de presentación (tema e idioma). Lógica pura, sin DOM:
 * la resolución inicial se prueba en node y la usa `PrefsProvider`.
 * El script inline de `index.html` replica `resolveTheme`/`resolveLang`
 * para fijar `data-theme` y `lang` antes del primer pintado.
 */

export type Theme = 'dark' | 'light';
export type Lang = 'es' | 'en';

export const THEME_STORAGE_KEY = 'dslab.theme';
export const LANG_STORAGE_KEY = 'dslab.lang';

export function isTheme(value: unknown): value is Theme {
  return value === 'dark' || value === 'light';
}

export function isLang(value: unknown): value is Lang {
  return value === 'es' || value === 'en';
}

/** Lo guardado manda; si no hay nada válido, sigue al sistema. */
export function resolveTheme(stored: string | null | undefined, prefersLight: boolean): Theme {
  if (isTheme(stored)) return stored;
  return prefersLight ? 'light' : 'dark';
}

/** Lo guardado manda; si no, inglés solo si el navegador está en inglés. */
export function resolveLang(stored: string | null | undefined, navigatorLang: string | null | undefined): Lang {
  if (isLang(stored)) return stored;
  return navigatorLang?.toLowerCase().startsWith('en') ? 'en' : 'es';
}

/** Lee una clave sin romper si `localStorage` no está disponible (modo privado, node). */
export function readStored(key: string): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  } catch {
    /* Sin persistencia: la preferencia vale para la sesión. */
  }
}
