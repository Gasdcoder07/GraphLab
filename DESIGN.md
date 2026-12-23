# DS/LAB — Reglas de diseño UI/UX

Documento normativo del lenguaje visual e interactivo de **DS/LAB**. Describe **reglas, criterios y semántica**, no una estructura de archivos ni una plantilla cerrada. Sirve como base reutilizable (skill) para nuevas implementaciones.

> Principio raíz: la interfaz es un **instrumento de laboratorio**. Todo elemento debe parecer medible, técnico y deliberado. Si una decisión no aporta información, jerarquía o control, se elimina.

---

## 0. Alcance: dos registros visuales

DS/LAB tiene **dos registros** que comparten principios (Parte I) pero no estética:

| Registro | Dónde aplica | Estética | Normativa |
|---|---|---|---|
| **Registro del hero** | Toda la home (Partes III y IV) **y el marco de los laboratorios**: cabecera, tarjetas, controles, chips, matrices, badges y footer (Parte VI) | Fondo oscuro atmosférico, Anton para marca y titulares, un acento invertido entre temas (hueso en oscuro, negro en claro), grises cálidos, superficies suaves de radio 12–16px sin borde ni sombra, píldoras | Partes III, IV y VI |
| **Sistema base 1-bit** | **El lienzo** de cada laboratorio (canvas) y la codificación de datos que reproduce (leyenda, celdas de matriz) | Monocromo estricto, tramado ordenado Bayer, discos y aristas blancos | Parte II (§7–§8 vigentes; §2.3, §5, §6 y §13 sustituidos por la Parte VI fuera del canvas) |

**Regla de frontera:** al laboratorio cruzan el acento, Anton, las píldoras, los radios suaves y los grises cálidos. **No** cruzan el degradado del título (solo en el hero), las manchas difusas del espécimen (salvo el fondo ambiental «lava» de §VI.1) ni la secuencia de entrada GSAP o el *scroll reveal*. Dentro del canvas nada del hero entra: la semántica de §8 sigue en monocromo.

En caso de conflicto: Parte III gana dentro del hero; Parte VI gana en el marco del laboratorio; Parte II gana dentro del canvas; la Parte I no admite excepciones.

---

# Parte I — Principios compartidos

Se cumplen en ambos registros, sin excepción.

1. **El texto domina.** Ningún fondo, textura, espécimen o animación compite con la lectura. Contraste AA para texto (≥4.5:1; ≥3:1 para texto display ≥24px).
2. **Sin color semántico.** Nunca rojo/verde/azul para éxito, error o alerta. El estado se codifica con contraste, inversión, patrón, borde, forma y texto. (El acento del hero es identidad de marca, no estado.)
3. **Tramado ordenado, nunca ruido.** Todo dithering es determinista (Bayer 8×8 o tablero 4px). Nunca ruido aleatorio ni imágenes externas.
4. **Datos en mono.** Números, métricas, fórmulas, estados y etiquetas técnicas usan `JetBrains Mono`, con `tabular-nums` cuando se alinean.
5. **Tokens centralizados.** Todo color, fuente o textura sale de `src/styles/tokens.css` (alias Tailwind en `tailwind.css`). Nada de valores sueltos repetidos en componentes; si un valor se usa más de una vez, se convierte en token.
6. **Movimiento interrumpible y opcional.** Toda animación se detiene con `prefers-reduced-motion`, no bloquea la interacción y se pausa con la pestaña oculta.
7. **Accesibilidad estructural.** Un solo `h1` por pantalla; `:focus-visible` siempre visible; decoración con `aria-hidden`; la información de un canvas tiene equivalente textual.
8. **Copy en español**, técnico y directo, sin signos de exclamación, centralizado en `src/data/` cuando es contenido editorial.
9. **Una acción primaria por contexto.** El resto son secundarias o fantasma.

---

# Parte II — Sistema base 1-bit (lienzo de los laboratorios)

> Desde la Parte VI, el marco del laboratorio (cabecera, tarjetas, controles, matrices, footer) sigue el registro del hero. Esta parte rige el canvas y su codificación de datos (§7–§8); §2.3, §5, §6 y §13 quedan como referencia histórica fuera del canvas.

## 1. Principios del sistema base

1. **Monocromo funcional.** Solo la rampa negro → gris → blanco. El color nunca es decorativo.
2. **El contraste es la jerarquía.** Se jerarquiza con luminosidad, inversión y densidad tipográfica, no con tamaño excesivo.
3. **1-bit como lenguaje.** Tramado, puntos y scanlines visibles pero subordinados al contenido.
4. **Bordes antes que sombras.** Estructura con líneas de 1px; sombras **duras y desplazadas**, nunca difusas.
5. **Prosa en display, datos en mono.** Títulos y descripciones en display; todo dato en mono.
6. **Inversión = estado.** Blanco sobre negro / negro sobre blanco indica selección, activación o foco. Se usa con moderación.
7. **Densidad controlada.** Paneles con padding de 13px, separación de 16px, textos pequeños con tracking amplio.
8. **Todo control explica su efecto.** Deshabilitados con `title` que dice cómo habilitarlos; los modos muestran pista contextual.
9. **El estado siempre es visible.** Modo activo, vista de complemento, origen de arista, hover y métricas se reflejan en la UI, no solo en el canvas.

## 2. Paleta y tokens

### 2.1 Rampa

| Token | Valor | Uso |
|---|---|---|
| `--black` | `#000000` | sombras, texto sobre claro |
| `--bg` | `#050505` | fondo global (y color de llegada del hero, §IV) |
| `--bg-elevated` | `#0b0b0b` | superficies elevadas |
| `--bg-panel` | `#0e0e0e` | paneles |
| `--bg-inset` | `#060606` | huecos, celdas, campos |
| `--line` | `#2a2a2a` | divisores y bordes base |
| `--line-strong` | `#3d3d3d` | bordes de controles interactivos |
| `--text` | `#ececec` | texto principal |
| `--text-dim` | `#949494` | texto secundario |
| `--text-faint` | `#808080` | metadatos y kickers (AA sobre `--bg-panel`) |
| `--white` | `#ffffff` | foco, hover, estado activo |
| `--paper` | `#f2f2f2` | relleno claro (vértices, botones activos) |

**Reglas**
- Ningún color fuera de la rampa. Grises intermedios se derivan de `rgba(255,255,255,α)` o `rgba(0,0,0,α)`.
- El blanco puro se reserva para foco, hover, guías y estados activos; el texto de lectura usa `--text`.
- Los tokens `--hero-*` **no** se usan en este registro.

### 2.2 Texturas

| Token | Descripción | Uso |
|---|---|---|
| `--dots-white-6` | puntos blancos 6% en tile 4×4 | fondo de paneles de laboratorio y body |
| `--dots-white-12` | puntos blancos 12% | rieles de sliders |
| `--dots-white-20` | puntos blancos 20% | franja de dithering del header |
| `--dots-black-24` | puntos negros 24% | tramado sobre superficies claras |
| `--dots-black-40` | puntos negros 40% | semitono marcado, celdas de bucle |
| `--scanlines` | líneas 1px cada 4px al 1.8% | overlays de panel y body |

**Reglas**
- Las texturas son **fondo**, nunca relleno de texto.
- Máximo tres capas por panel: color + puntos + scanlines.
- En canvas, el tramado se genera por umbral Bayer.
- **Degradado tramado:** campo de densidad umbralizado con Bayer, celdas ≥3px, opacidad de primer plano ≤0.18, dibujado una vez por tamaño de ventana.
- La home desactiva puntos y scanlines del body (`body:has(.home)`); bajo el hero rige el registro del hero (§IV).

### 2.3 Geometría

| Token | Valor | Regla |
|---|---|---|
| `--radius` | `3px` | radio máximo de paneles y controles |
| `--shadow-hard` | `5px 5px 0 #000` | sombra de panel, sin blur |
| Sombra de control activo | `2–3px 2–3px 0` gris/negro | refuerza presionado/activo |
| Bordes | `1px solid` | estructura por defecto |
| Separación entre paneles | `16px` | escritorio (12px en móvil) |
| Padding de panel | `13px` cuerpo; `11px 13px` cabecera | — |

**Reglas**
- Sin sombras difusas, glassmorphism ni blur decorativo. `backdrop-filter` solo en header sticky y chips flotantes sobre canvas.
- Radios >3px prohibidos en contenedores; los indicadores circulares (swatches, thumbs) son la excepción.
- Los interactivos tienen borde visible en reposo o hover.

## 3. Tipografía

### 3.1 Familias

- **Display:** `Space Grotesk` (400/500/600/700), fallback `Inter`, `system-ui`. Es también la fuente del `body`.
- **Mono:** `JetBrains Mono` (400/600/700), fallback `SFMono-Regular`, `Consolas`.
- Se cargan con `@fontsource` en `src/main.tsx`. `Anton` existe solo para el hero (Parte III) y está prohibida aquí.

**Reglas**
- Títulos, nombres de panel, descripciones y copy en display; números, estados, fórmulas, matrices, badges, footer y metadatos en mono.
- No mezclar display y mono en una misma línea de datos.

### 3.2 Escala

| Rol | Tamaño | Peso | Tracking / caja |
|---|---|---|---|
| Título de marca (header de laboratorio) | 20px | 700 | `-0.04em` |
| Título de panel | 14px | 600 | `-0.02em`, sentence case |
| Título de definición | 15px | 600 | `-0.02em` |
| Cuerpo / descripción | 11–12px | 400 | normal |
| Etiqueta de control | 9–10px | 600 | uppercase, `0.04em` |
| Kicker / metadato | 8–9px | 400–600 | uppercase, `0.14–0.16em` |
| Valor de estadística | 20px | 400–700 | mono, `line-height: 1` |
| Footer | 8–9px | 400 | uppercase, `0.1em` |

**Reglas**
- Etiquetas en mayúsculas con tracking amplio; títulos en sentence case; nunca párrafos en mayúsculas.
- Pesos permitidos: 400, 600, 700.
- Texto de lectura ≥10px; metadatos decorativos pueden llegar a 8px.
- Fórmulas en mono, con prefijo `>` y cursor parpadeante tipo terminal.

## 4. Layout del laboratorio

### 4.1 Retícula

- Contenedor máximo `1640px`, centrado, padding lateral `16px`.
- Escritorio: tres columnas → `280px` (contexto) · `minmax(0,1fr)` (lienzo) · `390px` (análisis).
- La columna central crece; las laterales son estables. Hijos con `min-width: 0`.
- Lienzo con altura mínima útil: `440px` escritorio; en una columna, `max(240px, 42svh)`.
- Máximo dos niveles de panel. Orden de lectura = orden visual: contexto → acción → resultado.
- Header sticky arriba; footer de estado al final.

### 4.2 Breakpoints

| Ancho | Comportamiento |
|---|---|
| `> 1280px` | 3 columnas |
| `≤ 1280px` | 2 columnas: contexto + lienzo; análisis abajo en 2 columnas |
| `≤ 980px` | 1 columna; en los laboratorios, tres vistas con barra inferior (VI.12) |
| `≤ 620px` | 1 columna; header no sticky; presets y badges a 1 columna |

**Reglas**
- Se colapsa por contenido, no por dispositivo.
- En móvil el lienzo va antes que los paneles de análisis.
- No se oculta funcionalidad esencial; solo metadatos decorativos.

## 5. Superficies y jerarquía

De atrás hacia adelante:

1. **Body:** `--bg` + gradiente radial tenue + puntos 6%.
2. **Scanlines globales:** overlay fijo, `pointer-events: none`.
3. **Panel (`panel`):** `--bg-panel` + puntos 6% + borde `--line` + sombra dura + scanlines internas al 30%.
4. **Cabecera de panel:** blanco al 1.8%, borde inferior, kicker + título + metadato.
5. **Inset:** `--bg-inset` + borde tenue, para fórmulas, celdas y vacíos.
6. **Activo:** inversión a `--white` con texto negro; en canvas, disco blanco puro sobre el gris tramado del resto.

**Reglas**
- Un panel se lee como unidad: cabecera, cuerpo, borde y sombra consistentes.
- Elevación = borde + sombra desplazada; nunca blur.
- Las superficies claras (`--paper`) son escasas y siempre indican estado o énfasis.

## 6. Componentes

Las clases reutilizables viven en `src/styles/ui.ts` (`panel`, `panelHead`, `panelKicker`, `panelTitle`, `panelMeta`, `panelBody`, `btnBase`, `btnNormal`, `btnActive`, `btnGhost`, `btnPrimary`, `matrixCell`). Se componen; no se reescriben.

### 6.1 Panel
- Cabecera con **kicker numerado** (`01 / FAMILIAS`), título y metadato no interactivo a la derecha.
- Cuerpo con padding `13px`. Título en sentence case; kicker en mayúsculas mono.

### 6.2 Botón
- Rectángulo, borde 1px, mono 10px uppercase.
- Hover: invierte a blanco/negro. Activo: `translate(1px,1px)` + sombra dura corta.
- Deshabilitado: opacidad `0.35`, `not-allowed`, `title` explicativo.
- Variantes: `btnPrimary` (relleno `--paper`, una por contexto), `btnGhost` (terciaria).
- Las acciones cuyo icono o glifo es inequívoco van **solo con icono**, con `aria-label` (nombre) y `title` (qué hace o, deshabilitada, por qué y cómo habilitarla). Son las de barra, sesión y vista: conmutadores de cabecera, `Ḡ`, deshacer/limpiar, representaciones, pasos de la traza y GitHub del pie del menú. Conservan el texto las acciones de ejecutar (verbo + argumento), la navegación (vuelta con el nombre del tema, enlaces del nav —incluido `GitHub`—, `Inicio`, `LAB →`) y cualquier acción sin icono evidente.

### 6.3 Toggle
- Track `30×16px`, thumb cuadrado `10×10px`, sin radio. Off: gris; On: track claro, thumb negro.
- Input real accesible (no `display:none`), foco visible sobre el track.

### 6.4 Slider
- Etiqueta + valor en caja; riel de 4px con puntos; thumb rectangular claro con sombra dura; rango min/max en mono 8px. El valor siempre visible.

### 6.5 Badge de estado
- Etiqueta pequeña + valor con icono `check`/`x`. `ok` refuerza borde y texto; `no` baja contraste sin ocultar.

### 6.6 Tabs
- Segmentado con borde y fondo inset; activa con inversión total; `role="tablist"`/`role="tab"` + `aria-selected`.

### 6.7 Estadísticas
- Rejilla de 3 columnas; valor grande mono; unidad en la etiqueta; totales derivados con su fórmula al lado.

