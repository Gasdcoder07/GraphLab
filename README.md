<div align="center">

# DS/LAB

**Un laboratorio interactivo para ver cómo piensan las estructuras de datos.**

Construye un grafo, inserta en un AVL, provoca colisiones en una tabla hash o invierte una lista enlazada,
y observa cada paso del algoritmo en un canvas monocromo de estética _1-bit_ con tramado Bayer.

![React](https://img.shields.io/badge/React-19-000?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-000?style=flat-square&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-6-000?style=flat-square&logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-000?style=flat-square&logo=tailwindcss)
![Vitest](https://img.shields.io/badge/tests-Vitest-000?style=flat-square&logo=vitest)
![i18n](https://img.shields.io/badge/i18n-ES%20%7C%20EN-000?style=flat-square)

[Laboratorios](#laboratorios) · [Empezar](#empezar) · [Arquitectura](#arquitectura) · [Contribuir](#contribuir)

</div>

---

## Por qué DS/LAB

Los libros muestran el resultado de un algoritmo; DS/LAB muestra **el camino**. Cada operación se graba como una
traza de pasos que puedes reproducir, pausar y recorrer hacia atrás, con el estado de la estructura y sus
invariantes siempre visibles.

- **Paso a paso**: rotaciones de AVL y rojo-negro, sondeos en una tabla hash, punteros `prev / curr / next` al invertir una lista.
- **Análisis en vivo**: grados, componentes, bipartición, condición de Euler, altura, balance, factor de carga α…
- **Representaciones alternativas**: matrices de adyacencia e incidencia, vista en arreglo, notación textual.
- **Diseño propio**: sistema visual monocromo, sin color semántico; el estado se codifica con contraste, inversión, patrón y forma.
- **Bilingüe y accesible**: español e inglés, tema oscuro y claro «papel hueso», contraste AA y soporte de `prefers-reduced-motion`.

## Laboratorios

| # | Módulo | Ruta | Qué puedes hacer |
| :-: | --- | --- | --- |
| 01 | **GRAFO/LAB** · Grafos | `#/grafos` | Presets (simple, multigrafo, digrafo, Kₙ, Kₘ,ₙ, disconexo, Euler), edición directa en el canvas, matrices A y M, complemento Ḡ, recorrido BFS animado |
| 02 | **LISTA/LAB** · Listas enlazadas | `#/listas` | Listas simple, doble, circular y circular doble; insertar en cabeza, cola o posición; buscar, eliminar e invertir |
| 03 | **ÁRBOL/LAB** · Árboles | `#/arboles` | BST, AVL, heap binario, rojo-negro, B-tree y trie; inserción, eliminación y búsqueda con traza y rotaciones |
| 04 | **HASH/LAB** · Tablas hash | `#/hash` | Encadenamiento y direccionamiento abierto (lineal, cuadrático, doble hash), lápidas, factor de carga y rehash |

<details>
<summary>Detalle de GRAFO/LAB</summary>

- Edición en canvas: mover, añadir vértices, aristas y bucles, eliminar.
- Análisis estructural en tiempo real: orden `|V|`, tamaño `|E|`, suma de grados y lema del apretón de manos; conectividad y componentes; bipartición (V₁, V₂); grafo completo; condición de Euler; grados de entrada y salida en digrafos.
- Codificación visual: grado par con relleno sólido, grado impar con anillo de semitono, V₂ con relleno oscuro y borde punteado, aristas de Ḡ discontinuas, flechas en digrafos.
- Hover con resaltado de vecindad y pulso de recorrido en orden BFS.

</details>

## Empezar

Requisitos: **Node.js 20+** y npm.

```bash
git clone https://github.com/gasdcoder07/GraphLab.git
cd GraphLab
npm install
npm run dev        # http://localhost:5173
```

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo de Vite (expuesto en la red local) |
| `npm run build` | Comprobación de tipos (`tsc --noEmit`) + build de producción en `dist/` |
| `npm run preview` | Sirve el build de producción |
| `npm run test` | Ejecuta la suite de Vitest |
| `npx vitest run src/test/hash` | Ejecuta solo los tests de una carpeta |
| `npx vitest run -t "nombre"` | Ejecuta un test por nombre |

No hay linter configurado: `tsc` en modo estricto (`noUnusedLocals`, `noUnusedParameters`) es el control estático.

## Arquitectura

DS/LAB es una SPA de React 19 sin dependencias de UI ni de routing. La lógica de cada estructura es
**TypeScript puro e inmutable**, y el dibujo en canvas es **imperativo**, fuera de React.

```text
           ┌──────────────┐    acciones    ┌──────────────┐   OpResult + pasos   ┌──────────────┐
  UI  ───▶ │   reducer    │ ─────────────▶ │  lib/<lab>/  │ ───────────────────▶ │   renderer   │ ──▶ canvas
(React)    │  (state/)    │ ◀───────────── │ (lógica pura)│                      │ (imperativo) │
           └──────────────┘     modelo     └──────────────┘                      └──────────────┘
```

- **Routing** — `src/lib/router.ts` es un router por hash sin dependencias. `App.tsx` decide la página y el `document.title`.
- **Sesiones por encima del router** — `useGraphSession`, `useTreeSession`, `useListSession` y `useHashSession` viven en `App.tsx`, así el estado sobrevive al navegar entre la home y los labs.
- **Lógica pura con trazas** — cada operación clona el modelo y devuelve un `OpResult` con pasos; el último paso siempre coincide con `toView(model)`. Es lo que cubren los tests.
- **Renderers** — `canvasRenderer.ts`, `treeRenderer.ts`, `listRenderer.ts` y `hashRenderer.ts` dibujan el paso actual con interpolación. Los colores salen solo de los tokens `--canvas-*`.
- **i18n sin literales** — los componentes leen textos con `useT()`. `lib/` no conoce el idioma: emite objetos `Msg` que la UI formatea.

### Estructura

```text
src/
├─ App.tsx                 # rutas + sesiones de cada lab
├─ pages/                  # Home, GraphLab, ListLab, TreeLab, HashLab
├─ components/
│  ├─ home/                # hero, selector de laboratorio, bento
│  ├─ tree/ list/ hash/    # paneles y barras de operación de cada lab
│  ├─ ops/                 # primitivas compartidas de la barra de operaciones
│  └─ ui/                  # controles base
├─ lib/
│  ├─ analysis.ts · matrices.ts · traversal.ts   # grafos
│  ├─ trees/ lists/ hash/  # lógica pura de cada lab (ops, checks, analysis, seeds, layout…)
│  ├─ *Renderer.ts         # dibujo en canvas
│  ├─ dither.ts            # matriz Bayer 8×8
│  └─ router.ts · msg.ts
├─ state/                  # reducers y hooks de sesión
├─ i18n/
│  ├─ es/                  # fuente de verdad (Messages = typeof es)
│  └─ en/                  # tipado contra Messages: una clave faltante rompe tsc
├─ prefs/                  # tema e idioma (persistidos en localStorage)
├─ styles/                 # tokens.css (fuente de verdad), tailwind.css, base.css, ui.ts
└─ test/                   # Vitest: grafos, trees/, lists/, hash/, i18n, router…
```

### Stack

| Capa | Herramientas |
| --- | --- |
| UI | React 19, TypeScript (strict) |
| Build | Vite 6 |
| Estilos | Tailwind CSS v4 (`@tailwindcss/vite`) sobre tokens propios en `tokens.css` |
| Animación | GSAP (home) y canvas 2D con tween propio (labs) |
| Tests | Vitest (entorno `node`) |
| Tipografía | Anton, Space Grotesk y JetBrains Mono, servidas en local con Fontsource |

## Sistema de diseño

La especificación normativa vive en [`DESIGN.md`](DESIGN.md). En resumen:

- **Rampa monocroma estricta**: nada de rojo/verde para válido/inválido. La inversión marca lo activo.
- Bordes de 1px, radio ≤ 3px, sombras duras desplazadas.
- Monoespaciada para datos y etiquetas; fuente display para títulos.
- Tokens en `src/styles/tokens.css`; Tailwind solo los alias. Ojo: `--spacing: 1px`, así que `p-13` son 13px.
- Notación matemática consistente: `|V|`, `|E|`, `deg(v)`, `Kₙ`, `Kₘ,ₙ`, `Ḡ`, `V₁`, `V₂`.

## Contribuir

1. Lee [`DESIGN.md`](DESIGN.md) antes de tocar la interfaz y [`CLAUDE.md`](CLAUDE.md) para el mapa del código.
2. Mantén la lógica en `src/lib/` libre de React y de idioma, y cúbrela con tests en `src/test/`.
3. Añade cada texto nuevo en `src/i18n/es/` **y** en `src/i18n/en/`.
4. Antes de abrir un PR: `npm run test && npm run build`.

**Añadir un laboratorio nuevo**: crea `lib/<lab>/` siguiendo el patrón de `lib/lists/` (`types`, `trace`, `ops`, `checks`, `analysis`, `seeds`, `layout`), un renderer, un reducer con su hook de sesión, la página en `pages/`, la ruta en `router.ts` y su entrada en `src/data/labs.ts`.

---

<div align="center">
<sub><code>main.html</code> en la raíz es el prototipo original de un solo archivo; se conserva solo como referencia.</sub>
</div>
