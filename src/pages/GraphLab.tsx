import { useCallback, useMemo, useState, type KeyboardEvent } from 'react';
import { AnalysisPanel } from '../components/AnalysisPanel';
import { GraphStage } from '../components/GraphStage';
import { Header } from '../components/Header';
import { MatrixModal } from '../components/MatrixModal';
import { PresetPanel } from '../components/PresetPanel';
import { SearchPanel } from '../components/SearchPanel';
import { Toolbar } from '../components/Toolbar';
import type { GraphSession } from '../state/useGraphSession';
import { heroGutter, labFooterItem, labMain, labSide, labSideOff, labStageOff } from '../styles/ui';
import { LabDock, useLabView } from '../components/LabDock';
import { LabLava } from '../components/LabLava';
import { useT } from '../prefs/PrefsProvider';
import { LessonPanel, lessonTitle } from '../components/lesson/LessonContent';
import type { GraphLessonLab, Lesson, Topic } from '../data/curriculum';
import type { LessonTheory } from '../i18n/es/lessons';

/** Lección que se muestra sobre el laboratorio (DESIGN.md XI.6). */
export interface GraphLessonContext {
  topic: Topic;
  lesson: Lesson & { lab: GraphLessonLab };
  theory: LessonTheory;
}

interface GraphLabProps {
  session: GraphSession;
  lesson?: GraphLessonContext;
}

