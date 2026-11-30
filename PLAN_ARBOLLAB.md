# Plan — ÁRBOL/LAB (laboratorio de árboles y variantes)

## Contexto

DS/LAB solo tiene un módulo activo (GRAFO/LAB). `src/data/labs.ts` lista `bst` en estado `design`. Se quiere un segundo laboratorio, **ÁRBOL/LAB**, que replique la arquitectura y los módulos del de grafos (`pages/GraphLab.tsx`: cabecera, panel de familias + definición formal, toolbar, lienzo canvas, panel de análisis, modal de representaciones, footer) pero orientado a **estructuras de datos** guiadas por operaciones, con **ejecución paso a paso**.

Decisiones tomadas con el usuario:
- Variantes: **BST, AVL, Heap binario, Rojo‑negro, B‑tree, Trie**.
- Solo estructuras de datos (sin árbol libre / árbol generador; nada de dibujo libre).
- Cada operación genera una **traza de pasos** navegable (anterior / siguiente / reproducir).

Restricciones vigentes: no arrancar dev server (solo `npm run test` y `npm run build`); la home no se acopla a la lógica del lab (memoria `home-selector-sin-navegacion`) → el lab se accede por `#/arboles` y la activación en la home queda para cuando el usuario lo pida.

## Mapeo de módulos GRAFO/LAB → ÁRBOL/LAB

| GRAFO/LAB | ÁRBOL/LAB |
|---|---|
| `Header` (toggles Dirigido/Grados/Ḡ) | `LabHeader` genérico + toggles `Claves`/`Índices`, `Altura`/`bf`, `Animar` |
| `PresetPanel` `01 / Familias` + definición formal + sliders | `VariantPanel` `01 / Variantes` (6 filas) + definición formal + **semillas** (secuencia ordenada, aleatoria, ejemplo canónico) con slider `n` y, según variante, `min/max` (heap) u orden `t` (B‑tree) |
| `Toolbar` (modos Mover/Vértice/Arista/Eliminar) | `OperationBar`: campo de clave + `Insertar` / `Buscar` / `Eliminar` (heap: `Insertar` / `Extraer raíz`; trie: palabra) + `Deshacer`, `Representaciones`, `Limpiar` |
| `GraphStage` + `canvasRenderer` | `TreeStage` + `treeRenderer` (layout automático, tween entre pasos, sin drag) + `StepControls` debajo (|◀ ◀ ▶/❚❚ ▶ ▶|, contador `paso k/n`, chip con el mensaje del paso) |
| `AnalysisPanel` `02 / Análisis` | `TreeAnalysisPanel`: stats `|V|`, `h`, `hojas`; inset con cota `⌊log₂ n⌋ ≤ h ≤ n − 1`; badges de invariante por variante (BST ordenado, AVL `|bf| ≤ 1`, heap, RB 5 propiedades, B‑tree ocupación, trie prefijos); pie con comparaciones de la última operación y rotaciones/intercambios/divisiones |
| `MatrixModal` `03 / Matrices` | `RepresentationModal` `03 / Representaciones`: pestañas `Recorridos` (in/pre/post/niveles, resaltando el paso actual), `Arreglo` (heap y vista implícita de árboles binarios), `Paréntesis` |
| Footer `nV / mE`, modo, dirección | Footer `ÁRBOL/LAB`, `n claves`, `h`, variante, `paso k/n` |

## Arquitectura

### 1. Lógica pura — `src/lib/trees/` (sin React, cubierta por tests)

