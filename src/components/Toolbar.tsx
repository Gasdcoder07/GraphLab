import type { GraphMode } from '../types';
import { Icon, type IconName } from './ui/Icon';
import { btnBase, btnGhost, panel } from '../styles/ui';

interface ToolbarProps {
  mode: GraphMode;
  locked: boolean;
  onMode: (mode: GraphMode) => void;
  onClear: () => void;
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

const TOOL_BASE =
  'inline-flex items-center gap-[6px] px-[9px] py-[7px] border bg-transparent font-mono text-[9px] tracking-[0.04em] uppercase cursor-pointer ' +
  'transition-[background-color,border-color,color] duration-[0.14s] ease-in-out disabled:opacity-25';

const TOOL_NORMAL =
  'border-transparent text-[#aaa] hover:not-disabled:border-[#444] hover:not-disabled:bg-[#151515] hover:not-disabled:text-white';

const TOOL_ACTIVE =
  'border-white bg-paper text-black shadow-[2px_2px_0_#000] hover:bg-white hover:text-black';

export function Toolbar({
  mode,
  locked,
  onMode,
  onClear,
}: ToolbarProps) {
  return (
    <div
      className={`${panel} flex flex-wrap items-center justify-between gap-2 p-[7px]`}
      role="toolbar"
      aria-label="Herramientas del lienzo"
    >
      <div className="flex flex-wrap gap-1">
        {TOOLS.map((tool) => {
          const disabled = locked && tool.structural;
          const active = mode === tool.mode;
          return (
            <button
              key={tool.mode}
              type="button"
              className={`${TOOL_BASE} ${active ? TOOL_ACTIVE : TOOL_NORMAL}`}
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

      <div className="flex items-center gap-[6px]">
        {locked && (
          <span className="inline-flex items-center gap-1 px-[5px] py-[3px] border border-dashed border-[#444] text-[#aaa] font-mono text-[8px] tracking-[0.06em] uppercase">
            <Icon name="info" size={12} />
            Vista Ḡ
          </span>
        )}
        <button
          type="button"
          className={`${btnBase} ${btnGhost}`}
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