### 6.8 Chips y leyendas
- Chips sobre canvas: negro translúcido, borde tenue, mono 9px. Activo: inversión (`ORIGEN`, `MOSTRANDO Ḡ`).
- Leyenda contextual: swatches 10px + línea de muestra + estado de hover.

### 6.9 Estados vacíos
- Explican **qué falta** y **cómo resolverlo**. Borde discontinuo, inset con puntos, icono tenue, mensaje mono.
- Canvas: `SIN VÉRTICES` + instrucción. Nunca tablas vacías ni métricas inventadas.

### 6.10 Tabla / matriz
- Cabeceras y esquina sticky; celdas `28×28px` mono 10px.
- Valor: inversión clara; múltiple: inversión + borde interior; negativa: oscuro + contorno claro; bucle: claro tramado.
- Hover: contorno blanco interior sin mover el layout. Scroll en ambos ejes dentro del panel.

### 6.11 Tarjeta de definición
- Kicker `DEFINICIÓN FORMAL`, título, glifo `§`; badge del preset, título matemático, descripción y fórmula tipo terminal como cierre. Sin acciones.

## 7. Interacción en el laboratorio

### 7.1 Modos
- `Mover`, `Vértice`, `Arista`, `Eliminar`; uno activo (inversión + `aria-pressed`).
- Cursor por modo: `grab`, `grabbing`, `crosshair`, `not-allowed`. Pista contextual en chip sobre el canvas.

### 7.2 Manipulación directa
- **Mover:** arrastre limitado a márgenes útiles.
- **Vértice:** clic en vacío; sobre un vértice no crea nada.
- **Arista:** origen → destino; origen con anillo discontinuo + chip `ORIGEN`; mismo vértice = bucle; clic en vacío cancela.
- **Eliminar:** clic sobre vértice o arista con previsualización en hover.
- Aristas múltiples curvadas; bucles como anillos escalonados; aristas de borde a borde; flecha en el borde de llegada.
- Hitbox mayor que el elemento (vértice ~20px visible / ~26px hitbox; arista ~9px de tolerancia).

### 7.3 Hover e inspección
- Vértice: halo tramado, inversión, aristas incidentes resaltadas, resto atenuado; vecinos con halo tenue.
- El hover se escribe en la leyenda (`deg` o `in/out`) y no mueve el layout.

### 7.4 Bloqueo por contexto
- En Ḡ: edición deshabilitada, chip visible y salida explícita (`Volver a G`).

### 7.5 Feedback
- Toda acción cambia de inmediato canvas, métricas o matrices.
- Destructivas sin modal si son reversibles; si no, se confirman.
- Footer: `nV / mE`, modo, dirección y vista Ḡ.

## 8. Semántica visual de los datos (canvas del laboratorio)

| Concepto | Codificación | Regla |
|---|---|---|
| Vértice base | Disco con sombreado Bayer blanco sobre negro; etiqueta mono fuera del disco | Forma y tamaño estables |
| Vértice raíz / activo | Disco `--white`; resto en gris tramado | Punto focal único |
| Vértice hover / origen | Disco blanco, radio +2px, halo tramado | El halo no tapa etiquetas |
| Vecino en hover | Halo tramado tenue | No invertir |
| Grado impar (no dirigido) | Anillo sólido a `radius + 5` | Solo si `deg > 0` |
| Partición V₂ | Anillo discontinuo `[2,4]` a `radius + 5` | Distinto de hover |
| Arista normal | Blanco 74% (≈`#bdbdbd`), 1.5px | — |
| Arista resaltada | Blanca 2.4px | Hover o incidencia |
| Arista atenuada | Opacidad 0.24 | Contexto de hover |
| Atenuación por profundidad | Más tenue y fina cuanto más lejos del origen BFS | — |
| Pulso de recorrido | Punto blanco que recorre aristas en orden BFS | Off con reduced-motion |
| Complemento | Discontinua `[5,5]` | Nunca sólida |
| Guía de nueva arista | Discontinua blanca + punto en cursor | Solo en modo arista |
| Digrafo | Punta de flecha en destino | También en bucles |
| Grado visible | Badge `deg n` o `−in +out` | Cambia arriba si no cabe |

**Reglas**
- La forma nunca cambia por estado; solo relleno, borde, halo y tamaño.
- Un elemento no lleva dos significados de tramado: si es impar y V₂, prioriza V₂ y comunica lo impar en el badge.
- Etiquetas con contraste AA sobre su relleno; si el patrón lo reduce, núcleo sólido.

> Esta tabla **no** aplica al espécimen del hero, que es decorativo y no codifica datos (§III.6).

## 9. Microcopy

- Títulos de panel en sentence case (`Estructura en vivo`); etiquetas, kickers y metadatos en MAYÚSCULAS mono.
- Infinitivo para acciones (`Mover`, `Limpiar`, `Volver a G`); instrucciones en segunda persona, una frase.
- Notación: `|V|`, `|E|`, `deg(v)`, `Σ deg(v)`, `Kₙ`, `Kₘ,ₙ`, `Ḡ`, `V₁`, `V₂`.
- Estados: `Sí` / `No`, `Vacío`, `Sin aristas`, `N/A · digrafo`. "OK" solo en metadatos de sistema.
- Deshabilitados explican causa y solución. Si un texto no cabe, primero se acorta; nunca <8px ni información esencial solo en tooltip.

## 10. Accesibilidad (sistema base)

- `:focus-visible`: contorno blanco 2px, offset 2px (global en `base.css`).
- Controles nativos (`button`, `input[type=checkbox|range]`).
- ARIA: `aria-pressed` en modos y presets, `aria-selected` en tabs, `role="toolbar"`, `role="tablist"`.
- Canvas del laboratorio: `role="img"` + `aria-label`; equivalente textual en métricas, matrices y leyenda.
- No transmitir información solo por textura: acompañar con texto o icono.
- Áreas táctiles: ~26px de radio en canvas; ≥40px en controles a ≤620px.
- Tabulación: header → contexto → herramientas → canvas → análisis → matrices.

## 11. Movimiento (sistema base)

- Transiciones `0.12–0.14s ease` en color, borde, fondo y transform.
- Único movimiento continuo general: cursor de fórmula (`steps(2, start)`, 1.1s).
- Press con `translate(1px,1px)`, nunca escala.
- Prohibido: animaciones de entrada, parallax, rebotes, loaders decorativos.
- **Excepción — pulso de recorrido:** el lienzo puede animar un pulso BFS dentro del canvas, sin UI nueva, sin bloquear la interacción y sin movimiento con `prefers-reduced-motion`.
- Con `prefers-reduced-motion`, `base.css` reduce animaciones y transiciones a `0.01ms` sin eliminar cambios de estado.

## 12. Iconografía

- Lineal, trazo `1.8`, viewBox `24×24`, `currentColor`, sin rellenos ni multicolor.
- 11–12px en badges/leyenda, 14–15px en botones, 26px en vacíos.
- Un solo set; si falta un glifo, se dibuja con el mismo trazo y grid.

## 13. Scroll y densidad

- Scrollbars de 8px, pista casi negra, thumb gris.
- Tablas y listas scrollean dentro de su panel; matrices ~320px de alto máximo (~360px en 2 columnas).
- El canvas no scrollea: se adapta y redistribuye nodos al redimensionar.

---

# Parte III — Hero de portada

Lenguaje propio, aprobado en `DESIGNHERO.md`, que **sustituye** las reglas en conflicto de la Parte II solo dentro del hero (tabla en §III.10).

## III.1 Intención

- El hero es una **portada**, no un panel de instrumento: comunica identidad (`DS/LAB`), propuesta (ver la estructura antes de escribir código) y una sola acción (`Empezar el temario →`, bajo el título).
- El espécimen (grafo → lista → árbol) es **atmósfera**, no contenido: tenue, difuso, sin etiquetas, siempre por detrás del texto.
- **Pantalla limpia:** sin paneles de cristal, capas esmeriladas, bordes gruesos ni sombras. Se probó y se descartó.

## III.2 Composición y capas

- Sección a pantalla completa: `h-[100svh]`, `min-h: 720px` (640px en <768px), `overflow: hidden`, fondo `--hero-bg`.
- Capas (z), de atrás hacia adelante:

| z | Capa | Interacción |
|---|---|---|
| 0 | Espécimen (canvas o SVG de respaldo), opacidad de reposo `0.82` | `pointer-events: none`; el puntero se escucha en el `<section>` |
| 2 | Degradado inferior `transparent → #050505` (22vh) | ninguna |
| 10 | Título `DS/LAB`, propuesta y CTA | texto seleccionable |
| 20 | Nav (logo, enlaces, menú) | — |
| 30 | Cortina negra de entrada (se elimina al terminar) | ninguna |

- Distribución: nav arriba; debajo, una columna centrada vertical y horizontalmente con título → propuesta → CTA. El CTA queda siempre pegado al título (no hay bloques anclados abajo ni indicador de fase).
- Márgenes laterales fluidos `clamp(20px, 4.4vw, 64px)`, compartidos por nav y columna central.
- El espécimen queda detrás del título (z-0); la escena se centra a ~44% de la altura y se limita en el renderer.

## III.3 Tokens del hero

Definidos en `tokens.css` con prefijo `--hero-*` y alias Tailwind (`text-hero-text`, `text-hero-secondary`, `text-hero-tertiary`, `text-hero-muted`, `text-hero-faint`, `text-hero-accent`, `hero-edge`, `font-display-hero`).

| Token | Valor | Uso |
|---|---|---|
| `--hero-bg` | radial `#1a1a17 → #0a0a0a (55%) → #050505` en 60% 40% | fondo del hero |
| `--hero-text` | `#f2f2f2` | titulares, enlaces activos |
| `--hero-text-secondary` | `#bdbdb5` | enlaces del nav, párrafo izquierdo |
| `--hero-text-tertiary` | `#a9a9a2` | texto terciario (libre en el hero) |
| `--hero-text-muted` | `#9a9a93` | barra del logo, enlace secundario |
| `--hero-text-faint` | `#8a8a84` | metadatos atenuados |
| `--hero-accent` | `#f3eee4` = `--bg` del tema claro (claro: `#050505` = `--bg` del oscuro; acento invertido entre temas) | etiquetas mono, flechas, barra de progreso, fallback del título; relleno del índice seleccionado (invertido, cifra en `--hero-ink`) |
| `--hero-title-gradient` | `#fbf7ef → #f3eee4 (55%) → #bfb4a2` (claro `#2a251e → #141210 → #050505`) | capa sólida del título |
| `--hero-title-dither-gradient` | `#f3eee4 → #bfb4a2` (claro `#1c1914 → #050505`) | capa tramada del título |
| `--hero-edge` | `#d8cfb8` | aristas del espécimen |
| `--hero-cta-bg` / `-hover` | `rgba(255,255,255,.07)` / `.12` | CTA |
| `--hero-block-bg` | `rgba(255,255,255,.035)` | superficies suaves (`heroCard`) |
| `--hero-dither-checker` | `conic-gradient` tablero 4px | máscara de tramado (`.hero-dither`) |

**Reglas**
- El acento es **invertido entre temas**: en oscuro toma el fondo del tema claro (`#f3eee4`, hueso) y en claro el fondo del oscuro (`#050505`, negro); ya no es ámbar. El degradado del título sigue la misma inversión (hueso en oscuro, negro en claro). No queda ningún color fuera de la rampa cálida.
- El acento marca identidad y orientación (etiquetas, flechas, progreso), nunca estado válido/inválido.
- **Acento invertido**: el índice de la fila seleccionada (selector de temas, filas de preset, lección actual de la página de tema, tema actual del menú) se dibuja como caja de radio 3px rellena de `--hero-accent` con la cifra en `--hero-ink` (`heroAccentIndex` + `heroAccentIndexOn` en `styles/ui.ts`; el margen negativo compensa el padding para que la fila no se mueva). La flecha sigue en acento como texto.
- Los grises cálidos del hero (`#bdbdb5`…) son exclusivos del hero; fuera de él se usa la rampa base.
- Ampliar el acento o las manchas solo a través de estos tokens. Los grises inline que aún quedan en componentes (`#6b6b66`, `#4a4a45`, `#9a9a93`) deben migrarse a tokens.

## III.4 Tipografía del hero

| Rol | Familia | Tamaño | Detalle |
|---|---|---|---|
| Título `DS/LAB` (`h1`) | Anton 400 | `clamp(84px, min(23.6vw, 40svh), 380px)` | `letter-spacing: 2px`, `line-height: .9`, estirado `scaleY(1.35)` desde arriba |
| Logo del nav | Anton | 28px | barra `/` en `--hero-text-muted` |
| Propuesta | Anton | `clamp(24px, 2.4vw, 36px)` | uppercase, `line-height: 1.04`, `max-width: 24ch`, centrada |
| Párrafo | Space Grotesk (body) | 13–14px | `line-height: 1.6`, `max-width: 44ch`, `text-wrap: pretty` |
| Nav / CTA | Space Grotesk | 14px / 15px (500) | sentence case |

**Reglas**
- Anton solo para marca y titulares del hero; nunca en datos ni en párrafos.
- El título gigante es la única jerarquía por tamaño permitida en el proyecto.
- Párrafos en sentence case; las mayúsculas quedan para Anton y etiquetas mono.

## III.5 Título `DS/LAB`

- Un solo `h1` accesible con dos capas visuales:
  1. **Sólida** (`.hero-title__solid`): `--hero-title-gradient` con un oscurecimiento hacia abajo (hasta `rgba(5,5,5,.82)`), opaca para tapar el espécimen.
  2. **Tramada** (`.hero-title__dither`, `aria-hidden`): `--hero-title-dither-gradient` al 75%, enmascarada con el tablero 4px y desvanecida hacia abajo.
- `background-clip: text` con prefijo `-webkit-`; sin soporte → color plano `--hero-accent`.
- El tramado vive en el título, no en los nodos.

## III.6 Espécimen de fondo

Motor: `SpecimenRenderer` (`lib/specimenRenderer.ts`, Canvas 2D, sin WebGL ni librerías 3D), consumido por `SpecimenPanel.tsx`.

**Estructura**
- Seis nodos (`NODE_IDS` A–F) que mutan en ciclo: grafo (`n=6 · e=7`) → lista enlazada (`n=6 · e=5`) → árbol binario (`n=6 · h=3`), en 3D con perspectiva.
- Ciclo: transición `1500ms` (`easeInOutCubic`) + reposo `3800ms`, con stagger de nodos y aristas.

