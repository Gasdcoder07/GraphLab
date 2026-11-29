# Sprint 1 · Home Page Redesign — Backlog de diseño

> Rediseño de la Home de GRAFO/LAB (DSLAB): fondo con degradado de dithering,
> espécimen animado (Grafo → Lista enlazada → Árbol).

## Contexto

- Objetivo: fondo con degradado visible mediante tramado ordenado Bayer
  (8×8) con celdas de 4px, y etapa de muestra animada que morphs entre las tres
  estructuras base del módulo activo (Grafo, Lista, Árbol).
- Referencia de diseño: `DESIGN.md` (rampa monocroma, tramado Bayer, movimiento
  restringido, checklist de §15).

## Estado de verificación

- `npm run build` (tsc --noEmit + vite build): OK.
- `npm run test`: 15/15 OK.
- Capturas realizadas en headless (desktop 1600px, tablet 1100px, mobile 420px,
  y vista `#/grafos`): OK de captura; QA visual pendiente por limitación de
  lectura de imágenes en esta sesión.

## Backlog

### Bloque A — Fondo con degradado de dithering (P0)

- [ ] Validar que el degradado (foco radial + caída vertical, densidad Bayer,
      celdas 4px, alpha ≤ 0.13) se lee como gradiente y no como textura plana.
- [ ] Validar contraste AA para metadatos pequeños (kicker 8px, footnotes) sobre
      el patrón: `--text-faint` ≈ 0.13 luminancia vs. celdas ≈ 0.15 luminancia →
      posible baja legibilidad. Ajustar densidad o añadir banda sólida.
- [ ] Verificar con `prefers-reduced-motion` que el fondo estático se mantiene.

### Bloque B — Espécimen animado (P0)

- [ ] Corregir reinicio de `animateMotion` al cambiar fase (agregar key por fase).
- [ ] Confirmar que la transición con `rAF` + `easeInOutCubic` (~1.1s) no produce
      flash en crossfade de aristas al iniciar (`setProgress(0)` aplicado).
- [ ] Confirmar que los nodos se desplazan sin re-render costoso (setState a 60fps
      solo durante transición; OK).
- [ ] Pausa/reanudar ciclo con SMIL (`svg.pauseAnimations`).

### Bloque C — Contenido semántico en la fase (P1)

- [ ] Restaurar etiquetas de matriz a notación `V1…V6` (diseño usa `V₁`; no letras).
- [ ] Validar inset contextual: GRAFO (matriz), LISTA (cadena + head/tail),
      ÁRBOL (padres). Centrado vertical del contenido por fase.
- [ ] Validar métricas por fase: `|V|/|E|/Σdeg` (GRAFO), `O(n)` (LISTA),
      `O(log n)` (ÁRBOL).

### Bloque D — Layout responsive (P1)

- [ ] Verificar hero en 1280 / 980 / 620 / 420 (stage full-width, tabs a 2 filas,
      controls wrap, inset, footer).
- [ ] Verificar que el stage no colapsa (min-height útil del canvas ≥ 230px).

### Bloque E — Accesibilidad y movimiento (P1)

- [ ] `prefers-reduced-motion`: sin paquete, sin auto-ciclo, transición instantánea.
- [ ] Botón Pausa: `:focus-visible` visible (estado activo ya verificado).
- [ ] `aria-pressed` en tabs, `aria-live` en status, `aria-label` del SVG.

## Definition of done sugerida

- [ ] `npm run test` + `npm run build` verdes.
- [ ] Capturas aceptadas por el humano (desktop/tablet/mobile).
- [ ] Checklist de diseño §15 superado para los bloques A–E.

## Notas técnicas

- Fondo: `src/components/home/DitherBackdrop.tsx` (Bayer 8×8, celda 4px, sin
  animación continua; redraw solo en resize).
- Animación: `src/components/home/SpecimenPanel.tsx` (estado `positions`,
  `phase`, `prevPhase`, `progress`; ciclo con timer + SMIL).
- Estilos: `src/styles/home.css` (+ tokens de `app.css`).

**Siguiente paso sugerido:** cerrar Bloque A, B y C → sprint 2 (polish + QA).
