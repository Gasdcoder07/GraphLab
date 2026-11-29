# DS/LAB — Rediseño del hero (backlog para agente de IA)

## Contexto general (leer primero)

Hay que **rehacer el hero de la pantalla de inicio de DS/LAB** (ya existe una pantalla implementada). La referencia visual aprobada es un lienzo de 1440×900 llamado «DS/LAB — Hero de referencia»: https://claude.ai/artifact/RdP4ddGMdJQRyJQtnogFyJ

**Stack:** Next.js / React (app en `localhost:3000`). El motor 3D ya existe: `src/lib/specimenRenderer.ts` (clase `SpecimenRenderer`, Canvas 2D, sin WebGL ni dependencias) y lo consume `src/components/home/SpecimenPanel.tsx`. No añadir librerías 3D.

### Estado actual (lo que se reemplaza)
- Hero a dos columnas: texto a la izquierda («00 / LABORATORIO DE ESTRUCTURAS», «Construye estructuras. / Mide sus propiedades.», párrafo, botones «ABRIR LABORATORIO DE GRAFOS» y «VER MÉTODO»); a la derecha el panel espécimen con un grafo de 6 nodos A–F en 2D plano, blanco/negro, con tabs GRAFO · LISTA · ÁRBOL y métrica `n=6 · e=7` debajo.
- Nav: logo `DS/LAB` + «ESTRUCTURAS DE DATOS Y MATEMÁTICAS», enlaces «LABORATORIOS», «MÉTODO» y botón «GITHUB / GASDCODER07».
- Debajo del hero hay secciones (02 Selector de laboratorio, 04 Matemáticas, 05 Método, 06 Repositorio). **Fuera de alcance**, salvo la transición visual con el hero.

### Estado objetivo (resumen de la referencia)
1. **Fondo:** el espécimen (los mismos 6 nodos A–F que mutan entre grafo → lista enlazada → árbol binario, en 3D, reaccionando al mouse) ocupa **todo el hero como fondo**, detrás del texto, sin ser invasivo.
2. **Título gigante «DS/LAB»** (Anton, ~340 px en 1440 de ancho), degradado amarillo→verde con dithering, **por encima** del espécimen.
3. **Nodos como manchas de luz** (cambio posterior sobre la referencia): sin silueta, sin borde, sin brillo especular, sin tramado ni etiqueta; solo densidad de gris baja que se extingue antes de llegar a un borde. Profundidad por tamaño/opacidad/blur considerable.
4. **CTA arriba a la derecha** hacia el laboratorio de estructuras de datos, **sutil**: sin borde marcado, relleno muy tenue.
5. Dos bloques informativos abajo, **simples y limpios**: «Ayuda para LeetCode» (abajo izquierda) y «Por qué importa» (abajo derecha), ambos sin bordes gruesos ni sombras.
6. Indicador de fase abajo al centro: `GRAFO · LISTA · ÁRBOL` + barra de progreso + métrica de la fase.
7. **Pantalla limpia: NO hay paneles de cristal grandes ni capas esmeriladas sobre el fondo.** Eso se probó y se descartó. Las manchas de luz viven solo en los nodos (y en nada más); son parte del fondo, no elementos principales.

### Restricciones y decisiones ya tomadas
- El espécimen va **detrás** del texto con **contraste claro**: los nodos son tenues, el texto manda.
- Los nodos son **manchas difusas**: no se identifican individualmente, no llevan etiqueta, no contrastan con el título. Blur considerable; alpha bajo. No son protagonistas.
- Dithering: patrón de tablero de 4 px en el título; aristas punteadas. Sutil. (Sin tramado en los nodos: son manchas difusas.)
- Respetar `prefers-reduced-motion` y mantener el fallback SVG estático (`StaticSpecimen`).
- **Conflicto a señalar (no decidir en silencio):** el `DESIGN.md` del proyecto (reglas GRAFO/LAB) pide estética monocroma 1-bit. La referencia introduce un acento amarillo-verde en el título y un acento amarillo (`#e6e34f`) en etiquetas/flechas. Antes de empezar, el agente debe revisar `DESIGN.md`, listar qué reglas choca el rediseño y dejarlo anotado en la PR (propuesta: actualizar `DESIGN.md` con una sección «Hero» que documente el acento).
- Los enlaces del nav de la referencia («Laboratorio, Estructuras, Práctica LeetCode, Guía») son **provisionales**. Conservar las rutas reales existentes (Laboratorios, Método, GitHub) salvo que se indique otra cosa.
- El texto de los bloques es copy provisional del diseño; mantenerlo en un archivo de contenidos para editarlo fácil.