**Nodos: manchas de luz**
- Sprite pre-renderizado de **tres lóbulos radiales desfasados** (perfil irregular, no esfera), gris casi neutro `rgb(242,242,238)`, alpha pico ~.42/.26/.18 que cae a 0 antes del borde.
- Blur por remuestreo a baja resolución (sprites de 128px y 56px), generado **una vez**, nunca por frame.
- Profundidad por tamaño, opacidad y niebla (más lejos = más pequeño, tenue y difuso).
- **Prohibido en nodos:** silueta, borde, brillo especular, sombra, tramado, etiqueta. No se identifican individualmente ni contrastan con el título.

**Aristas**
- Punteadas `[1, 6]`, `lineCap: round`, color `--hero-edge`, opacidad por profundidad; se pintan antes de las manchas.
- Morph: persistentes fijas, nuevas se dibujan, retiradas se retraen; el dash se ancla a la longitud dibujada para no "nadar".

**Interacción**
- El puntero se escucha sobre el hero completo; el canvas tiene `pointer-events: none`.
- Inclinación máx. ±13°, suavizado `0.08`, parallax por capa 7px·persp, idle lento.
- Puntero grueso (táctil): presupuesto de píxeles reducido. (Pendiente según `DESIGNHERO.md` T9: desactivar la inclinación por puntero en táctil y dejar solo el movimiento idle.)

**Rendimiento**
- DPR tope 2 y presupuesto de píxeles (`1.6 MP`, `0.7 MP` en puntero grueso).
- Pausa con `document.hidden` y fuera de viewport; sprites y patrones cacheados.

## III.7 Nav, propuesta y CTA

**Nav** (`HomeNav`)
- Overlay absoluto de 64px, sin fondo ni borde. Logo a la izquierda, enlaces centrados (`Temario`, `Método`, `GitHub`), a la derecha **solo el menú** (`NavMenuTrigger`). Idioma y tema viven dentro del menú; el nav no lleva CTA.
- Enlaces: 14px `--hero-text-secondary`, hover a `--hero-text`. En <768px se ocultan.

**Propuesta** (bajo el título): titular Anton en mayúsculas (`t.home.hero.title`) y una línea de párrafo (`t.home.hero.body`, `--hero-text-secondary`, `max-width: 52ch`). Sin contenedor.

**CTA** (acción primaria única del hero, bajo la propuesta)
- `<a>` real: `Empezar el temario` + flecha 16px en `--hero-accent`. Destino: la primera lección del currículo, en orden de estudio, con vista propia (`hasLessonView`; hoy 2.1 «Lista simple»); se calcula en `Hero.tsx` desde `CURRICULUM`.
- Píldora: alto 48px, padding `0 24px`, radio 999px, `--hero-cta-bg`, **sin borde, sombra ni blur**. Hover: `--hero-cta-bg-hover` y la flecha avanza 2px.
- Foco: `outline` 2px offset 2px en `--hero-text`.

**Copy**: en el diccionario (`t.home.hero`, `t.home.nav`); `src/data/heroContent.ts` solo guarda `HERO_NAV_LINKS` y `HERO_TITLE`.

## III.8 Sin indicador de fase

- El espécimen no lleva leyenda (`GRAFO · LISTA · ÁRBOL`, barra de progreso ni métrica `n · e`): es atmósfera, no contenido (§III.1). Canvas y fallback son `aria-hidden`.

## III.9 Movimiento del hero

**Secuencia de entrada** (GSAP + `@gsap/react`, una vez al montar):
1. Cortina negra que se funde (0.9s).
2. Espécimen aparece a su opacidad de reposo con leve escala `1.04 → 1` (1.4s).
3. Título se revela con `clip-path` y desplazamiento (1.1s, `expo.out`).
4. Nav desciende; propuesta y CTA suben (0.8s).
5. Se retiran la cortina y las propiedades temporales (`clearProps`).

**Reglas**
- Los estados iniciales se aplican antes del primer paint (sin parpadeo).
- La entrada no bloquea la interacción ni se repite al volver a la home dentro de la misma montura.
- Hover de enlaces y CTA: `150ms ease-in-out`.
- **`prefers-reduced-motion`:** sin secuencia de entrada (la cortina se oculta de inmediato), el renderer dibuja un frame estático sin rAF continuo.
- **Fallo del canvas** (`start()` falla o lanza): se muestra `StaticSpecimen`, SVG con las mismas manchas (gradientes radiales + `feGaussianBlur`) y aristas punteadas.

## III.10 Reglas de la Parte II que el hero deja en suspenso

| Regla del sistema base | En el hero |
|---|---|
| Solo rampa monocroma (§1.1, §2.1) | Un acento invertido (`#f3eee4` / `#050505`), degradado invertido en el título y grises cálidos `--hero-text-*` |
| Sin blur ni gradientes llamativos (§2.3) | Fondo radial, degradado del título y manchas difusas en los nodos |
| Radios ≤3px (§2.3) | CTA en píldora (999px) |
| Bordes 1px + sombra dura en contenedores (§2.3, §5) | CTA sin borde ni sombra |
| Dos familias tipográficas (§3.1) | Se añade Anton para marca y titulares |
| Sin jerarquía por tamaño excesivo (§1.2) | Título gigante `clamp(84px, min(23.6vw, 40svh), 380px)` |
| Sin animaciones de entrada ni parallax (§11) | Secuencia de entrada GSAP, ciclo del espécimen y parallax por puntero |
| Paneles con kicker numerado (§6.1) | El hero no usa paneles ni kickers `NN /` |
| Semántica de vértices (§8) | El espécimen no codifica datos: sin etiquetas, grados ni estados |

## III.11 Accesibilidad y responsive del hero

- Un solo `h1` (`#hero-title`, referenciado por `aria-labelledby` de la sección); copia tramada `aria-hidden`.
- Tabulación: logo → enlaces → menú → CTA. Foco visible en todos.
- Contraste ≥4.5:1 para texto sobre las zonas más claras del espécimen; ≥3:1 para el título.
- CTA con alto efectivo ≥44px en táctil.

| Ancho | Comportamiento |
|---|---|
| `≥ 768px` | Columna centrada título → propuesta → CTA; el título escala con `min(23.6vw, 40svh)` para que el CTA quepa en alturas bajas |
| `< 768px` | Igual; enlaces del nav ocultos; `min-h: 640px` |

Sin scroll horizontal a ningún ancho; el título nunca excede `96vw`.

---

# Parte IV — Resto de la home

## IV.1 Continuidad con el hero

- La home es un único registro: bajo el hero continúa el lenguaje de la Parte III (fondo `#050505`, Anton, acento, grises cálidos, superficies suaves). El degradado inferior del hero funde con el fondo sin corte ni borde.
- Lo que **no** cruza: el degradado del título (solo en el hero), las manchas difusas y la secuencia de entrada GSAP.
- Body sin puntos ni scanlines (`body:has(.home)`).

## IV.2 Secciones inferiores

`pages/Home.tsx` monta, bajo el hero: `BentoGrid` (`LabSelector`, `MethodPanel`) y `HomeFooter`. El copy vive en `t.home` (`i18n/{es,en}/home.ts`); ids de ancla y conteos en `src/data/homeContent.ts`; los temas, en `data/curriculum.ts`.

```
01 / TEMARIO           filas (7fr) | ficha del tema (5fr)
02 / MÉTODO            tres pasos en columnas (Leer · Ejecutar · Experimentar)
FOOTER de estado
```

La home solo presenta lo que existe: nada de módulos futuros fuera de `TEMARIO.md` (la antigua «Hoja de ruta» de estructuras matemáticas se retiró por prometer temas inexistentes).

Reglas:
- Secciones apiladas sin contenedor, separadas por `clamp(96px, 14vh, 160px)`; contenedor `1640px` con los márgenes del hero `clamp(20px, 4.4vw, 64px)`.
- Cabecera `HomeSectionHeader`: etiqueta mono 11px en acento (`01 / Temario`…), titular Anton uppercase `clamp(34px, 4.4vw, 64px)`; a la derecha, en la columna de 336px del aside del hero, entradilla (`lede`) en `--hero-text-tertiary` y metadato mono en `--hero-text-faint`.
- Superficies: `heroCard` (`--hero-block-bg`, radio 16px, **sin borde, sombra ni blur**), como el bloque «Por qué importa». Hover `--hero-block-bg-hover`, seleccionado `--hero-block-bg-active`. Separadores internos 1px `--hero-line`.
- Clases compartidas en `styles/ui.ts`: `heroCard`, `heroLabel`, `heroHeadline`, `heroBody`, `heroFocus`.
- Estado (`StatusPill`): píldora; `ACTIVO` invertido (`--hero-text` sobre `#050505`, punto sólido), `EN DISEÑO` atenuado (`--hero-cta-bg`, punto en contorno). Nunca en acento: el acento orienta, no indica estado.
- Selector de temas: las filas son **solo selección** (no navegan). Filas con `aria-pressed`; seleccionada con superficie más clara, índice en acento invertido y flecha en acento; ↑/↓ selecciona y mueve el foco.
- Ficha del tema: `heroCard` con `aria-live="polite"`; nombre en Anton, lista `OBJETIVOS`, nota si es de teoría o está en diseño, y las acciones `Ver tema →` (invertida) y, si hay lab, `Abrir laboratorio` (§XI). A ≤980px baja bajo las filas.
- Método: tres columnas (una a ≤980px) con barra de 2px `--hero-line` y tramo de 40px en acento, `Paso NN` mono y titular Anton. Describe el ciclo de una lección (leer la teoría, ejecutar la operación paso a paso, experimentar en el lab libre), válido para todos los temas; nada específico de un solo lab.
- Footer, banda «Sobre el proyecto» (`03 / Sobre el proyecto`): retícula `1fr · 336px` (una columna a ≤980px); a la izquierda titular Anton, párrafo de intención (proyecto educativo libre, sin cuentas ni rastreo) y firma mono `HECHO POR …`; a la derecha `CONTACTO`, lista mono de filas de 44px con reglas `--hero-line` (nombre tenue · valor · icono externo en acento; el email es solo texto, sin enlace). Datos en `CONTACT` (`data/homeContent.ts`), copy en `t.home.footer`.
- Footer, fila de estado: borde superior `--hero-line`, logo Anton, resumen mono 11px derivado de `CURRICULUM` (`NN TEMAS · NN LECCIONES · NN LABORATORIOS`).
- Foco visible (`heroFocus`) en todo control; `section[id]` con `scroll-margin-top` para el anclaje desde el nav.
- Enlaces del nav a secciones: desplazamiento guiado (`lib/smoothScroll.ts`), con arranque y frenada suaves, 650–1300ms según la distancia. Rueda, toque, puntero o tecla lo interrumpen; con `prefers-reduced-motion` el salto es instantáneo.

---

# Parte V — Antipatrones y verificación

## V.1 Antipatrones (prohibido)

**En todo el proyecto**
- Color para estados válido/inválido o alertas.
- Ruido aleatorio como textura; tramado sobre texto de lectura.
- Deshabilitar un control sin explicar cómo habilitarlo.
- Animaciones que bloquean la interacción o ignoran `prefers-reduced-motion`.
- Valores de color sueltos repetidos en componentes en lugar de tokens.
- Duplicar la misma información en tres sitios sin jerarquía.

**En el sistema base (canvas)**
- Colores de acento, gradientes llamativos, sombras difusas, glassmorphism.
- Radios grandes o bordes "suaves"; Anton o cualquier tercera fuente.

**En el laboratorio (Parte VI)**
- Acento para estados seleccionado/activo/ok; bordes o sombras duras en tarjetas; `backdrop-filter`.
- Degradado del título, manchas difusas (salvo el fondo «lava» de §VI.1) o animaciones de entrada.
- Display en datos numéricos; texto blanco puro en párrafos.
- Animaciones de entrada o transiciones largas.
- Cambiar la forma de un elemento para indicar estado.

**En el hero**
- Paneles de cristal, `backdrop-filter`, capas esmeriladas sobre el fondo.
- Bordes o sombras en CTA y bloques.
- Nodos con borde, brillo, sombra, tramado o etiqueta; nodos que compiten con el título.
- Usar el acento en más elementos que etiquetas, flechas, progreso y fallback del título.
- Una segunda acción primaria junto al CTA.

## V.2 Checklist

**Común**
- [ ] ¿El texto domina sobre fondos, texturas y animación? ¿Contraste AA?
- [ ] ¿Ningún estado depende del color?
- [ ] ¿Valores salen de tokens?
- [ ] ¿Funciona con teclado, foco visible y `prefers-reduced-motion`?
- [ ] ¿Copy breve, técnico, en español y centralizado si es editorial?
- [ ] ¿Una sola acción primaria por contexto?

**Sistema base**
- [ ] ¿Solo la rampa monocroma?
- [ ] ¿Datos en mono, prosa en display?
- [ ] ¿Bordes 1px, sombras duras, radios ≤3px?
- [ ] ¿Estados activo/hover/foco/deshabilitado definidos y distinguibles?
- [ ] ¿Estado vacío explica qué falta y cómo resolverlo?
- [ ] ¿Layout colapsa por contenido y mantiene el canvas útil?
- [ ] ¿Semántica de vértices/aristas consistente con §8?
- [ ] ¿Footer o leyenda reflejan el estado global?

**Hero**
- [ ] ¿El color se limita al acento y al degradado del título?
- [ ] ¿Sin paneles de cristal, bordes ni sombras en CTA y bloques?
- [ ] ¿Nodos difusos, tenues y sin etiqueta; no tapan bloques ni indicador?
- [ ] ¿El hero tiene una sola acción (CTA bajo el título) y el espécimen va sin leyenda?
- [ ] ¿Fallback `StaticSpecimen` visible si el canvas falla?
- [ ] ¿Sin desbordes a 360, 768, 1024, 1440 y 1920px?

## V.3 Cómo reutilizar este documento

1. **Decide el registro** (§0): ¿es una portada o un instrumento? Por defecto, instrumento (Parte II).
2. **Empieza por los tokens**, no por los componentes.
3. **Define superficies y jerarquía** antes de maquetar.
4. **Elige la codificación de los datos** (forma, inversión, patrón, línea) y respétala en todas las vistas.
5. **Diseña primero el estado vacío y el deshabilitado.**
6. **Escribe el microcopy** junto al componente.
7. **Valida con el checklist** antes de añadir una excepción; toda excepción nueva se documenta como tabla de suspensión, igual que §III.10.

> La estructura de archivos, el framework y los nombres de clases son libres. Lo que no es libre es el **lenguaje visual**: un instrumento monocromo, 1-bit, duro y medible, con una portada atmosférica que respeta los mismos principios.

---

# Parte VI — Laboratorio en registro hero

