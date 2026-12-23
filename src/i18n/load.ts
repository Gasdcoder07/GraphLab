import type { Lang } from '../prefs/prefs';
import type { Messages } from './es';

/*
 * Carga bajo demanda: el navegador solo descarga el diccionario del idioma
 * activo. `index.ts` reúne los dos de forma estática y es solo para los tests.
 */
const LOADERS: Record<Lang, () => Promise<Messages>> = {
  es: () => import('./es').then((module) => module.es),
  en: () => import('./en').then((module) => module.en),
};

export const loadMessages = (lang: Lang): Promise<Messages> => LOADERS[lang]();
