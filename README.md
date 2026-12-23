<div align="center">

# DS/LAB

**Un laboratorio interactivo para ver cómo piensan las estructuras de datos.**

Un temario de siete temas, de los fundamentos a los grafos, con lecciones que abren el laboratorio preparado:
construye un grafo, inserta en un AVL, provoca colisiones en una tabla hash o invierte una lista enlazada,
y observa cada paso del algoritmo en un canvas monocromo de estética _1-bit_ con tramado Bayer.

![React](https://img.shields.io/badge/React-19-000?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-000?style=flat-square&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-6-000?style=flat-square&logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-000?style=flat-square&logo=tailwindcss)
![Vitest](https://img.shields.io/badge/tests-Vitest-000?style=flat-square&logo=vitest)
![i18n](https://img.shields.io/badge/i18n-ES%20%7C%20EN-000?style=flat-square)

[Temario](#temario-y-lecciones) · [Laboratorios](#laboratorios) · [Empezar](#empezar) · [Arquitectura](#arquitectura) · [Contribuir](#contribuir)

</div>

---

## Por qué DS/LAB

Los libros muestran el resultado de un algoritmo; DS/LAB muestra **el camino**. Cada operación se graba como una
traza de pasos que puedes reproducir, pausar y recorrer hacia atrás, con el estado de la estructura y sus
invariantes siempre visibles.

- **Paso a paso**: rotaciones de AVL y rojo-negro, sondeos en una tabla hash, punteros `prev / curr / next` al invertir una lista, sift-down de un heap, BFS y DFS con su cola o su pila.
- **Lecciones**: teoría breve junto al laboratorio precargado con la operación sugerida, lista para ejecutar.
- **Análisis en vivo**: grados, componentes, bipartición, condición de Euler, altura, balance, factor de carga α…
- **Representaciones alternativas**: matrices de adyacencia e incidencia, lista de adyacencia, vista en arreglo, notación textual.
- **Diseño propio**: sistema visual monocromo, sin color semántico; el estado se codifica con contraste, inversión, patrón y forma.
- **Bilingüe y accesible**: español e inglés, tema oscuro y claro «papel hueso», contraste AA y soporte de `prefers-reduced-motion`.

## Temario y lecciones

El contenido sigue un temario de siete temas (`TEMARIO.md`). Cada tema tiene su página (`#/<tema>`) con objetivos,
prerrequisitos y lecciones; cada lección (`#/<tema>/<lección>`) muestra la teoría junto al laboratorio precargado
(variante, semilla y operación sugerida, sin ejecutar) o, si es solo teoría, una página de lectura.

| Tema | Ruta | Lecciones | Laboratorio |
| :-: | --- | :-: | --- |
| 01 · Fundamentos | `#/fundamentos` | 5 | — (1.4 abre PILA/LAB) |
| 02 · Listas enlazadas | `#/listas` | 7 | LISTA/LAB |
| 03 · Pilas y colas | `#/pilas-colas` | 6 | PILA/LAB |
| 04 · Tablas hash | `#/hash` | 7 | HASH/LAB |
| 05 · Árboles | `#/arboles` | 9 | ÁRBOL/LAB |
| 06 · Heaps | `#/heaps` | 6 | HEAP/LAB |
| 07 · Grafos | `#/grafos` | 8 | GRAFO/LAB |

Una lección crea su propia sesión: el laboratorio libre (`#/<tema>/lab`) conserva su estado.

## Laboratorios

| Módulo | Ruta | Qué puedes hacer |
| --- | --- | --- |
| **GRAFO/LAB** · Grafos | `#/grafos/lab` | Presets (simple, multigrafo, digrafo, Kₙ, Kₘ,ₙ, disconexo, Euler), edición directa en el canvas, matrices A y M y lista de adyacencia, complemento Ḡ, BFS y DFS paso a paso |
| **LISTA/LAB** · Listas enlazadas | `#/listas/lab` | Listas simple, doble, circular y circular doble; insertar en cabeza, cola o posición; buscar, eliminar e invertir |
| **PILA/LAB** · Pilas y colas | `#/pilas-colas/lab` | Pila y cola sobre lista o arreglo (crecimiento ×2, cola circular), deque; push, pop, enqueue, dequeue |
| **HASH/LAB** · Tablas hash | `#/hash/lab` | Encadenamiento y direccionamiento abierto (lineal, cuadrático, doble hash), lápidas, factor de carga y rehash |
| **ÁRBOL/LAB** · Árboles | `#/arboles/lab` | BST, AVL, rojo-negro, B-tree y trie; inserción, eliminación y búsqueda con traza y rotaciones |
| **HEAP/LAB** · Heaps | `#/heaps/lab` | Min-heap y max-heap con el árbol y el arreglo sincronizados; insertar, extraer, construir (Floyd) y heapsort |

<details>
<summary>Detalle de GRAFO/LAB</summary>

- Edición en canvas: mover, añadir vértices, aristas y bucles, eliminar.
- Análisis estructural en tiempo real: orden `|V|`, tamaño `|E|`, suma de grados y lema del apretón de manos; conectividad y componentes; bipartición (V₁, V₂); grafo completo; condición de Euler; grados de entrada y salida en digrafos.
- Codificación visual: grado par con relleno sólido, grado impar con anillo de semitono, V₂ con relleno oscuro y borde punteado, aristas de Ḡ discontinuas, flechas en digrafos.
- Hover con resaltado de vecindad y pulso de recorrido en orden BFS.
- Recorridos BFS y DFS con traza: cola o pila visible, distancias `d(v)` o tiempos `d/f`, árbol de recorrido.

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

- **Routing** — `src/lib/router.ts` es un router por hash sin dependencias, guiado por el temario de `src/data/curriculum.ts` (temas, lecciones y el estado que precarga cada una). `App.tsx` decide la página y el `document.title`.
- **Sesiones por encima del router** — las sesiones de los laboratorios libres (`use<Lab>Session`) viven en `App.tsx`, así el estado sobrevive al navegar entre la home, los temas y los labs. Cada lección monta su propia sesión con `LOAD_LESSON`.
- **Lógica pura con trazas** — cada operación clona el modelo y devuelve un `OpResult` con pasos; el último paso siempre coincide con `toView(model)`. Es lo que cubren los tests.
- **Renderers** — `canvasRenderer.ts`, `treeRenderer.ts` (también el heap), `listRenderer.ts` y `hashRenderer.ts` dibujan el paso actual con interpolación. Los colores salen solo de los tokens `--canvas-*`.
- **i18n sin literales** — los componentes leen textos con `useT()`. `lib/` no conoce el idioma: emite objetos `Msg` que la UI formatea.

### Estructura

```text
src/
├─ App.tsx                 # rutas + sesiones de cada lab
├─ data/curriculum.ts      # temario: temas, lecciones y estado precargado
├─ pages/                  # Home, TopicPage, LessonView y una página por laboratorio
├─ components/
│  ├─ home/                # hero, mapa de temas, bento
│  ├─ lesson/              # teoría y navegación de las lecciones
│  ├─ tree/ list/ hash/ heap/ stack/   # paneles y barras de operación de cada lab
│  ├─ ops/                 # primitivas compartidas de la barra de operaciones
│  └─ ui/                  # controles base
├─ lib/
│  ├─ analysis.ts · matrices.ts · graphSearch.ts · traversal.ts   # grafos
│  ├─ trees/ lists/ hash/ heaps/ stacks/   # lógica pura de cada lab (ops, checks, analysis, seeds, layout…)
│  ├─ *Renderer.ts         # dibujo en canvas
│  ├─ dither.ts            # matriz Bayer 8×8
│  └─ router.ts · msg.ts
├─ state/                  # reducers y hooks de sesión
├─ i18n/
│  ├─ es/                  # fuente de verdad (Messages = typeof es), teoría en lessons.ts
│  └─ en/                  # tipado contra Messages: una clave faltante rompe tsc
├─ prefs/                  # tema e idioma (persistidos en localStorage)
├─ styles/                 # tokens.css (fuente de verdad), tailwind.css, base.css, ui.ts
└─ test/                   # Vitest: grafos, trees/, lists/, hash/, heaps/, stacks/, lecciones, i18n, router…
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

**Añadir un laboratorio nuevo**: crea `lib/<lab>/` siguiendo el patrón de `lib/lists/` (`types`, `trace`, `ops`, `checks`, `analysis`, `seeds`, `layout`), un renderer, un reducer con `LOAD_LESSON` y su hook de sesión, la página en `pages/` (con el prop `lesson` para el modo lección), el `LabKind` y el tema en `src/data/curriculum.ts` y la ficha en `t.labs`.

**Añadir una lección**: su entrada en `CURRICULUM` (con el estado que precarga), título y resumen en `i18n/{es,en}/curriculum.ts` y la teoría en `i18n/{es,en}/lessons.ts` con la misma estructura en los dos idiomas; `src/test/lessons.test.ts` lo comprueba.

---

<div align="center">
<sub><code>main.html</code> en la raíz es el prototipo original de un solo archivo; se conserva solo como referencia.</sub>
</div>
