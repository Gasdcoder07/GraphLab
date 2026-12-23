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

/**
 * Índice en acento invertido (DESIGN.md §VI): caja de 3px con relleno en
 * `--hero-accent` y cifra en `--hero-ink`. El margen negativo compensa el
 * padding para que la fila no se mueva al seleccionar; sin `on`, cifra tenue.
 */
export const heroAccentIndex = 'rounded-[3px] px-[5px] -mx-[5px]';
export const heroAccentIndexOn = 'bg-hero-accent text-hero-ink';

/** Titular Anton en mayúsculas. */
export const heroHeadline =
  'm-0 font-display-hero font-normal uppercase leading-[1.04] tracking-[0.01em] text-hero-text';

/** Párrafo del hero. */
export const heroBody = 'm-0 text-[14px] leading-[1.6] text-hero-secondary [text-wrap:pretty]';

/** Metadato mono: cifras, conteos, estados de sistema. */
const heroMetaType = 'font-mono text-[11px] tracking-[0.08em] uppercase tabular-nums whitespace-nowrap';
export const heroMeta = `${heroMetaType} text-hero-faint`;

/** Bloque neutro de los paginadores (DESIGN.md XI.4). */
export const pagerQuiet =
  'bg-[var(--hero-block-bg)] hover:bg-[var(--hero-block-bg-hover)] transition-colors duration-150 ease-in-out';
/** Bloque «siguiente»: llamada pasiva con filo que fluye (`.pager-flow` en base.css). */
export const pagerNext = 'pager-flow';
/** Bloque «siguiente»: texto a la izquierda, flecha centrada a la derecha (≤620px, texto alineado al inicio). */
export const pagerNextLayout =
  'flex items-center justify-end gap-[14px] text-right max-[620px]:justify-between max-[620px]:text-left';
/** Flecha del bloque «siguiente»: único acento sólido, círculo invertido de 28 px. */
export const pagerNextArrow =
  'shrink-0 grid place-items-center size-[28px] rounded-full bg-hero-accent text-hero-ink transition-transform duration-150 ease-in-out group-hover:translate-x-[2px]';

/** Foco visible del registro del hero. */
export const heroFocus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hero-text';

/** Campo de texto en píldora de las barras de operaciones. */
export const heroField =
  `h-[36px] px-[14px] rounded-full bg-[var(--hero-inset)] text-hero-text font-mono text-[13px] border-0 outline-none placeholder:text-hero-faint ${heroFocus} ` +
  'focus-visible:outline-offset-0 max-[620px]:h-[44px] max-[620px]:text-[16px]';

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

/**
 * Botón redondo solo icono (DESIGN.md §6.2). Base propia, no `heroPill` + `px-0`:
 * en el CSS generado `px-[16px]` va después de `px-0` y gana, y el SVG se
 * encoge a 0. Combinar con `heroPillNormal` / `heroPillActive` / `heroPillGhost`.
 */
const heroIconPillBase =
  `group inline-flex shrink-0 items-center justify-center p-0 rounded-full border-0 leading-none cursor-pointer ${heroFocus} ` +
  'transition-colors duration-150 ease-in-out disabled:opacity-35 disabled:cursor-not-allowed [&>svg]:shrink-0 max-[620px]:size-[44px]';

/** 36px: cabeceras, barras de operación y traza. */
export const heroIconPill = `${heroIconPillBase} size-[36px]`;

/** 32px: cabeceras de tarjeta y pie del lienzo. */
export const heroIconPillSm = `${heroIconPillBase} size-[32px]`;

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
  'max-[1280px]:grid-cols-[260px_minmax(0,1fr)] max-[980px]:grid-cols-1 max-[980px]:content-start max-[980px]:gap-3 max-[980px]:pt-[16px] max-[980px]:pb-[24px] max-[620px]:px-[12px] max-[620px]:pt-[12px]';

/** Columna lateral: apila paneles. */
export const labSide =
  'flex flex-col gap-[20px] min-w-0 ' + 'max-[980px]:grid max-[980px]:grid-cols-1 max-[980px]:gap-3';

/* ---- Vistas en una columna (≤980px, DESIGN.md VI.12) ---- */

/** Contexto o análisis fuera de la vista activa (`!`: gana a la rejilla de `labSide`). */
export const labSideOff = 'max-[980px]:hidden!';

/**
 * Lienzo fuera de la vista activa. No usa `display:none`: el canvas debe conservar
 * su tamaño, o `GraphStage` mediría 0 y `RESIZE_GRAPH` aplastaría el grafo.
 */
export const labStageOff =
  'max-[980px]:invisible max-[980px]:h-0 max-[980px]:min-h-0 max-[980px]:overflow-hidden max-[980px]:[&>*]:shrink-0';

/** Contenedor del canvas en una columna: alto propio, no el sobrante de la tarjeta. */
export const labCanvasBox = 'max-[980px]:flex-none max-[980px]:min-h-0 max-[980px]:h-[max(240px,42svh)]';

/** Cuerpo de las tarjetas de operación y traza: como `heroCardBody`, más compacto en móvil. */
export const labCardBody =
  'relative px-[22px] py-[18px] max-[620px]:px-[14px] max-[620px]:py-[12px]';

/**
 * Tarjeta de traza en una columna: pegada sobre la barra de vistas para no perder
 * los controles al mirar el lienzo. En pantallas bajas (apaisado) no se pega.
 */
export const labTraceDock =
  '[@media(max-width:980px)_and_(min-height:600px)]:sticky [@media(max-width:980px)_and_(min-height:600px)]:z-10 ' +
  '[@media(max-width:980px)_and_(min-height:600px)]:bottom-[calc(68px+env(safe-area-inset-bottom))] ' +
  'max-[980px]:bg-hero-ink max-[980px]:bg-[image:linear-gradient(var(--hero-block-bg),var(--hero-block-bg))]';

/**
 * Barra de operaciones: selector y acciones de sesión, formulario, vista previa. A
 * ≤620px las acciones de sesión (`SessionActions`, `order-last`) bajan junto a la vista previa.
 */
export const opBar =
  'flex flex-col gap-[10px] max-[620px]:flex-row max-[620px]:flex-wrap max-[620px]:items-center max-[620px]:gap-[8px] ' +
  'max-[620px]:[&>form]:w-full max-[620px]:[&>p]:flex-1 max-[620px]:[&>p]:min-w-0';
export const opBarHead = 'flex flex-wrap items-center justify-between gap-2 max-[620px]:contents';

/** Ítem mono del pie de laboratorio. */
export const labFooterItem = 'font-mono text-[11px] tracking-[0.1em] uppercase tabular-nums text-hero-faint';