El laboratorio adopta el lenguaje del hero para todo lo que rodea al lienzo. El canvas (`lib/canvasRenderer.ts`) y su semántica (§7–§8) **no cambian**.

## VI.1 Página y retícula

- Raíz `.lab` sobre `--hero-ink` (`#050505`); radial `--hero-bg` tras la cabecera que funde con el fondo mediante máscara. `body:has(.lab)` desactiva puntos y scanlines.
- Fondo ambiental «lava» (`LabLava`, `.lab-lava`): cuatro manchas radiales en `--lab-lava` (acento al 9 %) que derivan despacio (45–80 s) en la capa más profunda, por encima solo del radial `--hero-bg` y por debajo de cabecera, tarjetas y footer. Nunca entra en el canvas (su contenedor es `--hero-ink` opaco), no codifica estado y queda estático con `prefers-reduced-motion`. Es la única mancha difusa permitida en el laboratorio.
- Márgenes laterales `heroGutter` (`clamp(20px, 4.4vw, 64px)`), compartidos con la home. Contenedor `1640px`.
- Se conserva la retícula de §4 (`280px · 1fr · 390px`) y sus breakpoints; separación `20px` (12px a ≤620px).

## VI.2 Cabecera

- Barra de ≥64px, sticky con `--hero-header-bg` y borde inferior `--hero-line`, **sin `backdrop-filter`**; estática a ≤620px.
- Izquierda: enlace de vuelta con flecha en acento —en un laboratorio muestra el nombre de su tema y lleva a su página (`aria-label` «Volver al tema …»); en una página de tema muestra `DS/LAB` y lleva a la home (`HeaderBack`)—, separador 1px, `h1` Anton 28px `GRAFO/LAB` (barra en `--hero-text-muted`) y metadato mono 10px (oculto a <768px).
- Derecha: botón redondo `Ḡ` (mono; `aria-pressed`; activo invertido con glifo `G` y `aria-label` «Volver a G») y conmutadores de glifo `→` (Dirigido) / `deg` (Grados). Los demás labs usan los mismos conmutadores: `[i]` índices, `0x` direcciones, `∅` nulos, `k` claves, `h` altura, iconos para animar, sondeos y clústeres (`components/ui/toggleGlyphs.tsx`). Separación 6px.
- Junto al menú, botón redondo `?` (mono) que abre la guía de uso (Parte XV); solo en laboratorios y lecciones con laboratorio.

## VI.3 Tarjetas

- `heroCard` (radio 16px, `--hero-block-bg`, sin borde ni sombra). Cabecera `LabCardHead`: `heroLabel` en acento (`01 / Familias`, `02 / Análisis`, `03 / Matrices`), titular Anton uppercase `clamp(20px, 1.6vw, 26px)` y metadato `heroMeta` a la derecha; separador `--hero-line`.
- La definición formal del preset activo no tiene tarjeta propia: es una sección al pie de `01 / Familias`, tras un separador `--hero-line`, con `heroLabel` `Definición formal` y glifo `§` (sin titular Anton). Así la columna izquierda cabe sin scroll.
- Superficies hundidas (`heroInset`, radio 12px, `--hero-inset`) para fórmula, lema, tabla y vacíos.
- Estadísticas en mini-superficies `--hero-block-bg-hover`, valor mono 28px `tabular-nums`.

## VI.4 Controles

| Control | Regla |
|---|---|
| Píldora (`heroPill`) | 36px (44px a ≤620px), radio 999px, `--hero-cta-bg`; fantasma para `Limpiar` |
| Segmentado (`heroSegment`) | Modos del lienzo y pestañas de matriz; contenedor `--hero-inset`; activo **invertido** (`--hero-text` / `--hero-ink`) |
| Fila de preset | Una sola línea (índice · nombre · flecha); el badge vive en la definición formal. Como las filas del selector de la home: seleccionada con superficie `--hero-block-bg-active`, índice en acento invertido y flecha en acento; `aria-pressed` |
| Toggle | Botón redondo 36px (44px a ≤620px) con glifo de notación o icono, sin texto; off = `--hero-cta-bg` + glifo `--hero-text-secondary`; on = **invertido**. Checkbox real con `aria-label`; `title` = «nombre · descripción» |
| Slider | Riel 2px `--hero-line` con tramo en acento hasta el valor (`--fill`), thumb circular `--hero-text`, valor en píldora mono |
| Badge | Radio 12px; `ok` = superficie `-active` + texto pleno + `check`; `no` = `--hero-inset` + texto atenuado + `x` |
| `StatusPill` | Compartida con la home (`components/ui/StatusPill.tsx`); `Vista Ḡ` invertida |

- El acento orienta (etiquetas, índices, flechas, prefijo `>` de fórmula, check del lema, esquina de la matriz, tramo del slider). **Nunca** marca seleccionado, activo, ok o error: eso es inversión, superficie y forma. En listas de filas, el acento señala dónde estás (índice o marcador de la fila actual), pero el estado lo sigue llevando la superficie; las demás filas los muestran en `--hero-text-faint`, para que el acento siga orientando y no decore. Iconos de chips y metadatos nunca van en acento. Los grises del canvas oscuro (`--canvas-*`) comparten la misma deriva cálida que `--hero-text-*` (canal azul ligeramente más bajo), así el lienzo y el marco tienen la misma temperatura sin salir de la rampa de luminancia.
- Deshabilitados: opacidad `0.35` y `title` con causa y solución.

## VI.5 Lienzo, chips y leyenda

- Contenedor `heroCard` con el canvas en un hueco `--hero-ink` de radio 12px.
- Chips sobre el canvas: píldoras `--hero-chip-bg`, mono 11px, icono en `--hero-text-muted` (el acento no entra en los chips); `ORIGEN` y `MOSTRANDO Ḡ` invertidos. Sin blur.
- Leyenda mono 11px `--hero-text-faint`; las muestras reproducen la codificación monocroma del canvas (disco claro, disco tramado, anillo discontinuo V₂, línea discontinua Ḡ).

## VI.6 Matrices

- Modal `03 / Representaciones` (botón `Representaciones` de la barra) con tres pestañas: `A · Adyacencia`, `M · Incidencia` y `L · Lista`.
- **Lista de adyacencia** (solo lectura): una fila por vértice con su etiqueta sobre `--hero-matrix-head`, y sus vecinos (sucesores en un digrafo) como píldoras invertidas unidas por `→` y terminadas en `NULL`. El orden es el de los vértices y, a igualdad, el de las aristas: el mismo en que BFS y DFS examinan los vecinos (VI.11). Las paralelas se repiten; un bucle aparece una vez. Metadato `n · entradas`; el pie explica que se edita desde A, M o el lienzo.
- Tabla dentro de `heroInset` con scroll en ambos ejes; cabeceras sticky sobre `--hero-matrix-head`; celdas 30px mono 11px con líneas `--hero-line`.
- Valor: inversión `--hero-text`; múltiple: inversión + contorno interior `--hero-ink`; negativa: `--hero-ink` + contorno `--hero-text-muted`; bucle: inversión tramada (`--dots-black-40`, el tramado codifica dato).

## VI.7 Footer

- Patrón del footer de la home: borde superior `--hero-line`, logo Anton `GRAFO/LAB`, datos mono 11px (`nV / mE`, modo, dirección, `Vista Ḡ`).

## VI.8 Reglas de la Parte II que el laboratorio deja en suspenso (fuera del canvas)

| Regla del sistema base | En el laboratorio |
|---|---|
| Solo rampa monocroma (§2.1) | Acento invertido (`#f3eee4` / `#050505`) para orientación y grises cálidos `--hero-text-*` |
| Radios ≤3px (§2.3) | Tarjetas 16px, huecos 12px, controles en píldora |
| Bordes 1px + sombra dura (§2.3, §5) | Superficies sin borde ni sombra; separadores `--hero-line` |
| Texturas de panel (§2.2) | Sin puntos ni scanlines en body ni tarjetas |
| Dos familias tipográficas (§3.1) | Anton para marca y titulares de tarjeta |
| Botón mono uppercase con hover invertido (§6.2) | Píldora Space Grotesk 13px; inversión solo para activo |
| Press `translate(1px,1px)` (§11) | Cambio de superficie en 150ms, sin desplazamiento |

## VI.9 Menú del temario

Navegación directa entre temas y laboratorios sin pasar por la home (`components/NavMenu.tsx`). Antes «Menú de laboratorios»; desde la Fase 1 del ROADMAP lista el currículo completo.

- **Botón**: círculo 40px `--hero-cta-bg` (hover `-hover`), último elemento de cada barra (nav del hero, cabeceras de GRAFO/LAB, ÁRBOL/LAB y LISTA/LAB). A ≤620px los controles del lab bajan a una fila propia y el botón queda junto a la marca. Icono de tres líneas que morfa a `✕` (extremos rotan ±45°, la central colapsa) en 240ms.
- **Drawer**: panel derecho `min(380px, 100vw)` sobre `--hero-ink` con radial `--hero-bg`, borde izquierdo `--hero-line`; velo `--hero-ink` al 60 %, sin blur. `role="dialog"` modal, `heroLabel` `Navegación` y titular Anton `Temario`.
- **Filas**: una por tema, en el orden de `CURRICULUM` (índice en acento · nombre · `n lecciones` en mono). La fila lleva a la página del tema. Los temas con laboratorio muestran a la derecha una mini-píldora `LAB →` (enlace hermano, posicionado sobre la fila; nunca anidado) que abre el laboratorio, con `aria-label` «Abrir el laboratorio de …»; los temas `EN DISEÑO` muestran su `StatusPill` en ese hueco y **sí** son navegables (tienen página); un tema de teoría (activo sin laboratorio) deja el hueco vacío. El tema actual (su página o su lab) usa superficie `--hero-block-bg-active`; `aria-current="page"` va en el enlace exacto (fila si es la página, `LAB` invertido si es el laboratorio). El acento solo orienta.
- **Pie**: `Inicio` (flecha en acento) e icono de GitHub (`aria-label`).
- **Móvil (≤620px)**: el drawer pasa a modal a pantalla completa (sin borde ni velo visible) y todo cabe sin desplazar: sin kicker `Navegación`, titular a 20px, filas sin `n lecciones` que reparten el alto disponible (56–76px, nombre a 17px), píldora `LAB →` y botón `✕` de 44px, y un único pie en una fila (`Inicio` · tema/idioma · GitHub) con todos sus objetivos táctiles a 44px y margen inferior `safe-area-inset-bottom`.
- **Movimiento**: entrada del panel 320ms `cubic-bezier(0.22,1,0.36,1)`, salida 220ms `ease-in`; velo 240ms; filas con stagger de 40ms (retardo base 80ms) solo al abrir. Al cambiar de ruta, el `<main>` del lab entra con `animate-lab-swap`. El drawer vive en `App.tsx`, por encima del router, para que su cierre se anime tras navegar.
- **Interacción**: cierra con `Escape`, clic en el velo, botón `✕` o al navegar; foco al primer enlace al abrir y de vuelta al botón al cerrar; Tab circula dentro del panel; el `body` no desplaza mientras está abierto.
- **`prefers-reduced-motion`**: sin transiciones ni retardos (regla global de `base.css`).

## VI.10 Barra de operaciones: «operación primero»

Patrón común de ÁRBOL/LAB, LISTA/LAB y HASH/LAB (`components/ops/`). GRAFO/LAB conserva sus modos de edición sobre el lienzo (`Toolbar`).

```
[ Insertar | Buscar | Eliminar | … ]                  ↶   ⌫
[ sub-selector ] ( campo(s) de la operación )   [ ▶ Insertar 42 ]
h(42) = 42 mod 47 = 42 · sondear desde ahí hasta una casilla libre
```

- **Fila 1**: selector de operación (`OpSegment`, `heroSegment`, `role="radiogroup"`, tabulación itinerante, `←/→/Inicio/Fin`) a la izquierda; acciones de **sesión** (`SessionActions`: `Deshacer`, `Limpiar`; fantasma redondo de 36px, solo icono, nombre en `aria-label`) a la derecha. La operación elegida es estado local de la barra y empieza en `Insertar`; si deja de existir al cambiar de variante, cae a `Insertar`.
- **Fila 2**: sub-selector compacto cuando la operación tiene variantes (`OpSegment size="sm"`), solo los campos que esa operación usa y un único botón de ejecución (`RunButton`, invertido, `type="submit"`: Enter ejecuta la operación seleccionada) con verbo, icono propio y argumento escrito en mono.
- **Fila 3** (`OpPreview`): aviso de la última operación si lo hay; si no, **vista previa** de lo que hará la operación con lo escrito (fórmula, recorrido, coste) o el error de validación; con el campo vacío, la pista de la operación.
- Iconos por operación: insertar `node`, buscar `search`, eliminar `trash`, redimensionar `refresh`, invertir `complement`, extraer `step-forward`.
- Operación no aplicable (vacía, llena, sin capacidad): opción deshabilitada con `title` de causa y arreglo; el botón de ejecución hereda el mismo `title`.
- **Representaciones** es una vista, no una operación: vive en el pie del lienzo, a la derecha de la leyenda (`RepresentationsButton`, fantasma de 30px solo con icono de lista, `aria-label`/`title` «Representaciones», `aria-haspopup="dialog"`).

## VI.11 Recorridos BFS y DFS

Tarjeta bajo el lienzo de GRAFO/LAB (`components/SearchPanel.tsx`; lógica en `lib/graphSearch.ts`). Sigue el patrón de VI.10:

```
[ BFS | DFS ]                                   Quitar traza
ORIGEN ( v1 ▾ )   [ ▶ Recorrer desde v1 ]
BFS desde v1: cola FIFO; descubre por distancia creciente d(v) · O(|V| + |E|)
|◀ ◀ ▶ ▶ ▶|  3 / 14   v1 → v2: v2 es nuevo; descubrirlo con d(v2) = 1 y encolarlo
COLA   frente [v2] v3 final
ORDEN  1 v1  2 v2  3 v3
```

