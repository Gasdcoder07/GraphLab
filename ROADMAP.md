# DS/LAB — Roadmap del rework por temas

Objetivo: pasar de «cuatro laboratorios sueltos» a un **currículo por temas** (ver `TEMARIO.md`). Cada tema es una sección con página propia, lecciones (teoría + lab guiado) y laboratorio libre.

Reglas transversales:

- Cada fase cierra con `npm run build` y `npm run test` en verde; la verificación visual la hace el autor (sin levantar el dev server desde el agente).
- Todo texto visible va en `src/i18n/es` (fuente) y `src/i18n/en`; `lib/` sigue sin idioma.
- Cualquier cambio de UI actualiza `DESIGN.md` antes del código; `CLAUDE.md` se actualiza al cerrar cada fase.
- Los labs existentes siguen funcionando en cada fase (sin regresiones en rutas actuales).

---

## Fase 0 — Modelo de contenido y rutas ✓

> Hecha: `data/curriculum.ts`, `i18n/{es,en}/curriculum.ts`, router con rutas de tema/lab/lección y bandera `TOPIC_PAGES_ENABLED` (se activa en la Fase 1). `data/labs.ts` se mantiene para el orden de la home y toma sus hrefs del router; se elimina en la Fase 1.

**Meta**: el temario existe como datos tipados y el router entiende las rutas nuevas, sin cambiar todavía la UI.

- `src/data/curriculum.ts`: `TopicId`, `LessonId`, `Topic { id, index, prereqs, labRoute?, lessons }`, `Lesson { id, labState? }`.
- `src/i18n/{es,en}/curriculum.ts`: títulos, objetivos y resúmenes de temas y lecciones.
- `lib/router.ts`: rutas `#/<tema>`, `#/<tema>/lab`, `#/<tema>/<lección>`; alias para las rutas actuales (`#/grafos` sigue llevando al lab hasta la Fase 1).
- `data/labs.ts` pasa a derivarse de `curriculum.ts` (o se elimina).
- Tests: parseo de rutas, integridad del currículo (ids únicos, prerrequisitos existentes, sin ciclos).

**Cierre**: build y tests en verde; la app se ve igual que hoy.

## Fase 1 — Página de tema y nueva navegación ✓

> Hecha: `DESIGN.md` Parte XI, `pages/TopicPage.tsx` (cabecera, lecciones, objetivos, prerrequisitos, ficha del lab y paginador), `#/<tema>` → página y `#/<tema>/lab` → laboratorio (bandera `TOPIC_PAGES_ENABLED` retirada), home con el mapa de los siete temas, menú del temario (tema + `LAB`) y vuelta del lab a su tema. `data/labs.ts` eliminado: la ficha de cada lab vive en `t.labs` (tipada por `LabTopicId`). Las rutas de lección abren el tema con la lección resaltada hasta la Fase 2.

**Meta**: cada tema con lab existente (02, 04, 05, 07) tiene su página.

- `DESIGN.md` Parte XI: página de tema en registro hero (cabecera, objetivos, prerrequisitos, índice de lecciones, CTA al lab).
- `pages/TopicPage.tsx` genérica sobre `curriculum.ts`.
- `#/<tema>` muestra la página del tema y `#/<tema>/lab` el laboratorio.
- Home: `LabSelector`/`BentoGrid` muestran el mapa de temas con su estado (`activo`, `en diseño`).
- `NavMenu`: agrupado por tema (tema → lab, lecciones).
- Temas sin contenido (01, 03, 06) aparecen con estado `en diseño`.

**Cierre**: navegación completa home → tema → lab → tema sin perder la sesión.

## Fase 2 — Lecciones con lab guiado ✓