- `types.ts`
  - `TreeVariant = 'bst' | 'avl' | 'heap' | 'rb' | 'btree' | 'trie'`.
  - `TreeView` — forma normalizada que consume el renderer y el layout, común a todas las variantes:
    `{ rootId: number | null; nodes: Record<number, ViewNode> }`, con `ViewNode = { id; keys: string[]; children: (number | null)[]; edgeLabels?: string[]; mark?: 'red' | 'black' | 'terminal'; badge?: string }`. Binarios usan `keys.length === 1` y `children` de largo 2 (nulls = hijos vacíos); B‑tree usa varias claves; trie usa `edgeLabels` y `mark: 'terminal'`.
  - `TraceStep = { kind: 'compare' | 'descend' | 'place' | 'found' | 'notFound' | 'remove' | 'successor' | 'rotate' | 'swap' | 'recolor' | 'split' | 'merge' | 'borrow' | 'done'; message: string; view: TreeView; focus: number[]; path: number[]; pivot?: number }`.
  - `OpResult<M> = { model: M; steps: TraceStep[]; stats: { comparisons; rotations; swaps; splits } }`.
  - `TreeAlgorithm<M>` = `{ empty(params): M; insert(m, key): OpResult<M>; remove(m, key): OpResult<M>; search(m, key): OpResult<M>; toView(m): TreeView; check(m): InvariantReport }`.
- Una implementación por variante, **inmutable** (cada operación devuelve modelo nuevo; facilita deshacer y snapshots por paso): `bst.ts`, `avl.ts` (reutiliza descenso BST + rotaciones LL/RR/LR/RL con paso `rotate`), `heap.ts` (arreglo; sift‑up/sift‑down con pasos `swap`; `toView` deriva hijos `2i+1`, `2i+2`), `redBlack.ts` (inserción y borrado con recoloreo/rotaciones; LLRB **no**, RB clásico de CLRS para que las 5 propiedades sean las que se enseñan), `bTree.ts` (orden mínimo `t`, split proactivo en inserción, borrow/merge en borrado), `trie.ts` (insertar/buscar/eliminar palabra, poda de ramas).
- `registry.ts` — `TREE_ALGORITHMS: Record<TreeVariant, TreeAlgorithm<any>>`.
- `layout.ts` — layout ordenado (tidy tree) normalizado a `[0,1]²`: binarios por posición inorden (los nulls reservan hueco para que la forma sea fiel), n‑arios con centrado sobre hijos y ancho por número de claves. Coordenadas normalizadas ⇒ no hace falta `RESIZE_GRAPH`: el renderer escala al tamaño del canvas.
- `analysis.ts` — `analyzeTree(view, variant)`: `n`, altura, hojas, nodos internos, nivel máximo, `isBalanced`, recorridos (`inorder`, `preorder`, `postorder`, `levelOrder`), cota de altura; `check()` de cada algoritmo aporta el informe de invariantes.
- `seeds.ts` — definiciones por variante (nombre, badge, título, descripción, fórmula — mismo formato que `PresetDefinition` en `src/data/presets.ts`) y generadores deterministas de claves (PRNG con semilla, no `Math.random`, para que los tests sean reproducibles).

### 2. Render — `src/lib/treeRenderer.ts`

- Clase `TreeRenderer` con la misma interfaz que `GraphRenderer` (`resize`, `draw(scene)`, `hitTestNode`), alimentada por `TreeScene` desde `TreeStage`.
- Extraer primero de `lib/canvasRenderer.ts` a `lib/canvasPrimitives.ts` los dibujos compartidos (disco tramado Bayer vía `lib/dither.ts`, halo, anillo discontinuo, etiqueta mono, punta de flecha, constantes de trazo) y que ambos renderers los importen — refactor sin cambio de comportamiento.
- Tween de posiciones entre `TraceStep.view` consecutivos (requestAnimationFrame, ~240 ms); con `prefers-reduced-motion` se salta al estado final. Nodos entrantes/salientes con cambio de opacidad, no escala.
- Codificación monocroma (§8 extendido, sin color semántico):
  - Foco del paso: disco invertido + halo; ruta recorrida: aristas blancas 2.4 px; resto atenuado.
  - Pivote de rotación: anillo discontinuo `[2,4]`.
  - Hijos nulos: pequeño cuadrado hueco (solo con toggle `Nulos`, útil en RB donde las hojas NIL son negras).
  - **Rojo‑negro**: negro = disco oscuro sólido con borde 1px claro; rojo = disco tramado claro + glifo `R` en el badge. Siempre acompañado de texto (§10).
  - **B‑tree**: nodo = rectángulo redondeado (≤3 px) con celdas por clave; la forma es fija por variante, no por estado.
  - **Trie**: etiqueta del carácter sobre la arista; nodo terminal = doble anillo.
  - Badges: `bf ±k` (AVL), `h` (toggle), índice `[i]` (heap).