- **Fila 1**: `OpSegment` `BFS`/`DFS` (lo preselecciona una lección con `op`); `Quitar traza` (fantasma) si hay una.
- **Fila 2**: selector nativo `Origen` (`heroField`) con los vértices y `RunButton` `Recorrer desde v1`. Deshabilitado con `title` sin vértices o en la vista Ḡ (sus aristas son discontinuas y el árbol se dibuja sólido).
- **Fila 3**: vista previa con la disciplina y el coste. Debajo, `StepControls` compartido (atajos `←`, `→`, `Espacio`); con `prefers-reduced-motion` la traza no se reproduce sola.
- **Estructura auxiliar**: `COLA` (frente → final) en BFS o `PILA` (base → tope) en DFS, con lo próximo que sale invertido; `ORDEN` de descubrimiento con el vértice actual invertido.
- **Convenciones**: vecinos en el orden de la lista de adyacencia; en un digrafo solo aristas salientes; bucles omitidos; el recorrido se limita a lo alcanzable desde el origen (el último paso dice cuántos quedan sin alcanzar). DFS usa la pila de la recursión, con reloj único para `d(v)` y `f(v)`, y no reexamina la arista por la que llegó (sí sus paralelas).
- **Ciclo de vida**: la traza vive en `GraphState.search`. Cambiar la estructura (vértices, aristas, dirección, preset, complemento) la descarta; mover vértices o redimensionar el lienzo la conserva. El chip del lienzo avisa de ello mientras hay traza; el pie muestra `BFS · paso k/n`.

**Codificación en el lienzo** (extiende §8; mientras hay traza sustituye al pulso, a la atenuación por profundidad, a los anillos de grado impar y V₂ y a los badges de grado, para que cada anillo tenga un solo significado):

| Concepto | Codificación |
|---|---|
| Sin descubrir | Esfera y etiqueta al 32 % |
| En la frontera (cola o pila) | Anillo discontinuo `[3,3]` a `radius + 5` |
| Expandido (BFS) / terminado (DFS) | Anillo sólido a `radius + 5` |
| Vértice actual | Radio +2, halo y contorno activo (como hover) |
| Arista del árbol | Plena, 2.4px |
| Arista examinada | Plena, 2.4px, con punto en su centro |
| Resto de aristas | Opacidad 0.28 |
| Badge | BFS `d=2` (distancia al origen); DFS `3/8` (descubrimiento/fin, `3/·` mientras no termina); solo en vértices descubiertos, con borde pleno en el actual |

La leyenda del pie del lienzo cambia a la del recorrido mientras hay traza.

## VI.12 Una columna: vistas y barra inferior (≤980px)

El laptop es el objetivo; en móvil basta con operar con comodidad. Vale para los seis laboratorios y sus lecciones (`components/LabDock.tsx`, clases `lab*` y `opBar` de `styles/ui.ts`).

- **Barra fija al pie** (`LabDock`): `Estructura` (`Teoría` en lecciones) · `Laboratorio` · `Análisis`; se ve una vista a la vez. Botones de 44px, activo invertido, `aria-pressed`, respeta `safe-area-inset-bottom`. El laboratorio libre abre en `Laboratorio`; una lección, en `Teoría`. Cambiar de vista vuelve arriba.
- **Vista oculta**: contexto y análisis con `display: none`; el lienzo con `visibility: hidden` y alto 0, porque el canvas debe conservar su tamaño (a 0 px, `RESIZE_GRAPH` aplastaría el grafo).
- **Lienzo**: alto `max(240px, 42svh)`; la tarjeta crece con su contenido.
- **Traza**: la tarjeta de pasos queda pegada sobre la barra, con fondo opaco, si la pantalla mide ≥600px de alto. En GRAFO/LAB no: va dentro de la tarjeta BFS/DFS.
- **≤620px**: vuelta de la cabecera solo con flecha; selector de operación sin iconos y a todo el ancho, con deshacer y vaciar junto a la vista previa; en la barra de grafos, solo el modo activo muestra su texto; campos a 16px (evita el zoom de iOS).
- **Táctil**: árbol, lista y hash dejan desplazar la página en vertical desde el lienzo (`touch-action: pan-y`); el grafo no, porque mover vértices lo necesita. Tocar un nodo carga su valor sin enfocar el campo (`lib/focusField.ts`), para no abrir el teclado.

## VI.13 Rendimiento

- **Dibujo bajo demanda** (`lib/frameLoop.ts`, hook `components/useFrameLoop.ts`): los lienzos piden un cuadro por render y siguen solo mientras el renderer devuelva que hay movimiento (tween, pulso, muelle o gelatina). HASH/LAB, sin pulso, no dibuja en reposo. Tope de 60 fps, DPR máximo 2 y pausa fuera de la vista. Un lienzo nuevo usa este hook, nunca un `requestAnimationFrame` propio.
- **Cachés**: esferas como sprites por radio y paleta (`drawShadedSphere`); layouts por vista (`lib/memoLayout.ts`); en el grafo, la geometría depende de `nodes` y `edges`, y las profundidades y el recorrido solo de la topología (`vertexKey`).
- **Lava**: las trayectorias son las de `base.css`, pero el tiempo avanza a 6 pasos por segundo (`LabLava`): el degradado es tan suave que no se aprecia, y animarla a la frecuencia del monitor era lo más caro del laboratorio. Quieta en táctil.
- **Espécimen del hero**: 60 fps en transición o con el puntero en marcha, 30 fps en reposo. `ScrollBlur`: tres capas (2, 6 y 16px); en táctil, solo el fundido.
- **Carga**: cada página es un fragmento (`pages/lazy.ts`), precargado en reposo; solo se descarga el diccionario del idioma activo (`i18n/load.ts`).

---

# Parte XI — Página de tema

Cada tema del currículo (`data/curriculum.ts`, TEMARIO.md) tiene una página en `#/<tema>` (`pages/TopicPage.tsx`, genérica). Es el nodo de navegación entre la home y el laboratorio: home → tema → lab → tema. Registro hero, igual que la cromática del laboratorio (Parte VI).

## XI.1 Página

- Raíz `.lab` sobre `--hero-ink` con el radial `--hero-bg` enmascarado; sin `LabLava` (no hay lienzo que acompañar). Contenedor `1640px`, márgenes `heroGutter`, `<main>` con `animate-lab-swap` re-montado por tema.
- Cabecera `LabHeader` (VI.2) con enlace de vuelta a la home (`DS/LAB`), marca `TEMA/02` y metadato con el nombre del tema. Botón del menú del temario a la derecha.

## XI.2 Cabecera del tema

- Retícula `1fr · 336px` (una columna a ≤980px), como las cabeceras de sección de la home (IV.2).
- Izquierda: `heroLabel` `TEMA 02 · 7 LECCIONES` + `StatusPill`; titular Anton `clamp(44px, 6.4vw, 96px)` con el nombre; resumen `heroBody` 16px, ≤56ch.
- Derecha: CTA primario `Abrir laboratorio →` (píldora invertida) si el tema tiene laboratorio; si no, nota mono `--hero-text-muted` con la causa: tema en diseño, o tema de teoría (activo sin laboratorio propio, como Fundamentos).

## XI.3 Cuerpo

Retícula `7fr · 5fr` (una columna a ≤980px), separación 16px (12px a ≤620px). Tarjetas `heroCard` con `heroCardHead` (etiqueta `NN / …` en acento + titular Anton + metadato).

| Tarjeta | Contenido |
|---|---|
| `01 / Índice` · Lecciones | Lista ordenada de lecciones: índice mono `2.1` · título 15px · resumen 13px `--hero-text-tertiary`; chip mono `LAB` con borde `--hero-line` si la lección precarga el laboratorio (`title` lo explica). Una lección con vista (XI.6) es una fila-enlace (hover `--hero-block-bg-active`, flecha en acento, índice en `--hero-text-muted`); una sin vista lleva el chip `PRÓXIMA` y no enlaza. Pie en `heroInset` que explica las lecciones (y las próximas, si quedan). |
| `02 / Aprendizaje` · Objetivos | Lista numerada `01 02 …` (patrón de la ficha de la home). |
| `03 / Ruta` · Prerrequisitos | Una fila-enlace por prerrequisito (índice en acento · nombre · `StatusPill` · flecha) a su página; sin prerrequisitos, frase que lo dice. |
| `04 / Laboratorio` | Con lab: marca `GRAFO/LAB`, dominio en el metadato, detalle, `Incluye` numerado y CTA `Abrir laboratorio →`. Sin lab: titular `Laboratorio en diseño` (tema en diseño) o `Sin laboratorio propio` (tema de teoría) y nota de causa. |

- `#/<tema>/<lección>` de una lección **sin vista** abre esta página con la fila de la lección en superficie `--hero-block-bg-active`, índice en acento, `aria-current="true"` y desplazada al centro de la vista.

## XI.4 Paginador de temas

- Al pie, tras un separador `--hero-line`: dos bloques `--hero-block-bg` (hover `-hover`) con `Tema anterior · 01` / `Tema siguiente · 03` en mono y el nombre del tema; flecha en acento. Orden de `CURRICULUM`. El bloque **siguiente** es una llamada pasiva: superficie un escalón sobre el anterior (`--hero-block-bg-hover`, hover `-active`), filo `--hero-line` con un brillo de 1px que lo recorre despacio (`--hero-flow-edge`, 9 s lineal, opacidad .35 → .6 en hover), halo tenue del lado de la flecha (`--hero-flow-sheen`) y, como único acento sólido, la flecha en un círculo invertido de 28px (`--hero-ink` sobre `--hero-accent`) a la derecha del texto; clase `.pager-flow`. Texto con los tokens de siempre. Con `prefers-reduced-motion` el brillo queda quieto. En el paginador de lecciones, si el bloque derecho es «Volver al tema», queda neutro. `nav` con `aria-label` «Temas contiguos». A ≤620px se apilan.
- **Ir al final**: mientras el paginador (de temas o de lecciones, también el de la columna de teoría de las lecciones con laboratorio) está fuera de la vista, una bola flotante de 56px abajo a la derecha (flecha de 22px), solo icono (invertida, flecha ↓, sombra dura; `aria-label`/`title` «Ir al final: …»), lleva hasta el final de la página (o de la columna con scroll que lo contiene) y pasa el foco a su primer enlace. Feedback de pulsación: sutil: al pulsar se hunde levemente (`scale(.95)`); mantenida ~320ms crece apenas (`scale(1.04)`) y vibra una vez (360ms, ±1px y ±3°), sin halo; con movimiento reducido, solo un filo tenue de 2px; en táctil, vibraciones cortas (`navigator.vibrate`) al pulsar, al quedar mantenida y al cruzar el umbral. Arrastrarla hacia abajo la sigue 1:1; pasado el umbral (≥48px) la flecha cambia a ✕ y al soltar sale hacia abajo y se esconde hasta cambiar de página. En cualquier otra dirección (o sin llegar al umbral) cede con resistencia de goma (máx. ~40px) y vuelve con un muelle real (subamortiguado, ζ ≈ 0,34: oscila dos o tres veces y se asienta en ~1 s; Web Animations con fotogramas muestreados). Un arrastre o una pulsación mantenida no cuentan como clic. Desaparece en cuanto el paginador entra en la vista (`IntersectionObserver`, `JumpToPager`). Con `prefers-reduced-motion` el desplazamiento es instantáneo y sin animación de entrada.

## XI.5 Navegación y home

- La home presenta el currículo en el selector (§IV.2, `01 / Temario` · «Mapa de temas»): una fila por tema (índice · nombre · resumen · `StatusPill`). La ficha muestra `TEMA · 02 · N LECCIONES`, el resumen, `OBJETIVOS` y dos acciones: `Ver tema →` (invertida) y, si hay lab, `Abrir laboratorio` (normal). Las filas siguen siendo solo selección.
- En los laboratorios, el enlace de vuelta de la cabecera lleva al tema (VI.2). El menú del temario (VI.9) enlaza tema y lab.
- Las sesiones de los laboratorios viven en `App.tsx`: ir al tema y volver al lab conserva el estado.
- Microcopy: «tema», «lección», «laboratorio»; números de tema con dos cifras (`02`) y de lección `<tema>.<n>` (`2.4`).

## XI.6 Vista de lección

Una lección tiene **vista** cuando su teoría existe en el diccionario (`i18n/{es,en}/lessons.ts`) y su laboratorio sabe mostrarse como lección (`LESSON_VIEW_LABS` en `data/curriculum.ts`: los seis laboratorios) o no tiene laboratorio. Una lección de un tema sin laboratorio puede precargar el de otro (1.4 `Arreglos dinámicos` → la pila sobre arreglo de PILA/LAB): la flecha de la cabecera vuelve al tema de la lección y `Laboratorio libre` abre el del laboratorio precargado. Ruta `#/<tema>/<lección>`; `document.title` `2.2 Insertar · Lección · DSLAB`.

**Lección con laboratorio** (p. ej. `#/listas/insertar`): la página del laboratorio en modo lección.

- Cabecera `LabHeader`: vuelta al tema, marca `LECCIÓN/2.2`, metadato con el título de la lección; los toggles del laboratorio no cambian.
- Retícula a ≥1281 px `340px · 1fr · 360px` (la teoría necesita más ancho que el panel de variantes); por debajo, la del laboratorio (VI.1); a ≤980 px abre en la vista `Teoría` (VI.12). La página sigue ocupando `100dvh`: la columna de teoría tiene scroll propio.
- **Izquierda: tarjeta de lección** (sustituye a `01 / Variantes`, porque la lección fija variante y semilla): etiqueta `01 / Teoría`, `LECCIÓN 2.2 · LISTA/LAB` en mono, titular Anton, entradilla `heroBody` (siempre visible); secciones **plegables** (`<details>` nativo: el subtítulo mono es el control, con chevron que gira y reglas `--hero-line` entre secciones; la primera abierta, el resto plegadas; la vista zen y la lección solo de teoría las muestran completas) con subtítulo mono en mayúsculas 11px `--hero-text-faint`, párrafos 14px y bloques de código `heroInset` mono 12px (las líneas largas parten con sangría francesa, sin scroll horizontal); `código` en línea en mono. Debajo, `Prueba esto` (`02 / En el laboratorio`), lista numerada `01 02 …` con los pasos sugeridos. Al pie, navegación: `← Anterior · 2.1` / `Siguiente · 2.3 →` (píldoras normales; en los extremos, `Volver al tema`) y `Laboratorio libre` (fantasma). `nav` con `aria-label` «Lecciones contiguas».
- **Centro y derecha**: los del laboratorio. La barra de operaciones llega con la operación y el argumento de la lección **preseleccionados, sin ejecutar** (el estudiante pulsa el botón de ejecución).
- **Por laboratorio**: ÁRBOL/LAB y HASH/LAB sustituyen `01 / Variantes` y precargan clave o palabra en el campo; la pestaña de representaciones que fija la lección (5.2 `Recorridos`) queda elegida, pero el modal no se abre solo. En GRAFO/LAB la tarjeta sustituye a `01 / Familias`; como su página hace scroll, a ≥1281 px la columna de teoría es *sticky* bajo la cabecera con scroll propio. La lección fija el preset, el tipo de recorrido de la tarjeta BFS/DFS (7.4, 7.5), la pestaña `A` (7.2) o el toggle `Grados` (7.3); la cabecera muestra `LECCIÓN/7.4` y conserva complemento, `Dirigido` y `Grados`.
- **Teoría verificable**: los números que cita una lección (sondeos, rotaciones, órdenes de recorrido, `d/f`) son los que produce el laboratorio precargado; `src/test/lessons.test.ts` los comprueba.
- **Sesión**: cada visita a una lección crea una sesión nueva con el estado de la lección (`LOAD_LESSON`: variante, semilla —`Ejemplo` por defecto—, parámetros por defecto, sin historial ni traza). La sesión del laboratorio libre (en `App.tsx`) **no se toca**: volver al laboratorio libre la conserva tal como estaba. Salir de la lección descarta su sesión.