/** Laboratorio de grafos (GRAFO/LAB, DESIGN.md Parte VI); en modo lección, la teoría sustituye a las familias. */
export function GraphLab({ session, lesson }: GraphLabProps) {
  const {
    state,
    analysis,
    preset,
    handleSize,
    handlePreset,
    handleParam,
    handleAddNode,
    handleMoveNode,
    handleAddEdge,
    handleDeleteNode,
    handleDeleteEdge,
    handleSetEdgeSource,
    handleMode,
    handleClear,
    handleToggleDirected,
    handleToggleDegrees,
    handleToggleComplement,
    handleMatrixTab,
    handleSetAdjacency,
    handleSetEdgeEndpoints,
    handleAddNodeAuto,
    searchStep,
    searchHandlers,
  } = session;
  const t = useT();
  const { view: labView, selectView, onGuideStop } = useLabView(!!lesson);
  /* Las matrices viven en un modal, oculto al entrar al laboratorio. */
  const [matricesOpen, setMatricesOpen] = useState(false);
  const openMatrices = useCallback(() => setMatricesOpen(true), []);
  /* Estable: `Header` está memorizada y el arrastre re-renderiza la página en cada cuadro. */
  const lessonIndex = lesson?.lesson.index;
  const wordmark = useMemo<[string, string] | undefined>(
    () => (lessonIndex ? [t.wordmarks.lesson, lessonIndex] : undefined),
    [lessonIndex, t],
  );

  /* Atajos de la traza (como en los demás labs): ← → y Espacio, fuera de campos. */
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || !state.search) return;
    if (matricesOpen) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      searchHandlers.stepNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      searchHandlers.stepPrev();
    } else if (event.key === ' ' && target.tagName !== 'BUTTON') {
      event.preventDefault();
      searchHandlers.setPlaying(!state.search.playing);
    }
  };

  const title = lesson ? lessonTitle(t, lesson.topic, lesson.lesson) : null;

  return (
    <div className="lab relative flex flex-col min-h-screen text-hero-text bg-hero-ink" onKeyDown={onKeyDown}>
      {/* Atmósfera del hero tras la cabecera: radial que funde con el fondo. */}
      <div
        className="absolute inset-x-0 top-0 h-[70vh] bg-[image:var(--hero-bg)] pointer-events-none [mask-image:linear-gradient(to_bottom,#000_40%,transparent)]"
        aria-hidden="true"
      />

      <LabLava />

      <Header
        directed={state.directed}
        showDegrees={state.showDegrees}
        complementActive={state.complement.active}
        canComplement={state.nodes.length > 0}
        onToggleDirected={handleToggleDirected}
        onToggleDegrees={handleToggleDegrees}
        onToggleComplement={handleToggleComplement}
        wordmark={wordmark}
        subtitle={title ?? undefined}
        lesson={!!lesson}
        onGuideStop={onGuideStop}
      />

      <main
        className={`relative ${labMain} animate-lab-swap ${lesson ? 'min-[1281px]:grid-cols-[340px_minmax(0,1fr)_360px]' : ''}`}
      >
        {lesson && title ? (
          /* El lab de grafos hace scroll de página: la teoría se queda fija bajo la cabecera, con scroll propio. */
          <aside data-guide="context"
            className={`${labSide} ${labView === 'context' ? '' : labSideOff} min-[1281px]:sticky min-[1281px]:top-[88px] min-[1281px]:max-h-[calc(100dvh-104px)] min-[1281px]:overflow-y-auto min-[1281px]:overscroll-contain min-[1281px]:pb-[8px]`}
            aria-label={t.topic.lesson.main(lesson.lesson.index, title)}
          >
            <LessonPanel
              topic={lesson.topic}
              lesson={lesson.lesson}
              theory={lesson.theory}
              labMark={t.wordmarks.graph.join('/')}
            />
          </aside>
        ) : (
          <aside data-guide="context" className={`${labSide} ${labView === 'context' ? '' : labSideOff}`}>
            <PresetPanel
              preset={preset}
              activePreset={state.activePreset}
              params={state.params}
              onSelectPreset={handlePreset}
              onParamChange={handleParam}
            />
          </aside>
        )}

        <section
          className={`flex flex-col gap-[12px] min-w-0 min-h-[calc(100vh-170px)] max-[980px]:min-h-0 ${labView === 'lab' ? '' : labStageOff}`}
        >
          <Toolbar
            mode={state.mode}
            locked={state.complement.active}
            onMode={handleMode}
            onClear={handleClear}
            matricesOpen={matricesOpen}
            onOpenMatrices={openMatrices}
          />
          <GraphStage
            state={state}
            analysis={analysis}
            onSize={handleSize}
            onAddNode={handleAddNode}
            onMoveNode={handleMoveNode}
            onAddEdge={handleAddEdge}
            onDeleteNode={handleDeleteNode}
            onDeleteEdge={handleDeleteEdge}
            onSetEdgeSource={handleSetEdgeSource}
            searchStep={searchStep}
          />
          <SearchPanel
            nodes={state.nodes}
            kind={state.searchKind}
            search={state.search}
            step={searchStep}
            locked={state.complement.active}
            handlers={searchHandlers}
          />
        </section>

        <aside data-guide="analysis" className={`${labSide} ${labView === 'analysis' ? '' : labSideOff} max-[1280px]:col-[1/-1]`}>
          <AnalysisPanel analysis={analysis} directed={state.directed} />
        </aside>
      </main>

      <MatrixModal
        open={matricesOpen}
        state={state}
        analysis={analysis}
        onClose={() => setMatricesOpen(false)}
        onTab={handleMatrixTab}
        onSetAdjacency={handleSetAdjacency}
        onSetEdgeEndpoints={handleSetEdgeEndpoints}
        onDeleteEdge={handleDeleteEdge}
        onAddNode={handleAddNodeAuto}
      />

      <div className={`relative w-full ${heroGutter}`}>
        <footer className="flex flex-wrap items-center justify-between gap-y-3 gap-x-[24px] w-full max-w-[1640px] mx-auto pt-[24px] pb-[28px] border-t border-hero-line">
          <span className="font-display-hero text-[22px] leading-none tracking-[0.02em] text-hero-text">
            {t.wordmarks.graph[0]}<span className="text-hero-muted">/</span>{t.wordmarks.graph[1]}
          </span>
          <span className={labFooterItem}>
            {state.nodes.length}V / {state.edges.length}E
          </span>
          <span className={labFooterItem}>{t.graph.footer.mode(t.graph.modes[state.mode])}</span>
          <span className={labFooterItem}>{state.directed ? t.graph.footer.digraph : t.graph.footer.undirected}</span>
          {state.complement.active && <span className={labFooterItem}>{t.graph.footer.complementView}</span>}
          {state.search && (
            <span className={labFooterItem}>
              {t.graph.search.kinds[state.search.trace.kind]} · {t.tree.footer.step(state.search.index + 1, state.search.trace.steps.length)}
            </span>
          )}
        </footer>
      </div>

      <LabDock view={labView} onView={selectView} lesson={!!lesson} />
    </div>
  );
}
