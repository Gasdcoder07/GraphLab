import type { Lang } from '../prefs/prefs';
import { en } from './en';
import { es, type Messages } from './es';

export type { Messages };

export const DICTIONARIES: Record<Lang, Messages> = { es, en };
