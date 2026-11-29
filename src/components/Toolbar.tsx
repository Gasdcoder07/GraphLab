import type { GraphMode } from '../types';
import { Icon, type IconName } from './ui/Icon';
import { StatusPill } from './ui/StatusPill';
import {
  heroCard,
  heroPill,
  heroPillActive,
  heroPillGhost,
  heroPillNormal,
  heroSegment,
  heroSegmentActive,
  heroSegmentItem,
  heroSegmentNormal,
} from '../styles/ui';

interface ToolbarProps {
  mode: GraphMode;
  locked: boolean;
  onMode: (mode: GraphMode) => void;
  onClear: () => void;
  matricesOpen: boolean;
  onOpenMatrices: () => void;
}

const TOOLS: Array<{
  mode: GraphMode;
  label: string;
  icon: IconName;
  structural: boolean;
}> = [
  { mode: 'move', label: 'Mover', icon: 'move', structural: false },
  { mode: 'addNode', label: 'Vértice', icon: 'node', structural: true },
  { mode: 'addEdge', label: 'Arista', icon: 'edge', structural: true },
  { mode: 'delete', label: 'Eliminar', icon: 'trash', structural: true },
];

export function Toolbar({
  mode,
  locked,
  onMode,
  onClear,
  matricesOpen,
  onOpenMatrices,
}: ToolbarProps) {
  return (
    <div
      className={`${heroCard} flex flex-wrap items-center justify-between gap-2 p-[8px]`}
      role="toolbar"
      aria-label="Herramientas del lienzo"
    >
      <div className={heroSegment}>
        {TOOLS.map((tool) => {
          const disabled = locked && tool.structural;
          const active = mode === tool.mode;
          return (
            <button
              key={tool.mode}
              type="button"
              className={`${heroSegmentItem} ${active ? heroSegmentActive : heroSegmentNormal}`}
              onClick={() => onMode(tool.mode)}
              disabled={disabled}
              aria-pressed={active}
              title={
                disabled
                  ? 'Vuelve al grafo original para editar la estructura'
                  : tool.label
              }
            >
              <Icon name={tool.icon} size={15} />
              <span>{tool.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        {locked && <StatusPill active>Vista Ḡ</StatusPill>}
        <button
          type="button"
          className={`${heroPill} ${matricesOpen ? heroPillActive : heroPillNormal}`}
          onClick={onOpenMatrices}
          aria-haspopup="dialog"
          aria-expanded={matricesOpen}
          title="Ver y editar las matrices de adyacencia e incidencia"
        >
          <Icon name="matrix" size={15} />
          Matrices
        </button>
        <button
          type="button"
          className={`${heroPill} ${heroPillGhost}`}
          onClick={onClear}
          title="Vaciar el lienzo"
        >
          <Icon name="clear" size={15} />
          Limpiar
        </button>
      </div>
    </div>
  );
}