**Lección solo de teoría** (sin laboratorio, p. ej. `2.7`): página en el registro de la página de tema (XI.1).

- Cabecera de lección: `heroLabel` `LECCIÓN 2.7 · TEMA 02`, titular Anton `clamp(40px, 5.2vw, 80px)`, entradilla `heroBody` 16px ≤60ch y nota mono «Lección de teoría: no precarga el laboratorio».
- Cabecera, tarjeta y paginador comparten una columna centrada de ≤960px.
- Una tarjeta `01 / Teoría` con las secciones; las tablas usan cabecera mono en mayúsculas 11px y celdas mono 12px con separadores `--hero-line`, con scroll horizontal propio en pantallas estrechas.
- Al pie, paginador de lecciones con el patrón de XI.4 (`Lección anterior · 2.6` / `Lección siguiente · 2.8` o, en los extremos, el tema).

**Vista zen** (todas las lecciones): la cabecera de la tarjeta `01 / Teoría` lleva un botón redondo de 32px solo con icono de esquinas (`aria-label` «Expandir») que abre la lección en un `<dialog>` modal centrado, ≤820px de ancho y cuerpo ≤68ch con scroll propio: entradilla 16px, secciones, `Prueba esto` y navegación de lecciones. El resto de la página queda difuminado (`backdrop-filter: blur(10px)`) bajo `--zen-backdrop` (negro al 55 % en oscuro, 38 % en papel hueso). La tarjeta se destaca con `--zen-shadow`: en oscuro, un halo gris sutil (filo blanco al 7 % y resplandor gris difuso); en papel hueso, una sombra cálida en capas. Se sale con clic fuera de la tarjeta, Esc o el botón redondo `✕` de su cabecera (`aria-label` «Cerrar»); mientras está abierta, el documento no hace scroll. Movimiento: el fondo pasa de transparente y nítido a `--zen-backdrop` con desenfoque (320ms), la tarjeta asciende 24px desde escala 0,96 (420ms, curva de salida suave) y su contenido entra escalonado cada 60ms; al cerrar, fondo y tarjeta se invierten en 200ms. Con `prefers-reduced-motion` no hay animación (clases `lesson-zen*` en `base.css`).

## XI.7 Conexión y fuentes de una lección

Toda lección se apoya en lo anterior y declara con qué se contrastó.

- **Lo que ya viste** (tras la entradilla, antes de las secciones; siempre visible): bloque `heroInset` con subtítulo mono, una o dos frases (`recall` en el diccionario) que dicen qué idea anterior se reutiliza y qué cambia, y un enlace por lección previa (`1.4 Arreglos dinámicos`). Obligatorio salvo en 1.1. Solo enlaza lecciones **anteriores** en el orden de estudio.
- **Fuentes** (tras las secciones; siempre visible): lista de 2 a 4 obras o páginas con título enlazado (pestaña nueva), y autoría y localizador en mono 11px `--hero-text-muted`. Valen libros, cursos universitarios, NIST DADS, artículos originales y documentación oficial; Wikipedia solo como apoyo, nunca como única fuente; no blogs. Solo se cita lo que se ha leído, con la URL de la sección concreta.
- Los enlaces se distinguen por subrayado, no por color. Aparecen en la columna de teoría, en la vista zen y en la lección solo de teoría (`components/lesson/LessonRefs.tsx`).
- Los datos sin idioma (`builds`, `sources`) viven en `data/lessonRefs/<tema>.ts`; `src/test/lessonRefs.test.ts` comprueba que no falte ninguno.

---

# Parte VII — ÁRBOL/LAB (laboratorio de árboles)

ÁRBOL/LAB replica la arquitectura de GRAFO/LAB (Parte VI) pero se guía por **operaciones con traza**: cada operación produce una secuencia de pasos navegable. Ruta `#/arboles`. El canvas (`lib/treeRenderer.ts`) mantiene la codificación monocroma de §7–§8; no introduce color semántico.

## VII.1 Módulos

| Módulo | Contenido |
|---|---|
| Cabecera `LabHeader` | Marca `ÁRBOL/LAB`; toggles `Claves`, `Altura`, `Nulos` (solo binarios) y `Animar` |
| `01 / Variantes` | Cinco filas (BST, AVL, rojo-negro, B-tree, trie), definición formal y semillas: `Ordenada`, `Aleatoria`, `Ejemplo`. Controles propios: `n` y orden `t ∈ {2, 3, 4}`. El heap binario vive en HEAP/LAB (Parte XII) |
| Barra de operaciones | Patrón «operación primero» (VI.10). Operaciones `Insertar`, `Buscar`, `Eliminar`. Campo de clave (`−999…999`) o palabra (`a–z`, 1–12 letras). Vista previa: recorrido de la variante y coste (`O(h)`, `O(log n)`, `O(t · log_t n)`, `O(\|w\|)`). `Representaciones` en el pie del lienzo |
| Lienzo | Layout automático ordenado con el lenguaje del lienzo de grafos (fondo con viñeta y retícula de puntos). Interpolación entre pasos (240 ms); sin ella con `prefers-reduced-motion` o el toggle `Animar` apagado. Interacción: ver VII.5 |
| Controles de paso | `|◀ ◀ ▶/❚❚ ▶ ▶|`, contador `paso k/n` y chip con el mensaje del paso actual. Atajos `←`, `→` y `Espacio` con foco dentro del laboratorio |
| `02 / Análisis` | `|V|`, `h`, `hojas`; cota `⌊log₂ n⌋ ≤ h ≤ n − 1` en binarios; badges de invariante; costo de la última operación (comparaciones, y rotaciones, intercambios o divisiones según la variante) |
| `03 / Representaciones` | Pestañas `Recorridos` (inorden, preorden, postorden, por niveles; palabras en el trie), `Arreglo` (posición i con hijos 2i+1 y 2i+2; `·` = hueco) y `Paréntesis` |
| Pie | `ÁRBOL/LAB`, `n claves` (`palabras` en el trie), `h`, variante, `paso k/n` |

## VII.2 Codificación del árbol (extiende §8)

| Elemento | Codificación |
|---|---|
| Nodo | Esfera sombreada (degradado radial, luz arriba a la izquierda) con la clave dentro en tinta oscura; mismo dibujo que los vértices de GRAFO/LAB |
| Foco del paso | Disco invertido + halo de 1 px + halo suave |
| Ruta recorrida | Aristas blancas de 2.4 px; resto de aristas al 24 %; nodos fuera de la ruta al 40 % |
| Pulso de recorrido | Punto de 2 px que recorre la ruta del paso o, sin traza, el BFS desde el nodo bajo el cursor (o la raíz); la arista activa se resalta. Desactivado con `prefers-reduced-motion` |
| Pivote de rotación | Anillo discontinuo `[2, 4]` |
| Hijo nulo (toggle `Nulos`) | Cuadrado hueco en la posición del hueco; en rojo-negro representa NIL negro |
| Rojo | Esfera con tramado Bayer oscuro + glifo `R`; clave clara con contorno oscuro |
| Negro (rojo-negro) | Esfera oscura con borde 1 px; clave clara |
| Nodo de B-tree | Rectángulo redondeado (≤3 px) con degradado vertical y celdas por clave; forma fija por variante |
| Trie | Carácter sobre la arista; nodo terminal con doble anillo; raíz `ε` |
| Badges | `bf ±k` (AVL), `h` con el toggle `Altura` (el `[i]` del heap lo dibuja HEAP/LAB con el mismo renderer) |

Siempre hay texto que acompaña a cada codificación (§10): el chip del paso, el badge o el mensaje del campo.

## VII.5 Interacción del lienzo

- **Hover**: halo y contorno en el nodo (radio +2 px); se resaltan su subárbol y la ruta desde la raíz, y el resto se atenúa (aristas 24 %, nodos 40 %). Tiene prioridad sobre la ruta del paso.
- **Arrastre elástico**: el nodo sigue al puntero con el feedback gelatinoso de GRAFO/LAB y, al soltarlo, vuelve con un muelle amortiguado a su posición del layout. El layout no cambia. Con `prefers-reduced-motion`, vuelve sin animación.
- **Clic** (sin desplazamiento > 4 px): carga la clave del nodo en el campo de operaciones (la celda pulsada en el B-tree, el prefijo en el trie) y le da el foco; no ejecuta nada.
- **Chrome** (como VI.5): chip de pista arriba a la izquierda; leyenda mono 11px por variante (nodo, foco del paso, rojo/negro, terminal, nulo/NIL) y barra de estado `Nodo: ninguno` o los datos del nodo bajo el cursor (clave, `h`, `bf`, índice, color, prefijo o claves del B-tree).

## VII.3 Microcopy

- `h`: altura en aristas (hoja = 0). `bf`: factor de equilibrio `h(izq) − h(der)`. `NIL`: hoja negra implícita. `t`: grado mínimo del B-tree (nodo no raíz con `t−1 … 2t−1` claves). `⌊log₂ n⌋`: cota inferior de altura.
- Acciones en infinitivo (`Insertar`, `Buscar`, `Eliminar`, `Deshacer`). Mensajes de estado sin signos de exclamación.
- Entrada inválida: el mensaje dice la regla (`Introduce un entero entre −999 y 999.`). Clave repetida: el paso `found` indica `La clave k ya existe; el árbol no cambia`.
- Deshabilitados con `title` que explica causa y solución (p. ej. `La clave ya existe: el árbol no cambia`).

## VII.4 Estado y ciclo de vida

- La sesión (`state/useTreeSession.ts`, reducer en `state/treeReducer.ts`) vive en `App.tsx`, como la de grafos: sobrevive a la navegación.
- Cada variante conserva su árbol al cambiar de pestaña. `Deshacer` restaura el modelo previo de la variante activa.
- Insertar una clave repetida o buscar no añade entrada al historial.

---

# Parte VIII — LISTA/LAB (laboratorio de listas enlazadas)

LISTA/LAB replica la arquitectura de ÁRBOL/LAB (Parte VII): cada operación produce una traza navegable en la que cada paso es **una reasignación de puntero**. Ruta `#/listas`, accesible desde el menú de laboratorios (VI.9) y el selector de la home. El canvas (`lib/listRenderer.ts`) mantiene la codificación monocroma de §7–§8.

## VIII.1 Módulos

| Módulo | Contenido |
|---|---|
| Cabecera `LabHeader` | Marca `LISTA/LAB`; toggles `Índices`, `Direcciones`, `Nulos` y `Animar` |
| `01 / Variantes` | Cuatro filas (lista simple `SLL`, doble `DLL`, circular simple `CSLL`, circular doble `CDLL`), definición formal y semillas `Ordenada`, `Aleatoria`, `Ejemplo` con slider `Nodos (n)` |
| Barra de operaciones | Patrón «operación primero» (VI.10). Operaciones `Insertar` (sub-selector `Al inicio` · `Al final` · `En posición`, por defecto `Al final`), `Buscar`, `Eliminar` (sub-selector `Por valor` · `Por posición`) e `Invertir` (sin campos). Solo se muestran los campos que usa la operación: `valor` (`−999…999`) y/o `posición` (`0…n`). Vista previa con destino y coste. Máximo 16 nodos. `Representaciones` en el pie del lienzo |
| Lienzo | Filas de izquierda a derecha; si no caben, la escala baja hasta 0.5 y luego salta de fila. Interpolación entre pasos (240 ms) salvo con `prefers-reduced-motion` o `Animar` apagado |
| Controles de paso | Los de ÁRBOL/LAB (`StepControls` compartido), con atajos `←`, `→` y `Espacio` |
| `02 / Análisis` | `n`, `enlaces`, `head`, `tail`; tabla de costes de la variante (con puntero tail); badges `Longitud`, `Fin`/`Cierre`, `Puntero tail`, `Enlaces dobles`/`Un sentido`; coste de la última operación (comparaciones, saltos, reenlaces) |
| `03 / Representaciones` | Pestañas `Recorridos` (adelante; atrás solo en dobles), `Memoria` (dirección simulada, valor, next, prev) y `Notación` (`head → 3 → 7 → NULL`) |
| Pie | `LISTA/LAB`, `n nodos`, `enlaces`, variante, `paso k/n` |

## VIII.2 Codificación de la lista (extiende §8)

| Elemento | Codificación |
|---|---|
| Nodo | Rectángulo radio ≤3 px con degradado vertical (como el nodo de B-tree) y celdas `[valor · next]` o `[prev · valor · next]` |
| Puntero | Sale de un punto en su celda y acaba en flecha. Entre vecinos, recto (`next` arriba, `prev` abajo en las dobles); el resto (cierre circular, inversión, salto de fila) es una curva: `next` por debajo de la fila, `prev` por encima |
| Puntero NULL | Barra diagonal en la celda; con `Nulos`, además un tramo corto hasta un cuadrado hueco |
| Puntero reasignado en el paso | Línea blanca de 2.4 px; el resto de flechas baja al 50 % |
| Foco del paso | Caja invertida + halo |
| Ruta recorrida | Flechas de la ruta resaltadas; nodos fuera de ella al 40 % |
| Nodo suelto | Recién creado o recién desenlazado: bajo la fila, entre sus vecinos, con contorno discontinuo exterior |
| Etiquetas | Píldora sobre el nodo con `head`, `tail` (contorno) y los auxiliares del algoritmo `curr`, `prev`, `next`, `nuevo` (invertida). Si el paso reasigna `head`/`tail`, contorno de 1.5 px |
| Bajo el nodo | `[i]` con `Índices` y dirección `0x…` con `Direcciones` (mono 10 px atenuado) |

## VIII.3 Interacción del lienzo

