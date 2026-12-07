# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

DS/LAB (DSLAB): an interactive lab for data structures and discrete-math structures, built with React 19 + TypeScript + Vite, styled with Tailwind CSS v4 on top of a monochrome "1-bit / dithering" design system. Active modules: **GRAFO/LAB** (graphs, `#/grafos`), **LISTA/LAB** (linked lists, `#/listas`), **ÁRBOL/LAB** (trees, `#/arboles`) and **HASH/LAB** (hash tables, `#/hash`), all reachable from the lab menu (`NavMenu`). Labs in `src/data/labs.ts` with `design` status are selectable on the home page with the CTA disabled. `main.html` at the root is the original single-file prototype, kept only as reference.

UI copy is bilingual (**Spanish** source, English translation); docs, design specs and code comments are in Spanish.

- **i18n**: no user-visible literals in components. Dictionaries live in `src/i18n/es/*.ts` (source of truth, `Messages = typeof es`) and `src/i18n/en/*.ts` (typed against `Messages`, so a missing key fails `tsc`). Components read them with `useT()` from `prefs/PrefsProvider.tsx`. `lib/` stays language-free: it emits `Msg` objects via `msg(id, ...args)` / `throw new MsgError(...)` (`lib/msg.ts`, ids typed against `i18n/es/lib.ts`), and the UI formats them with `formatMsg(t.lib, m)`.
- **Themes**: dark (default tokens) and light «papel hueso» (`:root[data-theme='light']` in `tokens.css`). Preferences in `src/prefs/` (persisted under `dslab.theme` / `dslab.lang`, applied pre-paint by an inline script in `index.html`). Canvas colors come only from `--canvas-*` tokens via `readCanvasPalette()` / `useCanvasPalette()` and each renderer's `setPalette`; never hard-code colors in renderers. Spec: DESIGN.md Parte IX.

## Commands

```bash
npm run dev        # Vite dev server on http://localhost:5173 (host: true)
npm run build      # tsc --noEmit (type check) + vite build
npm run test       # vitest run (node environment, src/test/**/*.test.ts)
npx vitest run src/test/analysis.test.ts   # single test file
npx vitest run -t "nombre del test"        # single test by name
```

There is no linter configured; `tsc` (strict, `noUnusedLocals`, `noUnusedParameters`) via `npm run build` is the static check.

## Architecture

