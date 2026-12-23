# Accesibilidad · contraste de lectura

Auditoría de contraste de temas, lecciones y laboratorios (diciembre 2026). Complementa DESIGN.md (principio 1 «El texto domina», Parte IX). El test `src/test/contrast.test.ts` fija los mínimos de este documento: si un cambio de tokens los rompe, falla `npm run test`.

## Criterio

- **AA en todo el sitio** (WCAG 1.4.3): texto normal ≥ 4.5:1; texto display ≥ 24px ≥ 3:1.
- **AAA en la teoría** (WCAG 1.4.6): ≥ 7:1 para el texto que se lee de corrido: lead, párrafos, código, tablas, «Prueba esto», títulos de sección y resúmenes de lección de la página de tema.
- **Gráficos con significado** (WCAG 1.4.11): ≥ 3:1 frente a su fondo (trazos del lienzo que codifican estado o relación).
- **Exentos**: controles deshabilitados (`disabled:opacity-35`, 2.1–3.0:1; cada uno lleva `title` con causa y arreglo), elementos decorativos (`aria-hidden`: lava, retícula, flechas de acento junto a texto), y el degradado del titular (display grande, siempre ≥ 3:1).

## Método

Ratios WCAG 2.x (luminancia relativa sRGB) con el alfa compuesto sobre la superficie real, en ambos temas:

| Superficie | Composición |
|---|---|
| página | `--hero-ink` (con `--hero-bg` arriba y `--lab-lava` en los labs) |
| tarjeta | `--hero-block-bg` sobre página |
| fila | `--hero-block-bg-hover` sobre tarjeta (lecciones, stats, prerrequisitos) |
| fila activa | `--hero-block-bg-active` sobre tarjeta (lección actual, variante/preset activos, `Badge` ok) — **peor caso** |
| inset | `--hero-inset` sobre tarjeta (código, tablas, notas) |
| píldora | `--hero-cta-bg` sobre página |
| lienzo | `--canvas-surface` |

## Ratios: antes → después (peor superficie)

| Token | Oscuro | Claro |
|---|---|---|
| `--hero-text` | 13.96 | 12.70 |
| `--hero-text-secondary` (cuerpo de teoría) | 8.27 | 7.16 |
| `--hero-text-tertiary` | 6.61 | 5.91 |
| `--hero-text-muted` | 5.52 | 4.83 → **5.57** (`#645b4e → #5a5246`) |
| `--hero-text-faint` | 4.50 → **4.89** (`#8a8a84 → #909089`) | **4.34 ✗** → **4.92** (`#6b6255 → #625a4d`) |
| `--hero-accent` | AA ✓ con margen (`#f3eee4`, = `--bg` claro) | AA ✓ con margen (`#050505`, = `--bg` oscuro); antes ámbar `#f0b43c` / `#7a4c00` |
| `--canvas-label` (texto) | 7.01 | 5.24 |
| `--canvas-fg-dim` (texto) | 5.74 | 5.05 |
| `--canvas-rule` (trazo) | **2.90 ✗** → **3.46** (α 0.7 → 0.8) | **2.37 ✗** → **3.39** (α 0.6 → 0.8) |
| `--canvas-edge-faint` (trazo) | 3.76 | **2.32 ✗** → **3.22** (α 0.38 → 0.5) |

La jerarquía se conserva en los dos temas: secondary > tertiary > muted > faint (también en el test). El degradado del titular es hueso → `#bfb4a2` en oscuro y `#2a251e` → negro en claro: display grande, muy por encima de 3:1.

## Hallazgos por página

### Inicio (`#/`)
- Texto del hero y bloques sobre `--hero-bg`: AA con margen. Índice del tema seleccionado en `LabSelector` (acento 11px sobre fila activa): fallaba en claro (4.19), resuelto con el acento nuevo. Hoy ese índice va en acento invertido (`--hero-ink` sobre `--hero-accent`): 17.63 oscuro / 18.91 claro (test `índice invertido`).