### 3. Estado — `src/state/treeReducer.ts` + `useTreeSession.ts`

- `TreeState`: `variant`, `models: Record<TreeVariant, unknown>` (cada variante conserva su árbol al cambiar), `params` (`n`, `heapKind: 'min' | 'max'`, `t`), `history: Record<TreeVariant, unknown[]>` (deshacer), `trace: { op; key; steps } | null`, `stepIndex`, `playing`, toggles (`showKeys`, `showHeight`, `showNulls`, `animate`), `representationTab`.
- Acciones: `SET_VARIANT`, `LOAD_SEED`, `SET_PARAM`, `RUN_OP { op, key }` (llama al algoritmo, guarda `trace`, empuja historia, pone `stepIndex = 0`), `STEP_TO`, `STEP_NEXT/PREV`, `SET_PLAYING`, `UNDO`, `CLEAR`, toggles.
- `useTreeSession` (mismo patrón que `state/useGraphSession.ts`): memoiza `view` del paso actual (o `toView(model)` sin traza), `analysis`, definición de la variante; timer de reproducción (pausa al llegar al último paso y con reduced‑motion avanza sin tween). Se llama una vez en `App.tsx` junto a `useGraphSession` para que el árbol sobreviva a la navegación.
- Validación de entrada: enteros en rango `−999…999` para variantes numéricas, palabras `[a-z]{1,12}` para trie; duplicados en BST/AVL/RB/B‑tree → paso `found` con mensaje “La clave ya existe”, sin modificar.

### 4. UI — `src/pages/TreeLab.tsx` y `src/components/tree/`

- `TreeLab.tsx` con la misma retícula `APP_MAIN` / `APP_SIDE` de `GraphLab.tsx` (extraer esas constantes y `FOOTER_ITEM` a `src/styles/ui.ts` como `labMain`, `labSide`, `labFooterItem` y usarlas en ambas páginas).
- `components/Header.tsx` → generalizar a `LabHeader` (`title` con barra, `subtitle`, `children` para los controles de la derecha); el de grafos pasa sus toggles como children. Sin cambio visual en GRAFO/LAB.
- Nuevos: `tree/VariantPanel.tsx`, `tree/OperationBar.tsx`, `tree/TreeStage.tsx`, `tree/StepControls.tsx`, `tree/TreeAnalysisPanel.tsx`, `tree/RepresentationModal.tsx`.
- Reutilizar sin tocar: `ui/LabCardHead`, `ui/Badge`, `ui/Slider`, `ui/Toggle`, `ui/StatusPill`, `ui/Icon` (añadir glifos `play`, `pause`, `step-forward`, `step-back`, `undo`, `search`, `tree` con trazo 1.8), y las clases `heroCard`, `heroPill`, `heroSegment*`, `heroInset`, `heroFocus` de `src/styles/ui.ts`. Estructura del modal copiada de `MatrixModal.tsx` (foco, Escape, overlay).
- Accesibilidad: canvas `role="img"` con `aria-label` que describe el paso actual; región `aria-live="polite"` con el mensaje del paso; atajos `←`/`→`/`Espacio` en `StepControls` solo con foco dentro del lab.

### 5. Rutas y metadatos