- **Routing** — `src/lib/router.ts` is a dependency-free hash router: `#/` → `pages/Home`, `#/grafos` → `pages/GraphLab`, `#/arboles` → `pages/TreeLab`, `#/listas` → `pages/ListLab`, `#/hash` → `pages/HashLab`. `App.tsx` switches on the route and also sets `document.title`.
- **Graph session state lives above the router.** `App.tsx` calls `useGraphSession()` once, so the graph survives navigating Home ↔ Lab. `state/useGraphSession.ts` wraps `useReducer(graphReducer)`, memoizes `analyzeGraph(...)`, and exposes handler callbacks consumed by `GraphLab` and its panels.
- **Reducer** (`state/graphReducer.ts`) owns all mutations via `GraphAction`. Node coordinates are in canvas pixels, so presets need a `Size` (`LOAD_PRESET`, `SET_PARAM`) and `RESIZE_GRAPH` rescales positions when the canvas size changes. The first preset is loaded only once the canvas reports its size (`handleSize`). While the complement view (Ḡ) is active, the original edges are kept in `complement.snapshot` and editing actions are no-ops until restoring.
- **Tree lab** (ÁRBOL/LAB, DESIGN.md Parte VII). `lib/trees/` is pure logic: `types.ts` (`TreeView`, `TraceStep`, `TreeAlgorithm<M>`), `trace.ts` (`StepRecorder`), `binary.ts` (node base shared by `bst.ts`, `avl.ts`, `redBlack.ts`, with parent pointers), `heap.ts` (array), `bTree.ts`, `trie.ts`, `layout.ts` (tidy tree normalized to [0,1]²), `analysis.ts`, `checks.ts`, `seeds.ts` (variant definitions, deterministic PRNG), `keys.ts` (input validation), `registry.ts`. Every operation is immutable (clones the model) and returns `OpResult` with steps; the last step's `view` always equals `toView(model)`. `lib/treeRenderer.ts` (`TreeRenderer`) draws the displayed step with tween. `state/treeReducer.ts` (pure) + `state/useTreeSession.ts` (App-level, like `useGraphSession`) drive `pages/TreeLab.tsx` and `components/tree/*`. Tests in `src/test/trees/`.
- **List lab** (LISTA/LAB, DESIGN.md Parte VIII). `lib/lists/` is pure logic mirroring the tree lab: `types.ts` (`ListModel`, `ListView`, `ListStep`), `trace.ts` (`ListRecorder`, `toView`), `ops.ts` (insert head/tail/at, search, remove by value/index, reverse — immutable, last step = `toView(model)`), `checks.ts`, `analysis.ts`, `seeds.ts`, `keys.ts`, `layout.ts` (pixel layout with scale-down then row wrap), `representations.ts`. `lib/listRenderer.ts` draws it; `state/listReducer.ts` + `state/useListSession.ts` drive `pages/ListLab.tsx` and `components/list/*`. `components/tree/StepControls.tsx` is shared. Tests in `src/test/lists/`.
- **Hash lab** (HASH/LAB, DESIGN.md Parte X). No nodes: the unit is the slot, and each trace step is a hash computation or a slot visit. `lib/hash/` mirrors `lib/lists/`: `types.ts` (`HashModel` with `slots` for open addressing and `chains` for chaining, `HashView` with `incoming`/`pending`, `HashStep` with `focus`, `chainFocus`, `probes`, `formula`), `hashing.ts` (`k mod m`, `h₂`, `probeAt`, formula strings), `trace.ts` (`HashRecorder`, `toView`), `ops.ts` (insert/search/remove with tombstones, `resize` to `nextPrime(2m)`, `silentInsert`/`fromKeys`), `checks.ts`, `analysis.ts` (α, Knuth expected probes), `seeds.ts`, `keys.ts`, `layout.ts`, `representations.ts`. `lib/hashRenderer.ts` tweens keys by value (keys are unique); `state/hashReducer.ts` + `state/useHashSession.ts` drive `pages/HashLab.tsx` and `components/hash/*`. Tests in `src/test/hash/`.
- **Pure logic** in `src/lib/` is framework-free and is what the tests cover: `analysis.ts` (degrees, handshake lemma, components, bipartition, completeness, Euler status, in/out degrees), `matrices.ts` (adjacency A / incidence M), `traversal.ts` (BFS depths / traversal order used for the edge pulse animation), `dither.ts` (Bayer 8×8). Presets are built in `data/presets.ts`. Shared types are in `src/types.ts`.
- **Canvas rendering is imperative**, outside React: `lib/canvasRenderer.ts` (`GraphRenderer`, fed a `Scene` by `components/GraphStage.tsx`, which also handles pointer interaction per `GraphMode`) and `lib/specimenRenderer.ts` (`SpecimenRenderer`, the animated graph → list → tree specimen in the home hero). Visual encodings (even/odd degree fill vs. halftone ring, V₂ partition style, dashed complement edges, digraph arrows) are drawn here.
- **Home** components are in `components/home/`; static copy lives in `data/heroContent.ts` and `data/labs.ts`.
- **Shared lab chrome**: `components/ops/` (operation-first bar primitives: `OpSegment`, `RunButton`, `OpPreview`, `SessionActions`, `RepresentationsButton`; DESIGN.md VI.10), `components/LabHeader.tsx` (generic header) and `labMain` / `labSide` / `labFooterItem` in `styles/ui.ts` (grid shared by GRAFO/LAB and ÁRBOL/LAB).

## Styling

- `src/styles/tokens.css` is the single source of truth for design tokens (colors, textures, fonts). `tailwind.css` only aliases them into Tailwind's `@theme` — don't duplicate values. Note `--spacing: 1px`, so Tailwind spacing utilities are in pixels (`p-13` = 13px).
- `src/styles/ui.ts` exports reusable Tailwind class strings (`panel`, `panelHead`, `btnBase`, `btnActive`, …); compose these rather than re-writing panel/button styles. `base.css` holds the irreducible global CSS.
- The README's "CSS propio, sin Tailwind" line is outdated; the project now uses Tailwind v4 via `@tailwindcss/vite`.

## Design rules

`DESIGN.md` is the normative UI/UX spec (also summarized in `.opencode/skills/grafo-lab-design/SKILL.md`; `DESIGN.md` wins on conflict). Read it before touching UI. The hero register (Anton, `--hero-*` tokens, yellow accent for orientation only, soft `heroCard` surfaces, pills) now covers the home **and the lab chrome** (Parte VI); the 1-bit monochrome system only governs the canvas and its data encodings. Key constraints:

- Strict monochrome ramp from `tokens.css` — no semantic color (no red/green for valid/invalid); encode state with contrast, inversion, pattern, border and shape. Inversion = active/selected state.
- 1px borders, radius ≤3px, hard offset shadows only. Monospace for data/labels/metadata, display font for titles and prose.
- AA contrast for text; respect `prefers-reduced-motion`.
- Microcopy: Spanish, technical tone, no exclamation marks; panel titles in sentence case, control labels/kickers in uppercase mono; infinitive verbs for actions; consistent math notation (`|V|`, `|E|`, `deg(v)`, `Kₙ`, `Kₘ,ₙ`, `Ḡ`, `V₁`, `V₂`); disabled controls get a `title` explaining cause and fix.

`DESIGNHERO.md`, `Sprint1HomePageDesign.md`, `IMPLEMENTACION.md` and `backlog*.md` are working specs/backlogs for the home page redesign.