### Página de tema (`#/<tema>`, `TopicPage.tsx`)
- Índice de la lección actual en acento 11px sobre fila activa: **4.19 en claro ✗** → 5.32; ahora invertido (17.63 / 18.91).
- Resúmenes de lección (`text-hero-tertiary`, 13px, lectura): 5.91 claro / 6.61 oscuro, por debajo de AAA → pasan a `text-hero-secondary` (≥ 7.16 / 8.27).
- `CHIP` (`LAB`, `PRÓXIMA`, 10px `muted`), notas mono `muted`, `StatusPill`: AA ✓.
- Menú de temarios (`NavMenu`): índice actual en acento sobre fila activa, mismo fallo y misma corrección.
- Bloque «siguiente» del paginador (también en el de lecciones): texto `--hero-text` / `faint` sobre `--hero-block-bg-hover`/`-active` (cubierto por los casos de filas). Flecha en círculo invertido: mismo par que el índice invertido (17.63 / 18.91). El brillo del filo es decorativo; con movimiento reducido queda quieto.

### Lección teórica (`#/<tema>/<lección>` sin lab, `LessonView.tsx`) y columna de teoría en los labs (`LessonContent.tsx`)
- Lead (`text-hero-text`) y párrafos (`heroBody` = secondary): AAA ✓ (≥ 8.54 claro sobre tarjeta).
- Código (`text-hero-text` sobre inset): AAA ✓ (≥ 13.56).
- Títulos de sección `h4` (`text-hero-faint`, 11px): 5.19 claro, AAA ✗ → `text-hero-secondary` (8.54 / 10.21).
- Cabeceras de tabla (`faint` sobre inset): 4.64 claro / 5.77 oscuro → `text-hero-secondary` (7.65 / 10.60). Celdas y cabeceras de fila ya cumplían AAA.
- «Prueba esto»: texto secondary ✓; numeración `faint` y nota del lab (`muted`) son metadatos, AA ✓.

### Laboratorios (GRAFO, LISTA, ÁRBOL, HASH, HEAP, PILA)
- Cromo (tarjetas sobre lava): `faint` ≥ 4.73, AA ✓ en los dos temas.
- `Badge` `ok` (etiqueta `faint` 10px sobre fila activa): **4.34 en claro ✗** → 4.92.
- Acento sobre fila activa en el preset activo (`PresetPanel`, GRAFO/LAB) y en la variante activa (`VariantPanel`, `ListVariantPanel`, `HeapVariantPanel`, `StackVariantPanel`): **4.19 en claro ✗** → 5.32.
- Stats de `AnalysisPanel`/`HashAnalysisPanel` (`faint` 10px sobre fila): 4.62 claro, al límite → 5.19.
- Lienzo:
  - HASH/LAB: borde de cubeta vacía (`--canvas-rule`) y guía discontinua de la clave entrante (`--canvas-edge-faint`) < 3:1 → corregidos.
  - ÁRBOL/LAB y GRAFO/LAB: marco de etiquetas de arista/peso (`--canvas-rule`) < 3:1 → corregido.
  - LISTA/LAB y PILA/LAB: guías de las etiquetas `head`/`tail`/`top`/`front`/`rear` (`--canvas-edge-faint`) 2.32 en claro → 3.22.
  - Textos del lienzo (`label`, `fg-dim`, claves sobre esfera) ≥ 5.05 ✓.

## Pendiente (legibilidad por tamaño, no contraste)

No se ha tocado; queda como riesgo para una pasada de tipografía:

- `hashRenderer`: suelos de fuente de 7–8px al escalar (`Math.max(7, …)`) en tablas grandes.
- `canvasRenderer`: peso de arista a 9px.
- DOM a 10px en mayúsculas mono: `StatusPill`, `Badge`, `AnalysisPanel`, `ArrayStrip`, cabeceras de `HeapLab`. Cumplen contraste, pero 10px es el mínimo práctico; no bajar de ahí.
- Deshabilitados al 35 %: exentos, pero en claro quedan en 2.1:1; si se quiere que el texto de un control deshabilitado se lea, subir a `opacity-50`.
