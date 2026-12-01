import { useState } from 'react';
import { AnalysisPanel } from '../components/AnalysisPanel';
import { GraphStage } from '../components/GraphStage';
import { Header } from '../components/Header';
import { MatrixModal } from '../components/MatrixModal';
import { PresetPanel } from '../components/PresetPanel';
import { Toolbar } from '../components/Toolbar';
import type { GraphSession } from '../state/useGraphSession';
import type { GraphMode } from '../types';
import { heroGutter, labFooterItem, labMain, labSide } from '../styles/ui';
import { LabLava } from '../components/LabLava';

interface GraphLabProps {
  session: GraphSession;
}

const MODE_LABEL: Record<GraphMode, string> = {
  move: 'Mover',
  addNode: 'Vértice',
  addEdge: 'Arista',
  delete: 'Eliminar',
};

export function GraphLab({ session }: GraphLabProps) {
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
  } = session;
  /* Las matrices viven en un modal, oculto al entrar al laboratorio. */
  const [matricesOpen, setMatricesOpen] = useState(false);

  return (
    <div className="lab relative flex flex-col min-h-screen text-hero-text bg-hero-ink">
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
      />

      <main className={`relative ${labMain} animate-lab-swap`}>
        <aside className={labSide}>
          <PresetPanel
            preset={preset}
            activePreset={state.activePreset}
            params={state.params}
            onSelectPreset={handlePreset}
            onParamChange={handleParam}
          />
        </aside>

        <section className="flex flex-col gap-[12px] min-w-0 min-h-[calc(100vh-170px)] max-[980px]:min-h-[640px] max-[620px]:min-h-[560px]">
          <Toolbar
            mode={state.mode}
            locked={state.complement.active}
            onMode={handleMode}
            onClear={handleClear}
            matricesOpen={matricesOpen}
            onOpenMatrices={() => setMatricesOpen(true)}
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
          />
        </section>

        <aside className={`${labSide} max-[1280px]:col-[1/-1]`}>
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
            GRAFO<span className="text-hero-muted">/</span>LAB
          </span>
          <span className={labFooterItem}>
            {state.nodes.length}V / {state.edges.length}E
          </span>
          <span className={labFooterItem}>Modo {MODE_LABEL[state.mode]}</span>
          <span className={labFooterItem}>{state.directed ? 'Digrafo' : 'No dirigido'}</span>
          {state.complement.active && <span className={labFooterItem}>Vista Ḡ</span>}
        </footer>
      </div>
    </div>
  );
}