### Tokens de la referencia
| Token | Valor |
|---|---|
| Fondo | `radial-gradient(ellipse at 60% 40%, #1a1a17 0%, #0a0a0a 55%, #050505 100%)` |
| Texto principal | `#f2f2f2` |
| Texto secundario / terciario | `#bdbdb5` / `#a9a9a2` / `#9a9a93` / `#8a8a84` |
| Acento | `#e6e34f` (etiquetas mono, flechas, barra de progreso) |
| Título (degradado) | `#e6e34f → #6fae34 (55%) → #2f7d2a` (capa sólida) + capa dither `#a9d142 → #2f7d2a` |
| Arista | `#cfd8b0`, punteada `1 5`–`1 8`, `stroke-linecap: round` |
| Tipografías | Anton (título y encabezados), Inter 400/500/600 (cuerpo), JetBrains Mono 400/700 (etiquetas) |
| CTA | alto 40 px, padding `0 18px`, radio 999, fondo `rgba(255,255,255,.07)`, sin borde, 13 px peso 500 |
| Bloque derecho | padding `20px 22px`, radio 16, fondo `rgba(255,255,255,.035)`, sin borde ni sombra |

### Geometría de la referencia (lienzo 1440×900; usar proporciones, no píxeles fijos)
| Nodo | Centro (x, y) | Diámetro | Opacidad | Blur |
|---|---|---|---|---|
| A | 330, 330 | 108 | .70 | 0 |
| B (lejano) | 610, 250 | 80 | .45 | 1.5 px |
| C (cercano) | 820, 410 | 140 | .85 | 0 |
| D | 1030, 300 | 92 | .70 | 0 |
| E | 1120, 560 | 116 | .75 | 0 |
| F (lejano) | 560, 560 | 72 | .40 | 1.5 px |

Aristas del instante mostrado (morph a medias): A–B, B–C, C–D, C–E, A–F, F–C, D–E.
Capas (z): fondo → espécimen (nodos + aristas) → título gigante (z 3) → nav y bloques de texto (z 5).
Zonas de texto que los nodos deben evitar: bloque izquierdo (x 64–484, y 660–820), tarjeta derecha (x 1040–1376, y 676–810), indicador de fase (x 560–880, y 780–840).

---

## Orden recomendado y dependencias

`T0 → T1 → T2 → T3 → (T4, T5 en paralelo) → T6 → T7 → T8 → T9 → T10 → T11 → T12 → T13`

T6–T9 dependen de T2 (el espécimen necesita el nuevo contenedor de fondo). T10 depende de T6. T11 y T12 cierran.

---

## T0 — Auditoría del hero actual y decisiones previas
**Objetivo:** entender qué se reemplaza antes de tocar código.
**Tareas**
- Leer `src/components/home/SpecimenPanel.tsx`, `src/lib/specimenRenderer.ts`, el componente del hero actual, `DESIGN.md` y la página de inicio.
- Listar los componentes/estilos del hero que se eliminan: chips bajo botones, tabs/métricas/leyenda del panel espécimen, franja de stats (Módulos/Activos/Diseño/Énfasis), ficha «Módulo seleccionado» si siguen en el hero.
- Documentar el choque con `DESIGN.md` (ver «Conflicto a señalar») y proponer el texto a añadir.
- Confirmar rutas reales para el CTA (laboratorio de estructuras de datos) y el nav.
**Aceptación:** un comentario/PR description con la lista de archivos a tocar, qué se borra, qué se conserva y las rutas confirmadas. Sin cambios visuales todavía.

## T1 — Tokens y tipografía del hero
**Objetivo:** centralizar colores, fuentes y espaciados de la tabla de tokens.
**Tareas**
- Variables CSS (o tokens existentes ampliados) para fondo, textos, acento, degradado del título y aristas.
- Cargar Anton, Inter y JetBrains Mono con `next/font` (sin FOUT visible en el título; `display: swap` con fallback razonable: `Impact, 'Arial Narrow', sans-serif` para Anton).
- Utilidad compartida de **dithering CSS** (clase o mixin): tablero 4 px con `conic-gradient(#000 25%, transparent 0 50%, #000 0 75%, transparent 0)` usado como `mask-image`.
**Aceptación:** tokens documentados; fuentes cargan sin layout shift notable; la utilidad de dithering se puede aplicar a cualquier elemento.

