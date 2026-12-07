/* ==========================================================================
   Patrones compartidos de Tailwind (clases utilitarias reutilizables).
   Registro del hero: home (DESIGN.md §IV) y laboratorios (DESIGN.md Parte VI).
   ========================================================================== */

/** Márgenes laterales fluidos del hero, compartidos por nav, home y laboratorio. */
export const heroGutter = 'px-[clamp(20px,4.4vw,64px)]';

/* ---- Superficies y texto ---------------------------------------------- */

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

/** Metadato mono: cifras, conteos, estados de sistema. */
export const heroMeta =
  'font-mono text-[11px] tracking-[0.08em] uppercase tabular-nums text-hero-faint whitespace-nowrap';

/** Foco visible del registro del hero. */
export const heroFocus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hero-text';

/** Campo de texto en píldora de las barras de operaciones. */
export const heroField =
  `h-[36px] px-[14px] rounded-full bg-[var(--hero-inset)] text-hero-text font-mono text-[13px] border-0 outline-none placeholder:text-hero-faint ${heroFocus} ` +
  'focus-visible:outline-offset-0 max-[620px]:h-[44px]';

/** Superficie hundida (fórmulas, matrices, vacíos) dentro de un `heroCard`. */
export const heroInset = 'rounded-[12px] bg-[var(--hero-inset)]';

/* ---- Tarjeta de laboratorio ------------------------------------------- */

export const heroCardHead =
  'flex items-start justify-between gap-3 px-[22px] pt-[20px] pb-[16px] border-b border-hero-line max-[620px]:px-[18px]';

/** Titular Anton de tarjeta de laboratorio. */
export const heroCardTitle = `${heroHeadline} mt-[8px] text-[clamp(20px,1.6vw,26px)]`;

export const heroCardBody = 'relative px-[22px] py-[18px] max-[620px]:px-[18px]';

/* ---- Controles --------------------------------------------------------- */

/** Píldora de acción secundaria (como el CTA del hero, sin acento de primaria). */
export const heroPill =
  `group inline-flex items-center justify-center gap-[8px] h-[36px] px-[16px] rounded-full border-0 text-[13px] font-medium whitespace-nowrap cursor-pointer ${heroFocus} ` +
  'transition-colors duration-150 ease-in-out disabled:opacity-35 max-[620px]:h-[44px]';

export const heroPillNormal =
  'bg-[var(--hero-cta-bg)] text-hero-text hover:not-disabled:bg-[var(--hero-cta-bg-hover)]';

/** Activo = inversión (estado), nunca acento. */
export const heroPillActive = 'bg-hero-text text-hero-ink hover:bg-hero-secondary';

export const heroPillGhost =
  'bg-transparent text-hero-secondary hover:not-disabled:bg-[var(--hero-cta-bg)] hover:not-disabled:text-hero-text';

/** Control segmentado: modos del lienzo y pestañas de matriz. */
export const heroSegment =
  'flex flex-wrap gap-[4px] p-[4px] rounded-[20px] max-[620px]:rounded-[24px] bg-[var(--hero-inset)]';

export const heroSegmentItem =
  `inline-flex items-center justify-center gap-[7px] h-[32px] px-[14px] rounded-full border-0 text-[13px] font-medium whitespace-nowrap cursor-pointer ${heroFocus} ` +
  'transition-colors duration-150 ease-in-out disabled:opacity-35 max-[620px]:h-[40px]';

export const heroSegmentNormal =
  'bg-transparent text-hero-secondary hover:not-disabled:bg-[var(--hero-cta-bg)] hover:not-disabled:text-hero-text';

export const heroSegmentActive = 'bg-hero-text text-hero-ink';

/* ---- Matriz ------------------------------------------------------------ */

export const matrixCell =
  'w-[30px] h-[30px] p-0 border-r border-b border-hero-line tabular-nums transition-[background-color,color] duration-150 ease-in-out ' +
  'hover:outline hover:outline-1 hover:outline-hero-text hover:outline-offset-[-1px]';

/* ---- Retícula de laboratorio (DESIGN.md §4, §VI.1), compartida por GRAFO/LAB y ÁRBOL/LAB ---- */

/** Contexto · lienzo · análisis. */
export const labMain =
  `grid grid-cols-[280px_minmax(0,1fr)_390px] gap-[20px] items-start w-full max-w-[1640px] mx-auto pt-[24px] pb-[48px] flex-1 ${heroGutter} ` +
  'max-[1280px]:grid-cols-[260px_minmax(0,1fr)] max-[980px]:grid-cols-1 max-[620px]:gap-3 max-[620px]:pt-[16px]';

/** Columna lateral: apila paneles. */
export const labSide =
  'flex flex-col gap-[20px] min-w-0 ' + 'max-[980px]:grid max-[980px]:grid-cols-1 max-[980px]:gap-3';

/** Ítem mono del pie de laboratorio. */
export const labFooterItem = 'font-mono text-[11px] tracking-[0.1em] uppercase tabular-nums text-hero-faint';
