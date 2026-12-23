import { TOGGLE_GLYPHS, type ToggleGlyph } from './toggleGlyphs';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Nombre del conmutador: no se ve; es el nombre accesible y encabeza el tooltip. */
  label: string;
  /** Glifo visible (notación o icono), ver `toggleGlyphs.tsx`. */
  glyph: ToggleGlyph;
  disabled?: boolean;
  /** Qué hace (o, deshabilitado, por qué y cómo habilitarlo). */
  title?: string;
}

/**
 * Conmutador de cabecera solo con glifo (registro hero, DESIGN.md VI.4):
 * botón redondo; encendido = inversión. Conserva un checkbox real.
 */
export function Toggle({ checked, onChange, label, glyph, disabled = false, title }: ToggleProps) {
  const surface = checked
    ? `bg-hero-text text-hero-ink ${disabled ? '' : 'hover:bg-hero-secondary'}`
    : `bg-[var(--hero-cta-bg)] text-hero-secondary ${disabled ? '' : 'hover:bg-[var(--hero-cta-bg-hover)] hover:text-hero-text'}`;
  return (
    <label
      className={`relative inline-flex shrink-0 items-center justify-center w-[36px] h-[36px] rounded-full font-mono text-[12px] font-medium tracking-normal leading-none select-none cursor-pointer transition-colors duration-150 ease-in-out has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-hero-text max-[620px]:w-[44px] max-[620px]:h-[44px] ${surface} ${
        disabled ? 'opacity-35 cursor-not-allowed' : ''
      }`}
      title={title ? `${label} · ${title}` : label}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
        aria-label={label}
        className="absolute w-px h-px opacity-0"
      />
      <span aria-hidden="true">{TOGGLE_GLYPHS[glyph]}</span>
    </label>
  );
}