## T2 — Nueva estructura del hero (layout y capas)
**Objetivo:** contenedor a pantalla completa con capas definidas.
**Tareas**
- Hero `position: relative`, alto ≈ `100svh` (mín. 720 px), `overflow: hidden`, con el fondo de la tabla de tokens.
- Capas: `z0` canvas del espécimen (absoluto, `inset: 0`, `pointer-events` según T9), `z3` título, `z5` nav y textos.
- Eliminar el layout de dos columnas y el panel espécimen separado; el canvas pasa a ser fondo del hero.
- Decidir la transición con la sección «Selector de laboratorio» de abajo (borde/gradiente a negro, sin corte brusco).
**Aceptación:** a 1440×900 coincide con la composición de la referencia (sin nodos aún si T6 no está); el texto es seleccionable y navegable por teclado; sin scroll horizontal a ningún ancho.

## T3 — Título gigante «DS/LAB» con dithering
**Objetivo:** el elemento tipográfico principal.
**Tareas**
- `h1` con Anton, `~340px/1` a 1440 (escala fluida con `clamp`, p. ej. `clamp(120px, 23.6vw, 380px)`), centrado, `letter-spacing: 2px`, arriba a ~13 % de la altura.
- Dos capas superpuestas: (1) degradado sólido que se desvanece hacia abajo con `mask-image: linear-gradient(to bottom, #000 10%, transparent 62%)`; (2) copia `aria-hidden` con degradado `#a9d142→#2f7d2a`, `opacity .75` y máscara de tablero 4 px.
- `background-clip: text` con prefijos `-webkit-`; fallback a color plano `#e6e34f` si no hay soporte.
- Un solo `h1` accesible; la copia decorativa `aria-hidden="true"`.
**Aceptación:** se ve el degradado amarillo→verde, sólido arriba y dithered hacia abajo; legible sobre los nodos; no se rompe en pantallas pequeñas.

## T4 — Nav y CTA «Entrar al laboratorio»
**Objetivo:** barra superior limpia con CTA sutil arriba a la derecha.
**Tareas**
- Nav `position: absolute`, márgenes 64 px (fluido), alto 52 px, logo `DS/LAB` (Anton 28 px) a la izquierda, enlaces centrados (14 px, `#bdbdb5`), CTA a la derecha.
- CTA: según la tabla de tokens (píldora, sin borde, sin blur, sin sombra) + flecha SVG `#e6e34f` de 16 px. Hover: fondo `rgba(255,255,255,.12)`; foco visible con `outline` accesible (no solo color).
- El CTA navega al laboratorio de estructuras de datos (ruta confirmada en T0).
- Móvil: colapsar enlaces (menú), el CTA se mantiene visible.
**Aceptación:** objetivo táctil ≥ 44 px de alto efectivo en móvil; contraste texto ≥ 4.5:1; es un `<a>` real.

## T5 — Bloques informativos («Ayuda para LeetCode» y «Por qué importa»)
**Objetivo:** copy limpio, sin tarjetas pesadas.
**Contenido provisional**
- Izquierda — etiqueta mono `AYUDA PARA LEETCODE` (acento); titular Anton 30 px: «VE LA ESTRUCTURA ANTES DE ESCRIBIR EL CÓDIGO.»; párrafo 14 px: «Listas enlazadas, árboles y grafos se mueven y se transforman en 3D para que entiendas qué hace cada puntero, cada arista y cada recorrido.»
- Derecha — etiqueta `POR QUÉ IMPORTA`; párrafo 13 px: «Casi todo problema de entrevista es una estructura de datos disfrazada. Si la reconoces, la solución se vuelve un patrón.»; enlace «Explorar estructuras →» en gris `#9a9a93`.
**Tareas**
- Aplicar tokens (el bloque derecho: fondo `rgba(255,255,255,.035)`, radio 16, **sin borde, sin sombra, sin backdrop-filter**).
- Posición: abajo izquierda y abajo derecha; en móvil se apilan debajo del título.
- Textos en un archivo de contenidos para editarlos sin tocar componentes.
**Aceptación:** contraste ≥ 4.5:1 sobre el fondo y sobre los nodos más claros; no hay bordes visibles; los nodos no tapan estos textos.

