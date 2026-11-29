import { AnalysisPanel } from '../components/AnalysisPanel';
import { DefinitionCard } from '../components/DefinitionCard';
import { GraphStage } from '../components/GraphStage';
import { Header } from '../components/Header';
import { MatrixPanel } from '../components/MatrixPanel';
import { PresetPanel } from '../components/PresetPanel';
import { Toolbar } from '../components/Toolbar';
import type { GraphSession } from '../state/useGraphSession';

interface GraphLabProps {
  session: GraphSession;
}

const APP_MAIN =
  'grid grid-cols-[280px_minmax(0,1fr)_390px] gap-4 items-start w-[min(1640px,100%)] mx-auto p-4 flex-1 ' +
  'max-[1280px]:grid-cols-[250px_minmax(0,1fr)] max-[980px]:grid-cols-1 max-[620px]:gap-3 max-[620px]:p-[10px]';

const APP_SIDE =
  'flex flex-col gap-4 min-w-0 ' +
  'max-[980px]:grid max-[980px]:grid-cols-1 max-[980px]:gap-3';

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
  } = session;

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        directed={state.directed}
        showDegrees={state.showDegrees}
        complementActive={state.complement.active}
        canComplement={state.nodes.length > 0}
        onToggleDirected={handleToggleDirected}
        onToggleDegrees={handleToggleDegrees}
        onToggleComplement={handleToggleComplement}
      />

      <main className={APP_MAIN}>
        <aside className={APP_SIDE}>
          <PresetPanel
            activePreset={state.activePreset}
            params={state.params}
            onSelectPreset={handlePreset}
            onParamChange={handleParam}
          />
          <DefinitionCard preset={preset} />
        </aside>

        <section className="flex flex-col gap-3 min-w-0 min-h-[calc(100vh-170px)] max-[980px]:min-h-[640px] max-[620px]:min-h-[560px]">
          <Toolbar
            mode={state.mode}
            locked={state.complement.active}
            onMode={handleMode}
            onClear={handleClear}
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

        <aside
          className={`${APP_SIDE} max-[1280px]:grid max-[1280px]:col-[1/-1] max-[1280px]:grid-cols-2 max-[1280px]:gap-4`}
        >
          <AnalysisPanel analysis={analysis} directed={state.directed} />
          <MatrixPanel
            state={state}
            analysis={analysis}
            onTab={handleMatrixTab}
          />
        </aside>
      </main>

      <footer className="flex flex-wrap justify-between gap-y-2 gap-x-[18px] w-[min(1640px,100%)] mx-auto px-4 pt-2 pb-[14px] border-t border-[#111] text-[#555] font-mono text-[8px] tracking-[0.1em] uppercase max-[620px]:text-[7px]">
        <span>
          GRAFO/LAB · {state.nodes.length}V / {state.edges.length}E
        </span>
        <span>MODO {state.mode.toUpperCase()}</span>
        <span>{state.directed ? 'DIGRAFO' : 'NO DIRIGIDO'}</span>
        {state.complement.active && <span>VISTA Ḡ</span>}
      </footer>
    </div>
  );
}
