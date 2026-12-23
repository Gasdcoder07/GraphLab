import { Icon, type IconName } from '../ui/Icon';
import { heroIconPillSm, heroMeta, heroPill, heroPillActive, heroPillGhost } from '../../styles/ui';

interface RunButtonProps {
  icon: IconName;
  label: string;
  /** Argumento escrito (clave, valor o posición), mostrado tras el verbo. */
  arg?: string;
  disabled?: boolean;
  title: string;
}

/** Único botón de ejecución de la barra: invertido (estado primario), `submit` para que Enter lo active. */
export function RunButton({ icon, label, arg, disabled, title }: RunButtonProps) {
  return (
    <button type="submit" className={`${heroPill} ${heroPillActive} px-[16px] max-w-full disabled:hover:bg-hero-text`} disabled={disabled} title={title}>
      <Icon name={icon} size={15} />
      <span>{label}</span>
      {arg && <span className="font-mono tabular-nums truncate max-w-[14ch]">{arg}</span>}
    </button>
  );
}

interface OpPreviewProps {
  /** Aviso de la última operación: tiene prioridad sobre la vista previa. */
  notice: string | null;
  /** Lo que hará la operación con lo escrito, o un error de validación. */
  preview: string | null;
  hint: string;
}

/** Línea bajo la barra: aviso, vista previa o pista de la operación seleccionada. */
export function OpPreview({ notice, preview, hint }: OpPreviewProps) {
  const text = notice ?? preview ?? hint;
  return (
    <p
      className={`${heroMeta} min-h-[16px] m-0 normal-case! tracking-[0.02em]! whitespace-normal! ${notice || preview ? 'text-hero-text' : 'text-hero-faint'}`}
      role={notice ? 'alert' : undefined}
      aria-live="polite"
    >
      {text}
    </p>
  );
}

interface RepresentationsButtonProps {
  label: string;
  onOpen: () => void;
}

/** Acceso a las representaciones (vista), en el pie del lienzo. Solo icono; nombre en `aria-label`. */
export function RepresentationsButton({ label, onOpen }: RepresentationsButtonProps) {
  return (
    <button
      type="button"
      className={`${heroIconPillSm} ${heroPillGhost}`}
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-label={label}
      title={label}
    >
      <Icon name="list" size={16} />
    </button>
  );
}