## T6 — Espécimen como fondo: composición y «zonas seguras»
**Objetivo:** adaptar `SpecimenRenderer` a un canvas de hero completo.
**Tareas**
- Canvas de pantalla completa (ResizeObserver sobre el hero; mantener tope de DPR 2 y presupuesto de píxeles existente; ojo: ahora el área es mucho mayor, revisar `MAX_PIXELS`/`MAX_PIXELS_COARSE` y bajar la resolución interna si hace falta).
- Rehacer `LAYOUTS` (grafo, lista enlazada, árbol) para repartirse por todo el ancho del hero con Z variado, **evitando las zonas de texto** de la geometría de referencia (parametrizar zonas excluidas, no valores fijos). El grafo de la fase inicial debe parecerse a la referencia.
- Escala base y radio de nodo ahora relativos al hero (`min(w/…, h/…)`), con nodo mínimo legible.
- Mantener API pública (`start`, `destroy`, `onPhaseChange`, `PHASE_*`, `NODE_IDS`, `EDGES`) sin romper consumidores.
**Aceptación:** en las tres fases ningún nodo cubre los bloques de texto ni el indicador de fase; la composición se sostiene entre 1024 y 1920 px de ancho.

## T7 — Nodos «manchas de luz» en Canvas 2D
**Objetivo:** nodos como manchas difusas dentro del canvas, **parte del fondo, no protagonistas** (el CSS `backdrop-filter` no existe en canvas; se dibuja por sprites).
**Tareas**
- Dibujar cada nodo con un sprite pre-renderizado: **tres lóbulos radiales desfasados** (perfil irregular, no esfera), gris casi neutro (`rgba(242,242,238)`, apenas más cálido que el fondo), alpha pico bajo (~.4/.26/.18) que cae a 0 antes del borde. Sin silueta, borde, brillo especular, sombra proyectada ni tramado.
- **Blur considerable**: el sprite se dibuja a baja resolución y se escala con interpolación más `blur` de canvas (una sola vez al crear el sprite, **nunca por frame**; los motores sin `ctx.filter` siguen suaves por los gradientes + remuestreo).
- **Profundidad:** opacidad y tamaño por perspectiva; nodos lejanos más pequeños, más tenues y con más blur (sprite cerca vs. halo, crossfade suave). Pre-renderizar 2 sprites y reutilizarlos.
- **Sin etiquetas**: componente puramente visual; la información de fase vive en el indicador, no en los nodos.
- Opacidad global baja (~.14–.27); los nodos no deben contrastar con el título ni con el texto sobre el espécimen. Mantener orden «pintador» por Z. Las aristas se pintan antes y las manchas se comen sus puntas.
- Sustituir la niebla actual (`FOG_*`, hacia `#050505`) por la atenuación de opacidad descrita, o conservar la niebla si da mejor resultado; justificar la decisión.
**Aceptación:** a 1440×900 los nodos son manchas grises bajas, sin borde ni etiqueta, claramente difuminadas, congruentes con el fondo; 60 fps en un portátil medio; sin parpadeos al cambiar de DPR.

## T8 — Aristas punteadas (dithering lineal)
**Tareas**
- Aristas con `setLineDash([1, 5..8])`, `lineCap: 'round'`, color `#cfd8b0`, grosor `max(0.9, 1.25·persp)`, opacidad por profundidad (aprox. .4–.9) y atenuada globalmente a ~.6.
- Mantener la lógica de morph de aristas (persistentes fijas, nuevas se dibujan, retiradas se retraen, con stagger).
- Cuidar que el dash no «nade» durante el morph: anclar `lineDashOffset` a la longitud dibujada.
**Aceptación:** aristas visibles pero discretas, claramente dentro del estilo dither; sin saltos al transicionar.

## T9 — Movimiento fluido e interacción con el mouse
**Objetivo:** que se sienta vivo pero no invasivo.
**Tareas**
- El puntero se escucha sobre **el hero completo** (no solo el canvas, que queda detrás del texto): `pointermove` en el contenedor del hero, `pointer-events: none` en el canvas. Mantener tilt ±13°, `POINTER_SMOOTHING = 0.08`, parallax por capa 7 px · persp.
- Revisar amplitud: con el área grande, bajar tilt/parallax si resulta mareante; el movimiento debe ser lento y suave (easing existente `easeInOutCubic`, `TRANSITION_MS = 1150`, `HOLD_MS = 3800`; evaluar subir la transición a ~1400–1800 ms para más fluidez).
- Opcional pequeño: ligera atracción/repulsión de nodos cercanos al cursor (≤ 12 px), amortiguada.
- Móvil / puntero grueso: sin tilt por puntero; solo idle muy lento.
- `reducedMotion`: sin rAF continuo, dibujo estático (yaw 0.36, pitch -0.16).
**Aceptación:** sin saltos al entrar/salir el cursor; sin jank al hacer scroll; con `prefers-reduced-motion` no hay animación.