- **Hover**: halo en el nodo; se resaltan sus punteros entrantes y salientes y sus vecinos; el resto se atenúa.
- **Arrastre elástico** y **clic** como VII.5; el clic carga el valor y la posición del nodo en los campos, sin ejecutar.
- **Chrome**: chip de pista arriba a la izquierda; leyenda (`valor · next`, foco del paso, puntero reasignado, nodo suelto, NULL) bajo el lienzo; y chip de estado **dentro del lienzo**, abajo a la izquierda (`pos i · valor v · next → w · prev → u · 0x…`), que aparece con fundido (200 ms, desplazamiento de 6 px) solo durante el hover. Al vivir superpuesto, el hover nunca cambia el tamaño del lienzo.

## VIII.4 Microcopy

- Los pasos nombran el puntero que cambia en notación de código (`nuevo.next = head (12)`, `prev.next = curr.next`, `tail = nuevo`).
- Entrada inválida: el mensaje dice la regla (`Introduce un valor entero entre −999 y 999.`, `La posición debe estar entre 0 y 4 para insertar.`).
- Deshabilitados con `title` causa + solución (p. ej. `Con menos de dos nodos no hay nada que invertir: inserta más valores`).

## VIII.5 Estado y ciclo de vida

- La sesión (`state/useListSession.ts`, reducer `state/listReducer.ts`) vive en `App.tsx`: sobrevive a la navegación. Todas las variantes arrancan con la semilla de ejemplo.
- Cada variante conserva su lista. `Deshacer` restaura la lista previa de la variante activa. `Buscar`, un valor ausente o una entrada inválida no añaden historial.
- Sin scroll a ≥1281 px: la página ocupa `100dvh` como ÁRBOL/LAB y el lienzo absorbe el alto restante.


---

# Parte IX — Tema claro «papel hueso» e idioma ES/EN

## 1. Tema claro

El tema claro no es el oscuro con blanco puro: es **papel hueso**, un papel cálido con tinta sepia. Sigue siendo monocromo; solo cambia la temperatura y la polaridad.

- Activación: `data-theme="light"` en `<html>`. Los valores viven en el bloque `:root[data-theme='light']` de `tokens.css`; ningún componente decide colores por tema.
- Base: `--bg` #F3EEE4, `--bg-elevated` #FAF6EE, `--bg-panel` #F7F2E8, `--bg-inset` #ECE5D8, línea #D8CFBF.
- Tinta: `--text` #1C1914 (nunca `#000`), secundarios #4A4237 → #625A4D. Todos los pares texto/fondo cumplen AA, también sobre filas activas (`--hero-block-bg-active` sobre tarjeta); el cuerpo de la teoría (`--hero-text-secondary`) cumple AAA. Ratios y hallazgos por página en `ACCESIBILIDAD.md`; `src/test/contrast.test.ts` los fija.
- Acento: **invertido entre temas**: en claro es `#050505` (el `--bg` del oscuro) y en oscuro `#f3eee4` (el `--bg` del claro). Ya no es ámbar; el degradado del título pasa a `#2a251e → #141210 → #050505`. Sigue siendo solo orientación, nunca estado.
- Degradado del título: #8A6D00 → #4F7A1F → #2F5D1F.
- Sombras duras en tinta (`5px 5px 0 #1C1914`); texturas de puntos en tinta sobre papel.
- Transición de tema: `background-color` y `color` en 200 ms, desactivada con `prefers-reduced-motion`.

### Lienzo

- El lienzo también cambia de polaridad: papel con retícula de tinta, aristas de tinta con alfa, y la esfera «clara» pasa a ser un degradado de tinta. La variante oscura (nodo negro del rojo-negro) se dibuja en papel con borde de tinta.
- Las codificaciones no cambian: relleno par/impar frente a anillo de trama, partición V₂, complemento discontinuo, flechas del dígrafo, foco invertido.
- Trazos con significado (`--canvas-rule`: borde de cubeta vacía, marco de etiquetas de arista; `--canvas-edge-faint`: guías de alias y de clave entrante) ≥ 3:1 sobre `--canvas-surface` en ambos temas (WCAG 1.4.11).
- Los colores del lienzo salen de los tokens `--canvas-*`. `readCanvasPalette()` los lee y cada renderer recibe la paleta con `setPalette`. Si no hay DOM (tests), se usa `DARK_PALETTE`. Prohibido escribir literales de color en los renderers.

## 2. Preferencias

- Tema: el valor guardado (`localStorage` `dslab.theme`) y, si no hay, `prefers-color-scheme`.
- Idioma: el valor guardado (`dslab.lang`) y, si no hay, `en` cuando `navigator.language` empieza por `en`; en cualquier otro caso, `es`.
- Un script inline en `index.html` aplica tema e idioma antes del primer pintado, para que no haya destello.
- Controles (`PrefsControls`): píldora segmentada `ES | EN` con el activo invertido y `aria-pressed`, más un botón redondo sol/luna con `title` según la acción. Viven solo en el pie del menú de navegación (`NavMenu`); ninguna cabecera los repite.

## 3. Idioma

- Todo el texto visible vive en `src/i18n/{es,en}/*.ts`. El español es la fuente (`Messages = typeof es`). El inglés se tipa contra él, así que una clave que falte rompe el build.
- `lib/` no produce texto: emite `Msg = { id, args }` (`msg(...)`, `MsgError`) y la UI lo formatea con `formatMsg(t.lib, m)`. El historial de trazas guarda ids, de modo que cambiar de idioma traduce también los pasos ya ejecutados.
- Claves en las trazas: `«k»` en español y `"k"` en inglés.
- La notación matemática y los nombres de puntero de código (`head`, `tail`, `next`, `prev`, `curr`, `NULL`, `|V|`, `deg(v)`, `Kₙ`, `Ḡ`) no se traducen. Excepción: el puntero auxiliar `nuevo`, que en inglés es `new`.
- Microcopy en inglés con las mismas reglas que en español: tono técnico, sin exclamaciones, títulos de panel en sentence case, kickers en mayúsculas mono, verbos en imperativo (`Insert`, `Delete`, `Load`) y un `title` que explique la causa en los controles deshabilitados.
- Wordmarks: `GRAPH/LAB`, `TREE/LAB`, `LIST/LAB`. `DS/LAB` no cambia.

---

# Parte X — HASH/LAB (laboratorio de tablas hash)

HASH/LAB replica la arquitectura de LISTA/LAB (Parte VIII), pero una tabla hash **no tiene nodos sino casillas indexadas**: cada paso de la traza es **un cálculo de hash o la visita a una casilla**. Ruta `#/hash` (alias `#/hashes`), accesible desde el menú de laboratorios (VI.9) y el selector de la home. El canvas (`lib/hashRenderer.ts`) mantiene la codificación monocroma de §7–§8.

## X.1 Módulos

| Módulo | Contenido |
|---|---|
| Cabecera `LabHeader` | Marca `HASH/LAB`; toggles `Índices`, `Sondeos`, `Clústeres` (deshabilitado en encadenamiento, con `title`) y `Animar` |
| `01 / Variantes` | Cuatro filas (encadenamiento `CH`, sondeo lineal `LP`, cuadrático `QP`, doble hash `DH`), función de sondeo con la `m` actual (`h(k, i) = (k mod 11 + i²) mod 11`), semillas `Ejemplo`, `Aleatoria`, `Colisiones`, slider `Claves (n)` y segmento `Capacidad (m)` con primos 5…23 (se aplica al cargar semilla o limpiar) |
| Barra de operaciones | Patrón «operación primero» (VI.10). Operaciones `Insertar`, `Buscar`, `Eliminar` (campo `clave`, `−999…999`) y `Redimensionar` (sin campo; `m → nextPrime(2m)`, máximo 47). Vista previa: `h(k)` (y `h₂(k)` en doble hash) más lo que hará la operación; en `Redimensionar`, `m → m′` y claves a reinsertar. Abierto: máximo `m` claves; encadenamiento: 32. `Representaciones` en el pie del lienzo |
| Lienzo | Una fila de casillas; si no cabe, la escala baja y (solo abierto) la fila se parte en hasta 4. Interpolación por clave entre pasos (240 ms) salvo con `prefers-reduced-motion` o `Animar` apagado |
| Controles de paso | `StepControls` compartido, con atajos `←`, `→` y `Espacio` |
| `02 / Análisis` | `n`, `m`, `α`, `lápidas` (abierto) o `cubetas usadas`; aviso si `α > α_max` (`CH` 1, `LP`/`DH` 0,7, `QP` 0,5); sondeos por búsqueda (clúster o cadena más larga, medido, esperado con y sin éxito según Knuth); costes; badges `Tamaño`, `Claves únicas`, `Alcanzables`, `Factor de carga`, `Lápidas`; coste de la última operación (hash, sondeos, comparaciones, reubicadas) |
| `03 / Representaciones` | Pestañas `Tabla` (`T[i]`, estado, clave, `h(k)`, sondeos; o la cadena), `Distribución` (barras por casilla + clústeres primarios) y `Sondeos` (secuencia de cada clave) |
| Pie | `HASH/LAB`, `n claves`, `m = …`, `α = …`, variante, `paso k/n` |

## X.2 Codificación de la tabla (extiende §8)

| Elemento | Codificación |
|---|---|
| Casilla ocupada | Cuadrado radio ≤3 px con el degradado de la caja de lista y la clave en mono |
| Casilla vacía | Solo contorno tenue sobre el fondo |
| Lápida | Trama diagonal + `DEL`; nunca color |
| Cubeta (encadenamiento) | Celda de puntero con su índice: punto y flecha hacia la cadena, o barra diagonal si `T[i] = NULL` |
| Entrada de cadena | Caja `[clave · next]` colgando bajo su cubeta; barra diagonal en el último `next` |
| Sondeo | Arcos por encima de la fila desde `h(k)`; el del paso en blanco 2.4 px, los anteriores al 50 %; ordinal `0, 1, 2…` invertido en la esquina de cada casilla (varios si el cuadrático repite) |
| Foco del paso | Casilla o entrada invertida + halo |
| Clave en curso | Píldora invertida `k = 42` sobre la casilla del foco, unida por un trazo discontinuo; al colocarse viaja hasta su casilla |
| Rehash | Fila de píldoras `PENDIENTES` arriba; cada paso mueve una a la tabla nueva |
| Clúster primario | Corchete bajo el tramo con `×longitud` (toggle `Clústeres`) |
| Fórmula | Chip arriba a la derecha del lienzo con el cálculo del paso (`h(42, 2) = (9 + 2²) mod 11 = 2`) |

## X.3 Interacción del lienzo

- **Hover** sobre una clave: se dibuja su secuencia de sondeo (aunque `Sondeos` esté apagado) y el resto se atenúa. Chip de estado abajo a la izquierda: `[i] · clave k · h(k) = j · sondeos s` (o `cubeta i · cadena de n`, `vacía`, `lápida`).
- **Clic** sobre una clave: la carga en el campo, sin ejecutar. No hay arrastre: las casillas son posiciones fijas del arreglo.

## X.4 Microcopy

- Los pasos nombran la casilla y el sondeo (`Sondeo 2: colisión en la casilla 2, ocupada por 44 ≠ 55`, `lápida en la casilla 1; se recuerda y se sigue sondeando para descartar duplicados`).
- Insertar una clave repetida o no encontrar hueco (cuadrático con `α > 0,5`) produce traza pero no cambia la tabla; el mensaje dice la causa y la salida (`Redimensiona`).
- Deshabilitados con `title` causa + solución (`La tabla está llena (11 claves): redimensiona o elimina alguna antes de insertar`).

## X.5 Estado y ciclo de vida

- La sesión (`state/useHashSession.ts`, reducer `state/hashReducer.ts`) vive en `App.tsx`. Todas las variantes arrancan con la semilla de ejemplo (`m = 11`, claves `22, 33, 5, 16, 27, 9, 44`: colisiones en 0 y 5).
- Cada variante conserva su tabla. `Redimensionar` es una operación con historial; `Deshacer` la revierte. `Buscar`, un duplicado, una inserción sin hueco o una entrada inválida no añaden historial.
- Borrado en abierto = lápida (perezoso); insertar reutiliza la primera lápida de la secuencia tras comprobar que la clave no está más adelante; el rehash descarta las lápidas.

---

# Parte XII — HEAP/LAB (heaps y colas de prioridad)

HEAP/LAB es el laboratorio del tema 06 (`#/heaps/lab`). Sale de ÁRBOL/LAB porque su idea central no es el árbol sino la **correspondencia árbol ↔ arreglo**: las dos vistas se muestran a la vez y sincronizadas. Arquitectura de LISTA/LAB (Parte VIII): `lib/heaps/` puro, `state/heapReducer.ts` + `state/useHeapSession.ts`, `pages/HeapLab.tsx` y `components/heap/*`.

## XII.1 Módulos

| Módulo | Contenido |
|---|---|
| Cabecera `LabHeader` | Marca `HEAP/LAB`; toggles `Índices` (etiquetas `[i]` en árbol y arreglo) y `Animar` |
| `01 / Variantes` | Dos filas: `Min-heap` y `Max-heap` (cada una conserva su arreglo), definición formal y semillas `Ordenada`, `Aleatoria`, `Ejemplo` con slider `Claves (n)` (1…15) |
| Barra de operaciones | «Operación primero» (VI.10): `Insertar` (campo de clave), `Extraer raíz` (sin campo), `Construir` (campo con una lista de valores separados por espacios o comas; vacío = reconstruir el arreglo actual) y `Heapsort` (sin campo). Iconos `node`, `step-forward`, `tree`, `list`. Vista previa con destino y coste (`O(log n)`, `O(n)`, `O(n log n)`). Máximo 15 claves |
| Lienzo | El árbol implícito con el renderer de ÁRBOL/LAB (esferas, badge `[i]`, foco invertido, ruta resaltada, anillo discontinuo en la raíz del subárbol que hunde `Construir`) y, debajo, separado por `--hero-line`, la **tira del arreglo** (XII.3). Sin botón `Representaciones`: el arreglo ya está a la vista |
| Controles de paso | `StepControls` compartido, con atajos `←`, `→` y `Espacio` |
| `02 / Análisis` | `n`, `h`, `hojas`, `mín`/`máx`; tabla de costes; **navegación en el arreglo** (`padre(i)`, `izq(i)`, `der(i)` con su resultado, para la posición bajo el cursor, el foco del paso o la raíz); badges `Propiedad de min-heap`/`max-heap`, `Forma completa` y, tras heapsort, `Zona ordenada`; coste de la última operación (comparaciones e intercambios) |
| Pie | `HEAP/LAB`, `n claves`, `h`, variante, `paso k/n` |

## XII.2 Heapsort y zona ordenada

