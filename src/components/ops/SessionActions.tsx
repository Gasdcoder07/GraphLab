import { Icon } from '../ui/Icon';
import { heroIconPill, heroPillGhost } from '../../styles/ui';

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

const GHOST = `${heroIconPill} ${heroPillGhost}`;

/** Acciones de sesión (no de la estructura): deshacer y vaciar la variante. Solo icono; nombre en `aria-label`. */
export function SessionActions({ canUndo, onUndo, onClear, clearDisabled, texts }: SessionActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-1 max-[620px]:order-last max-[620px]:flex-nowrap">
      <button type="button" className={GHOST} onClick={onUndo} disabled={!canUndo} aria-label={texts.undo} title={canUndo ? texts.undoTitle : texts.undoDisabled}>
        <Icon name="undo" size={16} />
      </button>
      <button type="button" className={GHOST} onClick={onClear} disabled={clearDisabled} aria-label={texts.clear} title={clearDisabled ? texts.clearDisabled : texts.clearTitle}>
        <Icon name="clear" size={16} />
      </button>
    </div>
  );
}