## T10 — Indicador de fase (GRAFO · LISTA · ÁRBOL + métrica)
**Tareas**
- Componente centrado abajo (≈ 87 % de la altura): fase activa en blanco y mono 700 (12 px, `letter-spacing .16em`), inactivas `#6b6b66`; barra de 200 px × 2 px con relleno amarillo que avanza durante `HOLD_MS`; debajo la métrica (`PHASE_METRIC`: `n=6 · e=7` / `n=6 · e=5` / `n=6 · h=3`) en 11 px.
- Se actualiza desde `onPhaseChange` y con el progreso del ciclo (exponer progreso desde el renderer o calcular en el componente).
- Mantener `role="img"` + `aria-label` dinámico del espécimen (`PHASE_DESCRIPTION`) y anunciar cambios de fase con `aria-live="polite"` sin ser ruidoso.
- Las fases pueden ser clicables para saltar a esa fase (opcional; si se hace, son `<button>` reales).
**Aceptación:** el indicador coincide con la fase visible en todo momento; accesible por teclado si es interactivo.

## T11 — Accesibilidad, contraste y fallbacks
**Tareas**
- Verificar contraste de todos los textos sobre las zonas con nodos (≥ 4.5:1; 3:1 para el título).
- Actualizar `StaticSpecimen` (SVG) al nuevo look (manchas con gradientes radiales sin trazo + `feGaussianBlur`, sin etiquetas) para `reducedMotion` y para fallo de `start()`.
- Orden de tabulación lógico: logo → enlaces → CTA → bloques; foco visible en todo.
- El canvas es decorativo para la tarea principal: `aria-hidden` en el canvas y la información equivalente en el `aria-label` del contenedor del espécimen, o bien `role="img"` con etiqueta; elegir una opción y no duplicar.
**Aceptación:** Lighthouse Accessibility ≥ 95 en la home; funciona sin ratón y sin JS de canvas (fallback visible).

## T12 — Rendimiento y responsive
**Tareas**
- Pausar en `document.hidden` y fuera de viewport (ya existe); comprobar que el hero de pantalla completa no mantiene el loop al hacer scroll hacia abajo.
- Presupuesto de rendimiento: sin tareas largas > 50 ms; coste del frame estable; sprites y patrones cacheados, sin crear gradientes por frame cuando se pueda evitar.
- Breakpoints: ≥1280 (referencia), 768–1279 (título más pequeño, nodos más pequeños, bloques apilados abajo), <768 (nav colapsado, título `~clamp`, solo 1 bloque informativo visible si no cabe, espécimen más contenido).
- Probar en Chrome, Safari (iOS incluido) y Firefox; en Safari verificar `mask-image`/`background-clip: text`.
**Aceptación:** sin desbordes ni solapes a 360, 768, 1024, 1440 y 1920 px de ancho; 60 fps en escritorio, ≥ 30 fps estables en un móvil medio.

## T13 — Limpieza, documentación y QA final
**Tareas**
- Borrar código y estilos huérfanos del hero anterior (botones «ABRIR LABORATORIO DE GRAFOS» / «VER MÉTODO», tabs del panel, leyenda, chips), tras confirmar con T0 que ya nada los usa.
- Actualizar `DESIGN.md` (sección Hero: acento, manchas de luz en nodos, dithering, reglas «sin paneles de cristal»).
- Capturas antes/después a 1440×900 y a móvil; comparar contra la referencia.
- Pruebas: render del componente (se monta/desmonta sin fugas: `destroy()` libera rAF, observers y listeners), `reducedMotion`, cambio de fase.
**Aceptación:** checklist de aceptación de T1–T12 cumplido; sin warnings en consola; sin fugas al navegar entre rutas.

---

## Definición de «hecho» global
- A 1440×900 la home se parece a la referencia: título dithered, espécimen de manchas de luz tenues detrás, CTA sutil arriba a la derecha, dos bloques de texto limpios, indicador de fase abajo.
- No hay paneles de cristal grandes, ni bordes gruesos, ni sombras fuertes en CTA y bloques; los nodos no son elementos principales ni llevan etiqueta.
- El texto siempre domina sobre el espécimen.
- Animación fluida, reactiva al mouse y desactivada con movimiento reducido.
- Todo el resto de la home (selector de laboratorios, matemáticas, método, repositorio) sigue funcionando igual.

## Fuera de alcance
- Rediseño de las secciones inferiores de la home.
- Cambios en el laboratorio de grafos o en otras rutas.
- WebGL, three.js u otras librerías 3D.
- Contenido definitivo del copy (los textos de los bloques son provisionales).
