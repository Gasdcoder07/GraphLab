import type { GraphMode } from '../types';
import { Icon, type IconName } from './ui/Icon';
import { StatusPill } from './ui/StatusPill';
import { useT } from '../prefs/PrefsProvider';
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
  icon: IconName;
  structural: boolean;
}> = [
  { mode: 'move', icon: 'move', structural: false },
  { mode: 'addNode', icon: 'node', structural: true },
  { mode: 'addEdge', icon: 'edge', structural: true },
  { mode: 'delete', icon: 'trash', structural: true },
];

export function Toolbar({
  mode,
  locked,
  onMode,
  onClear,
  matricesOpen,
  onOpenMatrices,
}: ToolbarProps) {
  const t = useT();
  const tt = t.graph.toolbar;
  return (
    <div
      className={`${heroCard} flex flex-wrap items-center justify-between gap-2 p-[8px]`}
      role="toolbar"
      aria-label={tt.label}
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
              title={disabled ? tt.locked : t.graph.modes[tool.mode]}
            >
              <Icon name={tool.icon} size={15} />
              <span>{t.graph.modes[tool.mode]}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        {locked && <StatusPill active>{tt.complementView}</StatusPill>}
        <button
          type="button"
          className={`${heroPill} ${matricesOpen ? heroPillActive : heroPillNormal}`}
          onClick={onOpenMatrices}
          aria-haspopup="dialog"
          aria-expanded={matricesOpen}
          title={tt.matricesTitle}
        >
          <Icon name="matrix" size={15} />
          {tt.matrices}
        </button>
        <button
          type="button"
          className={`${heroPill} ${heroPillGhost}`}
          onClick={onClear}
          title={tt.clearTitle}
        >
          <Icon name="clear" size={15} />
          {tt.clear}
        </button>
      </div>
    </div>
  );
}
