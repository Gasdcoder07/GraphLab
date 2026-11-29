/* ==========================================================================
   Patrones compartidos de Tailwind (clases utilitarias reutilizables).
   ========================================================================== */

/* ---- Panel ------------------------------------------------------------- */

/** Panel base + scanlines internas (::after) + textura. */
export const panel =
  'relative overflow-hidden rounded-[3px] border border-line bg-bg-panel bg-[image:var(--dots-white-6)] shadow-[var(--shadow-hard)] ' +
  'after:absolute after:inset-0 after:z-3 after:block after:pointer-events-none after:content-[""] after:bg-[image:var(--scanlines)] after:opacity-30';

export const panelHead =
  'flex items-start justify-between gap-[10px] px-[13px] py-[11px] border-b border-line bg-white/[0.018]';

export const panelKicker =
  'block mb-[3px] text-text-faint font-mono text-[9px] tracking-[0.16em]';

export const panelTitle =
  'm-0 text-[14px] font-semibold leading-[1.2] tracking-[-0.02em]';

export const panelMeta =
  'px-[5px] py-[2px] border border-line-strong text-text-dim font-mono text-[9px] tracking-[0.08em] uppercase whitespace-nowrap';

export const panelBody = 'relative p-[13px]';

/* ---- Botones ----------------------------------------------------------- */

export const btnBase =
  'inline-flex items-center justify-center gap-[7px] px-[10px] py-[7px] border border-line-strong font-mono text-[10px] font-semibold tracking-[0.04em] uppercase no-underline whitespace-nowrap cursor-pointer ' +
  'transition-[background-color,color,border-color,transform] duration-[0.14s] ease-in-out ' +
  'active:not-disabled:translate-x-px active:not-disabled:translate-y-px disabled:opacity-35';

export const btnNormal =
  'bg-[#0d0d0d] text-text hover:not-disabled:border-white hover:not-disabled:bg-white hover:not-disabled:text-black';

export const btnActive =
  'border-white bg-white text-black shadow-[3px_3px_0_#333] hover:border-white hover:bg-[#e8e8e8] hover:text-black';

export const btnGhost =
  'bg-transparent border-line-strong hover:not-disabled:border-white hover:not-disabled:bg-white hover:not-disabled:text-black';

export const btnPrimary =
  'border-paper bg-paper text-black shadow-[3px_3px_0_#000] hover:border-white hover:bg-[#e8e8e8] hover:text-black';

export const btn = `${btnBase} ${btnNormal}`;

/* ---- Matriz ------------------------------------------------------------ */

export const matrixCell =
  'w-[28px] h-[28px] p-0 border-r border-b border-[#222] transition-[background-color,color] duration-[0.12s] ease-in-out hover:outline hover:outline-1 hover:outline-white hover:outline-offset-[-1px]';

/* ---- Home bajo el hero (registro del hero, DESIGN.md §IV) ------------ */

/** Superficie suave: sin borde ni sombra, radio 16px, como el bloque «Por qué importa». */
export const heroCard = 'rounded-[16px] bg-[var(--hero-block-bg)]';

/** Etiqueta mono en acento (misma que los bloques del hero). */
export const heroLabel =
  'block font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-hero-accent';

/** Titular Anton en mayúsculas. */
export const heroHeadline =
  'm-0 font-display-hero font-normal uppercase leading-[1.04] tracking-[0.01em] text-hero-text';

/** Párrafo del hero. */
export const heroBody = 'm-0 text-[14px] leading-[1.6] text-hero-secondary [text-wrap:pretty]';

/** Foco visible del registro del hero. */
export const heroFocus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hero-text';
