import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DICTIONARIES, type Messages } from '../i18n';
import { readCanvasPalette, type CanvasPalette } from '../lib/canvasPalette';
import {
  LANG_STORAGE_KEY,
  THEME_STORAGE_KEY,
  readStored,
  resolveLang,
  resolveTheme,
  writeStored,
  type Lang,
  type Theme,
} from './prefs';

interface PrefsContextValue {
  theme: Theme;
  lang: Lang;
  t: Messages;
  setTheme: (theme: Theme) => void;
  setLang: (lang: Lang) => void;
}

const PrefsContext = createContext<PrefsContextValue | null>(null);

/** Aplica el tema al documento. Se llama antes del setState para que los hijos lean los tokens nuevos. */
function applyTheme(theme: Theme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}

function initialTheme(): Theme {
  const prefersLight =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches;
  return resolveTheme(readStored(THEME_STORAGE_KEY), Boolean(prefersLight));
}

function initialLang(): Lang {
  return resolveLang(readStored(LANG_STORAGE_KEY), typeof navigator === 'undefined' ? null : navigator.language);
}

/** Tema e idioma de toda la app. Vive por encima del router, como las sesiones. */
export function PrefsProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(initialTheme);
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    applyTheme(theme);
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim() || '#050505');
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setTheme = useCallback((next: Theme) => {
    writeStored(THEME_STORAGE_KEY, next);
    applyTheme(next);
    setThemeState(next);
  }, []);

  const setLang = useCallback((next: Lang) => {
    writeStored(LANG_STORAGE_KEY, next);
    setLangState(next);
  }, []);

  const value = useMemo(
    () => ({ theme, lang, t: DICTIONARIES[lang], setTheme, setLang }),
    [theme, lang, setTheme, setLang],
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs(): PrefsContextValue {
  const context = useContext(PrefsContext);
  if (!context) throw new Error('usePrefs requiere PrefsProvider');
  return context;
}

/** Diccionario del idioma activo. */
export function useT(): Messages {
  return usePrefs().t;
}

/** Paleta de los lienzos del tema activo (se relee al cambiar de tema). */
export function useCanvasPalette(): CanvasPalette {
  const { theme } = usePrefs();
  /* `theme` no se lee dentro, pero invalida la lectura de tokens. */
  return useMemo(() => readCanvasPalette(), [theme]);
}
