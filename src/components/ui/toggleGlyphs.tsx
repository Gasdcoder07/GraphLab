import type { ReactNode } from 'react';
import { Icon } from './Icon';

/**
 * Glifos de los conmutadores de cabecera (DESIGN.md VI.4): notación del curso
 * o icono, compartidos por todos los labs para que el mismo concepto se vea
 * igual. No van al diccionario: son notación, no prosa.
 */
export type ToggleGlyph =
  | 'indices'
  | 'addresses'
  | 'nulls'
  | 'keys'
  | 'height'
  | 'degrees'
  | 'directed'
  | 'animate'
  | 'probes'
  | 'clusters';

export const TOGGLE_GLYPHS: Record<ToggleGlyph, ReactNode> = {
  indices: '[i]',
  addresses: '0x',
  nulls: '∅',
  keys: 'k',
  height: 'h',
  degrees: 'deg',
  directed: <Icon name="arrow" size={16} />,
  animate: <Icon name="motion" size={16} />,
  probes: <Icon name="probes" size={16} />,
  clusters: <Icon name="clusters" size={16} />,
};