- El modelo es `items` + `heapSize`: `items[heapSize…]` es la zona ordenada. Cada vuelta de heapsort intercambia la raíz con el último del heap y lo fija; el árbol deja de dibujar esa posición y la celda pasa a tramado.
- Un max-heap deja el arreglo ascendente; un min-heap, descendente.
- Con zona ordenada, `Insertar`, `Extraer raíz` y `Heapsort` se deshabilitan con `title` «El arreglo está ordenado por heapsort: usa Construir (con el campo vacío) para volver a tener un heap».

## XII.3 Tira del arreglo (`components/array/ArrayStrip.tsx`, compartida con PILA/LAB)

| Estado de celda | Codificación |
|---|---|
| Normal | Celda 42×40 px, radio 3 px, fondo `--hero-inset`, contorno interior 1 px `--hero-line`, valor mono 13 px |
| Foco del paso | Inversión (`--hero-text` / `--hero-ink`) |
| Ruta del paso | Contorno interior 1.5 px `--hero-text` |
| Fuera de la estructura (zona ordenada) | Tramado diagonal `--hero-line`, valor `--hero-text-muted` |
| Hueco de capacidad (PILA/LAB) | Borde discontinuo `--hero-line`, `·` |
| Bajo el cursor | Contorno 1.5 px (como la ruta) |

- Índices `[i]` mono 10 px bajo cada celda con `Índices`; marcadores (`top`, `front`, `rear`) mono 10 px sobre la celda.
- **Sincronía**: el cursor sobre un nodo resalta su celda y viceversa; el clic en cualquiera de los dos carga la clave en el campo, sin ejecutar.
- Con muchas celdas la tira tiene scroll horizontal propio; el lienzo no cambia de tamaño.

# Parte XIII — PILA/LAB (pilas y colas)

PILA/LAB es el laboratorio del tema 03 (`#/pilas-colas/lab`). Muestra que pila, cola y deque son **TAD**: el mismo contrato sobre dos implementaciones (lista enlazada y arreglo). Arquitectura de HEAP/LAB (Parte XII): `lib/stacks/` puro, `state/stackReducer.ts` + `state/useStackSession.ts`, `pages/StackLab.tsx` y `components/stack/*`. Las variantes sobre lista **reutilizan** `lib/lists/` (operaciones, traza y `ListRenderer`); las de arreglo usan el modelo `ArrayModel` (`cells`, `front`, `size`) y la tira de la Parte XII.3.

## XIII.1 Módulos

| Módulo | Contenido |
|---|---|
| Cabecera `LabHeader` | Marca `PILA/LAB`; toggles `Índices`, `Nulos` (solo variantes sobre lista; deshabilitado con `title` en las de arreglo) y `Animar` |
| `01 / Variantes` | Cinco filas, cada una con su estructura: `Pila sobre lista` (`LIFO · SLL`), `Pila sobre arreglo` (`LIFO · ARR`), `Cola sobre lista` (`FIFO · SLL`), `Cola circular` (`FIFO · RING`) y `Deque` (`DEQUE · DLL`); definición y fórmula; semillas `Ordenada`, `Aleatoria`, `Ejemplo` con slider `Elementos (n)` |
| Barra de operaciones | «Operación primero» (VI.10), solo las de la variante: pila `Apilar`/`Desapilar`/`Consultar`; cola `Encolar`/`Desencolar`/`Consultar`; deque `Añadir al frente`/`Añadir al final`/`Sacar del frente`/`Sacar del final`. Campo de valor solo al añadir. Vista previa con destino y coste (`O(1)`; en la pila sobre arreglo llena, «crecer a 2m, copiar y apilar · O(n) esta vez»; en la cola circular, la casilla `rear`). Deshabilitadas con `title` si la estructura está vacía o llena |
| Lienzo (lista) | `ListStage` con alias de etiquetas: pila `head → top` y `tail` oculto; cola y deque `head → front`, `tail → rear` |
| Lienzo (arreglo) | `ArrayStage`: la tira en tamaño grande (56×52 px) centrada sobre `--hero-ink`, marcadores `top` (pila) o `front`/`rear` (cola), huecos discontinuos y, en la cola circular, la nota `[m−1] → [0] ↺ · m = 8` |
| Controles de paso | `StepControls` compartido, atajos `←`, `→` y `Espacio` |
| `02 / Análisis` | `n`, `capacidad` (`∞` sobre lista), `tope`/`frente` y `base`/`final`; **orden de salida** (el primero invertido); tabla de costes por familia; badges de la lista (sobre lista) o `Capacidad` + `Contigüidad`/`front y rear` (sobre arreglo); coste de la última operación (reenlaces y saltos sobre lista; escrituras y copias sobre arreglo) |
| Pie | `PILA/LAB`, `n elementos`, `capacidad m` (arreglo), badge de variante, `paso k/n` |

## XIII.2 Trazas

- **Lista**: las de LISTA/LAB (`insertHead`, `insertTail`, `removeAt(0)`) y `removeTail`, que en la lista doble llega por `tail.prev` sin recorrer. Ninguna operación de pila, cola o deque tiene saltos (`hops = 0`; lo comprueban los tests).
- **Pila sobre arreglo**: capacidad inicial 4 y máxima 16. Con el arreglo lleno, `push` traza `grow` (nuevo arreglo de 2m), `copy` (las celdas copiadas con contorno de ruta), `place` y `done`. El ejemplo empieza lleno (4/4) para que el primer `Apilar` lo muestre.
- **Cola circular**: m = 8. `enqueue` traza `rear = (front + size) mod m` y la escritura; `dequeue`, la lectura de `A[front]` y `front = (front + 1) mod m`. El ejemplo empieza en `front = 5` para que la vuelta se vea desde el principio.
- `Consultar` no modifica el modelo: dos pasos sobre el tope o el frente, sin entrada en el historial.


---

# Parte XIV — Evaluación teórica por tema

Cierre de cada tema (ROADMAP Fase 7). Sin backend: el banco viaja en el cliente y el progreso se guarda en `localStorage`; es autoevaluación, no un examen con valor certificable. Ruta `#/<tema>/evaluacion` (alias `eval`); un tema sin banco cae en su página. Todos los temas tienen banco (`lib/quiz/banks/<tema>.ts`; textos de los temas 01–03, 06 y 07 en `i18n/{es,en}/quizBanks/<tema>.ts`).

## XIV.1 Acceso

- **Requisito**: la evaluación se desbloquea al ver todas las lecciones del tema. Una lección cuenta como vista al abrir su vista (`LessonView`), guardado en `localStorage` (`dslab.lessons = { v: 1, seen: { <tema>: [ids] } }`, `lib/lessonProgress.ts`). Bloqueada, la página no muestra preguntas: tarjeta `Evaluación bloqueada` con las lecciones que faltan (enlaces, en orden de estudio) y la píldora `Ir a la lección x.y`. En desarrollo (`npm run dev`) el requisito se omite: `EVAL_ALWAYS_UNLOCKED` (`lib/devFlags.ts`, `import.meta.env.DEV`) abre la evaluación y la fila del tema sin bloqueo; el build de producción mantiene el requisito.
- Página de tema: fila `EV · Evaluación teórica` tras la última lección del índice, con borde de 1px (no es una lección), mejor nota guardada y píldora `APROBADA` (invertida), `PENDIENTE` o `BLOQUEADA` (con los índices de las lecciones que faltan en el resumen).
- Última lección del tema: el «siguiente» del paginador (vista de teoría) y de `LessonNav` (columna de lección con lab) lleva a la evaluación en lugar de volver al tema.

## XIV.2 Página (`pages/EvalPage.tsx`)

Una sola columna centrada (máx. 820px): nada cargado a la izquierda con un vacío a la derecha. Animaciones en `base.css` (bloque «Evaluación»): cabecera, reglas y preguntas entran escalonadas (`.eval-stagger`, `--i` × 45ms, tope 8); la confirmación sale (`.eval-leave`, 200ms) antes de mostrar las preguntas; resultado y tarjetas de aviso entran con escala corta (`.eval-pop`); la explicación aparece al corregir (`.eval-reveal`); scroll suave al resultado y al repetir (`auto` con movimiento reducido).


| Zona | Contenido |
|---|---|
| Cabecera `LabHeader` | Marca `EVAL/<índice del tema>`, vuelta al tema |
| Cabecera de página | Kicker `TEMA 04 · EVALUACIÓN TEÓRICA`, nombre del tema en Anton, entradilla (n.º de preguntas y umbral) y nota «el resultado se guarda solo en este navegador», todo centrado; debajo, tira redondeada `Historial` (píldora de estado, mejor nota, intentos) |
| Confirmación | Desbloqueada, la página muestra primero la tarjeta `Antes de empezar` · `Cómo es la evaluación`: reglas numeradas (n.º de preguntas y lecciones sorteadas, tipos, responder todas sin límite de tiempo, umbral, guardado local) y acciones `Continuar` (muestra las preguntas y lleva el foco a la primera) y `Volver al tema`. `Repetir` no la vuelve a mostrar |
| Preguntas | Todas en una columna (máx. 960px); una tarjeta `heroCard` por pregunta, `fieldset` + `legend` con kicker `PREGUNTA i / n · LECCIÓN x.y` y enunciado (`RichText`: `` `código` `` en mono) |
| Barra de entrega | Pegajosa al pie: `k / n respondidas` y `Entregar`, deshabilitado con `title` («Faltan k preguntas por responder») hasta responder todas |
| Resultado | Tras entregar, encima de las preguntas y con el foco: `score / total` en Anton, píldora `Aprobada`/`No aprobada`, porcentaje, nota y acciones `Repetir con otras preguntas` (semilla nueva) y `Volver al tema` |
| Dock móvil (≤620px) | `components/eval/EvalDock.tsx`: barra fija al pie (`--hero-header-bg` + desenfoque, borde superior, respeta `safe-area-inset-bottom`) con vuelta al tema (botón icono) y la acción del estado: `Ir a la lección x.y` (bloqueada), `Continuar` (confirmación), `k / n respondidas` + `Entregar` (preguntas; envía el formulario por `form=`), `Repetir con otras preguntas` (resultado). Sustituye en móvil a los botones en línea y a la barra de entrega pegajosa, que se ocultan; `main` reserva su alto al pie. En escritorio no aparece |

## XIV.3 Codificación (sin color, §1)

- Opción elegida = fila invertida (`--hero-text` sobre `--hero-ink`) con radio relleno.
- Tras entregar: las opciones se bloquean; la correcta lleva contorno de 2px y etiqueta `RESPUESTA CORRECTA` (invertida); la elegida errónea, etiqueta discontinua `TU RESPUESTA`. La tarjeta muestra `CORRECTA` (invertida) o `INCORRECTA` (borde discontinuo).
- Debajo, explicación en `heroInset` y enlace mono `Repasar la lección x.y →`.
- Las respuestas de las preguntas paramétricas (números, secuencias de claves o casillas) van en mono tabular.

## XIV.4 Modelo (`lib/quiz/`)

- Tipos de pregunta: opción múltiple (4 opciones del diccionario, barajadas), verdadero/falso (orden fijo) y **paramétrica**: datos aleatorios resueltos con la lógica de `lib/` (casilla de `k mod m`, sondeo lineal y cuadrático, `h₂`, `nextPrime(2m)`, recorridos, altura, comparaciones y sucesor en un BST, caso de rotación AVL), con 3 distractores de errores típicos.
- Banco por tema de 15–25 preguntas que cubre todas las lecciones; cada intento sortea 10 por rondas entre lecciones (`mulberry32` con semilla), las presenta en orden de estudio y baraja opciones. Aprobado: ≥ 70 %.
- Progreso: `dslab.evals = { v: 1, topics: { <tema>: { best, attempts, passedAt } } }`, lectura tolerante.
- Microcopy: como §Microcopy; enunciados en forma de pregunta, explicaciones que dan la razón, no solo el resultado.

---

# Parte XV — Guía de uso del laboratorio

Una sola guía para los seis laboratorios, apoyada en la anatomía que comparten (`components/LabGuide.tsx`, lógica en `lib/labGuide.ts`, textos en `t.guide`).

## XV.1 Cuándo aparece

- Se abre sola **una vez**, ~600 ms después de entrar en el primer laboratorio visitado, libre o de lección. Se marca como vista al abrirse (`dslab.guide = { v: 1, seen: true }`): ni recargar ni salir a mitad la repiten.
- Si en ese momento hay un modal o el menú del temario abierto, espera a la próxima entrada.
- Después, solo con el botón `?` de la cabecera. Home, temas, evaluaciones y lecciones solo de teoría no tienen guía ni botón.

## XV.2 Paradas

| # | Zona (`data-guide`) | Contenido |
|---|---|---|
| 1 | `context`, columna izquierda | Elegir estructura; en lección, la teoría y el ejemplo preparado |
| 2 | `operate`, barra de operaciones | Ejecutar una operación; en GRAFO/LAB, los modos de edición (`Toolbar`) |
| 3 | `trace`, controles de paso (`SearchPanel` en GRAFO/LAB) | Recorrer la traza y sus atajos |
| 4 | `analysis`, columna derecha | Propiedades y costes; cómo reabrir la guía |

Un laboratorio nuevo marca sus cuatro zonas y pasa `guide` a `LabHeader`; una zona ausente se omite. La guía explica el laboratorio, nunca la estructura de datos: para eso está la teoría.

## XV.3 Tarjeta y comportamiento

- Tarjeta de 320px **en papel en ambos temas** (`.guide-paper` aplica a la tarjeta los tokens del tema claro), para que destaque sobre el fondo oscurecido: `heroLabel` `Guía · 1/4`, titular, una o dos frases y `Saltar` · `Atrás` · `Siguiente` (invertida; `Terminar` al final). Sin animación de entrada.
- La zona activa queda a plena luz dentro de un recuadro de 2px en `--guide-ring`; el resto de la página, cabecera incluida, se oscurece con `--guide-scrim` (negro al 72 % en oscuro, 60 % en papel hueso), sin desenfoque.
- Se coloca a la derecha de la zona, a la izquierda, debajo o encima; si no cabe, y siempre a ≤980px, acoplada al pie.
- **No es modal**: el oscurecido no captura el puntero ni atrapa el foco; el laboratorio y los atajos de la traza siguen activos. `Esc` la cierra, salvo que haya un modal o el menú abierto.
- Al abrirse sola no mueve el foco (la anuncia una región `role="status"`); con `?`, el foco va a la tarjeta y vuelve al botón al cerrar.
- A ≤980px, cada parada abre la vista que contiene su zona (`guideView`) y al cerrar se vuelve a la vista previa (VI.12).
- Si la zona no está a la vista, la página se desplaza hasta ella y recupera su posición al cerrar; sin suavizado con `prefers-reduced-motion`.
