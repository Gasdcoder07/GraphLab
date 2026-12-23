import type { Lang } from '../prefs/prefs';
import { en } from './en';
import { es, type Messages } from './es';

export type { Messages };

/** Los dos idiomas a la vez, solo para tests: la app usa `loadMessages` (`load.ts`). */
export const DICTIONARIES: Record<Lang, Messages> = { es, en };
