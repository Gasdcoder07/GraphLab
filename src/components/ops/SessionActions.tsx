import { Icon } from '../ui/Icon';
import { heroPill, heroPillGhost } from '../../styles/ui';

interface SessionActionsProps {
  canUndo: boolean;
  onUndo: () => void;
  onClear: () => void;
  clearDisabled: boolean;
  texts: {
    undo: string;
    undoTitle: string;
    undoDisabled: string;
    clear: string;
    clearTitle: string;
    clearDisabled: string;
  };
}

const GHOST = `${heroPill} ${heroPillGhost} px-[12px]`;

/** Acciones de sesión (no de la estructura): deshacer y vaciar la variante. */
export function SessionActions({ canUndo, onUndo, onClear, clearDisabled, texts }: SessionActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      <button type="button" className={GHOST} onClick={onUndo} disabled={!canUndo} title={canUndo ? texts.undoTitle : texts.undoDisabled}>
        <Icon name="undo" size={15} />
        {texts.undo}
      </button>
      <button type="button" className={GHOST} onClick={onClear} disabled={clearDisabled} title={clearDisabled ? texts.clearDisabled : texts.clearTitle}>
        <Icon name="clear" size={15} />
        {texts.clear}
      </button>
    </div>
  );
}