> Hecha: `DESIGN.md` XI.6 (vista de lección con laboratorio y de solo teoría), `LessonLab` con argumentos (`value`, `index` en listas) y `LOAD_LESSON` en los cuatro reducers; `use*Session(lesson?)` aceptan el estado inicial. **Decisión de sesión**: cada lección crea su propia sesión (montada por ruta) y la del laboratorio libre se conserva intacta. Teoría en `i18n/{es,en}/lessons.ts`; la vista de lección con laboratorio existe solo en LISTA/LAB (`LESSON_VIEW_LABS`); para árbol, hash y grafo falta el prop `lesson` en su página, que se añade cuando llegue su teoría (Fase 6). Las lecciones sin vista siguen abriendo el tema con la fila resaltada. Tests en `src/test/lessons.test.ts`.

**Meta**: una lección muestra teoría y el lab precargado.

- `DESIGN.md` XI: vista de lección (teoría a un lado, lab en el centro, navegación anterior/siguiente).
- Formato de `labState` por lab (variante, semilla, operación, valor) y acción `LOAD_LESSON` en cada reducer (`list`, `tree`, `hash`, `graph`).
- Las sesiones `use*Session` aceptan un estado inicial; volver al lab libre conserva o restablece la sesión (decidir en esta fase).
- Contenido piloto: lecciones completas del tema 02 (Listas) en ES y EN.

**Cierre**: las lecciones 2.1–2.7 funcionan de punta a punta; tests de `LOAD_LESSON`.

## Fase 3 — HEAP/LAB como tema propio ✓

> Hecha: `DESIGN.md` Parte XII, `lib/heaps/` (`items` + `heapSize` con zona ordenada; `insert`, `extract`, `build` de Floyd y `sort` con traza), `pages/HeapLab.tsx` con el árbol y la tira del arreglo sincronizados (`components/array/ArrayStrip.tsx`, compartida con PILA/LAB). ÁRBOL/LAB sin heap (`lib/trees/heap.ts` eliminado; `TreeRenderer` acepta la variante `heap`). Lecciones 6.1–6.6 en ES y EN con vista de lección. Tests en `src/test/heaps/`.

**Meta**: heap sale de ÁRBOL/LAB.

- `DESIGN.md` Parte XII: HEAP/LAB (árbol + arreglo sincronizados).
- Mover `lib/trees/heap.ts` → `lib/heaps/` siguiendo el patrón `types/trace/ops/checks/analysis/seeds/layout`.
- Operaciones nuevas: `build` (heapify) y `sort` (heapsort), con traza.
- Retirar la variante heap de ÁRBOL/LAB (registro, i18n, tests).
- Lecciones 6.1–6.6.

**Cierre**: tests de heap migrados y ampliados; ÁRBOL/LAB sin heap.

## Fase 4 — PILA/LAB (pilas y colas) ✓

> Hecha: `DESIGN.md` Parte XIII, `lib/stacks/` (variantes sobre lista delegan en `lib/lists/`, con `removeTail` O(1) en la lista doble; arreglo con crecimiento ×2 y cola circular módulo m), `pages/StackLab.tsx` con `ListStage` (alias `top`/`front`/`rear`) o `ArrayStage`. Lecciones 3.1–3.6 en ES y EN con vista de lección. Tests en `src/test/stacks/` y `src/test/lessons.test.ts`.

**Meta**: tema 03 con laboratorio.

- `DESIGN.md` Parte XIII: PILA/LAB.
- `lib/stacks/` reutilizando `lib/lists/` (versión sobre lista) y un modelo de arreglo (pila con tope, cola circular).
- Variantes: pila (lista, arreglo), cola (lista, circular), deque.
- Lecciones 3.1–3.6.

**Cierre**: lab funcional con tests y lecciones enlazadas.

## Fase 5 — Fundamentos y operaciones de grafos ✓