- `lib/router.ts`: `Route` añade `{ name: 'tree' }`; `parseRoute` acepta `arboles` / `trees`; `navigate` admite `'/arboles'`. `App.tsx` añade el `case` y `document.title = 'ÁRBOL/LAB · Laboratorio de árboles · DSLAB'`.
- `data/labs.ts`: renombrar la entrada `bst` → `trees` (“Árboles”, features BST/AVL/heap/RB/B‑tree/trie). Se deja en `design` y sin `href` hasta que el usuario pida enlazarlo desde la home.
- `DESIGN.md`: nueva **Parte VII — ÁRBOL/LAB** (módulos, controles de paso, tabla de codificación de árboles que extiende §8, microcopy: `h`, `bf`, `⌊log₂ n⌋`, `NIL`, `t`). `CLAUDE.md`: sección de arquitectura con `lib/trees/`, `treeRenderer`, `useTreeSession`, ruta `#/arboles`.

## Fases de entrega (cada una termina con `npm run test` + `npm run build` en verde)

1. **Infraestructura sin cambio visible**: `canvasPrimitives.ts`, `LabHeader`, constantes de retícula en `ui.ts`, ruta `#/arboles`.
2. **Núcleo + BST**: tipos, layout, analysis, `bst.ts` (eliminar con 0/1/2 hijos vía sucesor), reducer/sesión, `TreeLab` completo con traza paso a paso. Es la fase que valida toda la arquitectura.
3. **AVL**: rotaciones como pasos con pivote; badge `bf`.
4. **Heap binario**: min/max, extraer raíz, pestaña `Arreglo`.
5. **Rojo‑negro**: codificación monocroma, toggle `Nulos`, badge de las 5 propiedades.
6. **B‑tree**: nodos multiclave, slider `t ∈ {2,3,4}`, split/merge/borrow.
7. **Trie**: entrada de palabras, aristas etiquetadas, terminales.
8. **Documentación**: Parte VII de `DESIGN.md`, `CLAUDE.md`, `labs.ts`.

## Archivos críticos

- Nuevos: `src/lib/trees/{types,registry,layout,analysis,seeds,bst,avl,heap,redBlack,bTree,trie}.ts`, `src/lib/treeRenderer.ts`, `src/lib/canvasPrimitives.ts`, `src/state/{treeReducer,useTreeSession}.ts`, `src/pages/TreeLab.tsx`, `src/components/tree/*.tsx`, `src/test/trees/*.test.ts`.
- Modificados: `src/App.tsx`, `src/lib/router.ts`, `src/lib/canvasRenderer.ts` (solo importar primitivas), `src/components/Header.tsx`, `src/pages/GraphLab.tsx` (constantes compartidas), `src/styles/ui.ts`, `src/components/ui/Icon.tsx`, `src/data/labs.ts`, `DESIGN.md`, `CLAUDE.md`.

## Verificación

- **Tests** (`src/test/trees/`, vitest en entorno node como los existentes):
  - Por variante: secuencias deterministas (ordenadas, inversas, aleatorias con semilla, 200+ operaciones mezcladas) y tras cada operación `check(model)` sin violaciones (orden BST, `|bf| ≤ 1` y alturas correctas, propiedad de heap, 5 propiedades RB con altura negra uniforme, ocupación `t−1 … 2t−1` y hojas al mismo nivel en B‑tree, palabras recuperables en trie).
  - Trazas: el `view` del último paso coincide con `toView(result.model)`; ningún paso vacío de mensaje; buscar no modifica el modelo.
  - Casos canónicos: rotaciones LL/RR/LR/RL con resultado exacto; borrado BST con 0/1/2 hijos; split de raíz en B‑tree.
  - `layout.ts`: sin solapes horizontales en un mismo nivel, coordenadas dentro de `[0,1]`.
  - `treeReducer`: deshacer restaura el modelo previo, cambiar de variante conserva el árbol de cada una, `STEP_*` acotado.
  - `router.test.ts`: `#/arboles` → `tree`.
- `npm run build` (tsc estricto) en verde en cada fase.
- Verificación visual de `#/arboles` y de que GRAFO/LAB no cambia: la hace el usuario con su dev server.