> Hecha: `DESIGN.md` VI.6 y VI.11. `lib/graphSearch.ts` (lista de adyacencia, `bfsTrace`, `dfsTrace` con pasos instantánea: frontera, descubiertos, terminados, árbol, `d(v)` y `f(v)`), `GraphState.search` con `RUN_SEARCH` y acciones de paso (la traza se descarta al cambiar la estructura), `components/SearchPanel.tsx` con `StepControls` y codificación del recorrido en `GraphRenderer`; pestaña `L · Lista` en el modal de representaciones. Tema 01 con teoría de 1.1–1.5 en ES y EN y estado `activo` sin laboratorio propio: **decisión** — no hace falta un lab de arreglo; 1.3 es solo teoría y 1.4 precarga la pila sobre arreglo de PILA/LAB (crecimiento ×2). `LessonLab` pierde la variante `array`. La teoría de 7.x (y el modo lección de GRAFO/LAB, que la usará con `op: bfs/dfs`) queda para la Fase 6. Tests en `src/test/graphSearch.test.ts`, `curriculum.test.ts` y `lessons.test.ts`.

**Meta**: cerrar los huecos restantes del temario.

- Tema 01: lecciones de teoría; lab ligero de arreglo (estático/dinámico) solo si las lecciones 1.3–1.4 lo necesitan.
- Tema 07: BFS y DFS con traza paso a paso (reutilizando `StepControls`) y la pestaña de lista de adyacencia.

**Cierre**: todos los temas con estado `activo`.

## Fase 6 — Contenido completo y pulido ✓

> Hecha: teoría de los temas 04 (4.1–4.7), 05 (5.1–5.9) y 07 (7.1–7.8) en ES y EN; con ella, las 48 lecciones del temario tienen vista. Modo lección (prop `lesson`, `LessonPanel`) en `TreeLab`, `HashLab` y `GraphLab`; `LESSON_VIEW_LABS` cubre los seis laboratorios. `LessonLab` gana `value` (hash) y `key` (árbol, texto del campo) y las barras de árbol y hash aceptan `initialOp`. La cabecera de GRAFO/LAB pasa a componerse sobre `LabHeader`. **Decisión**: los ejemplos de la teoría usan los datos reales de las semillas y presets, y `src/test/lessons.test.ts` comprueba cada número citado (y que cada operación sugerida se ejecuta sin aviso). Revisión: la vista de lección hereda el respeto a `prefers-reduced-motion` de cada laboratorio (toggle `Animar`, reproducción de BFS/DFS y CSS global); los controles deshabilitados conservan su `title`. README reescrito (temario, seis laboratorios, cómo añadir lecciones); `CLAUDE.md` al día.

- Teoría de todas las lecciones en ES y EN; modo lección (prop `lesson`, `LESSON_VIEW_LABS`) en ÁRBOL/LAB, HASH/LAB y GRAFO/LAB.
- Revisión de microcopy, accesibilidad y `prefers-reduced-motion` en las vistas nuevas.
- README y `CLAUDE.md` al día.

## Fase 7 — Evaluaciones por tema (en curso)

> Parte teórica, primer corte: `lib/quiz/` (bancos, muestreo con semilla, corrección, progreso en `localStorage`), ruta `#/<tema>/evaluacion`, `pages/EvalPage.tsx` y acceso desde la página del tema y la última lección (`DESIGN.md` Parte XIV), bloqueada hasta ver todas las lecciones del tema (`lib/lessonProgress.ts`). Bancos de los temas 04 (Tablas hash) y 05 (Árboles) en ES y EN. Tests en `src/test/quiz/`.

**Meta**: cerrar cada tema con una evaluación teórica y otra práctica, sin backend.

- Teórica: bancos de los temas 01, 02, 03, 06 y 07 con el mismo patrón (opción múltiple, verdadero/falso y paramétricas resueltas con `lib/`).
- Práctica (sobre los laboratorios): por diseñar; reutilizará la ruta y el almacenamiento de progreso.

---

## Decisiones abiertas

- Progreso en `localStorage`: **decidido** para las evaluaciones (`dslab.evals`, mejor nota e intentos por tema). Lecciones vistas: **decidido**, `dslab.lessons`; la evaluación de un tema exige haberlas visto todas.
- Ejercicios autoevaluables: **decidido**, Fase 7. Sin backend, son autoevaluación: el banco viaja en el cliente.
- Rutas en español (`#/listas`) o en inglés: se mantienen en español, con alias en inglés como hoy.
