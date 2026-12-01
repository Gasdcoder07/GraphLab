import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { LabHeader } from '../components/LabHeader';
import { LabLava } from '../components/LabLava';
import { ListAnalysisPanel } from '../components/list/ListAnalysisPanel';
import { ListOperationBar } from '../components/list/ListOperationBar';
import { ListRepresentationModal } from '../components/list/ListRepresentationModal';
import { ListStage } from '../components/list/ListStage';
import { ListVariantPanel } from '../components/list/ListVariantPanel';
import { StepControls } from '../components/tree/StepControls';
import { Toggle } from '../components/ui/Toggle';
import type { NodeId } from '../lib/lists/types';
import type { ListOp } from '../state/listReducer';
import type { ListSession } from '../state/useListSession';
import { heroCard, heroCardBody, heroGutter, labFooterItem, labMain, labSide } from '../styles/ui';

interface ListLabProps {
  session: ListSession;
}

/** Laboratorio de listas enlazadas (LISTA/LAB): variantes, operaciones con traza y análisis en vivo. */
export function ListLab({ session }: ListLabProps) {
  const { state, definition, view, currentStep, analysis, invariants, canUndo, handlers } = session;
  const [representationsOpen, setRepresentationsOpen] = useState(false);
  const [valueText, setValueText] = useState('');
  const [indexText, setIndexText] = useState('');
  const valueRef = useRef<HTMLInputElement | null>(null);
  const trace = state.trace;
  const size = state.models[state.variant].size;

  const scene = useMemo(
    () => ({
      view,
      focus: currentStep?.focus ?? [],
      path: currentStep?.path ?? [],
      pointers: currentStep?.pointers ?? {},
      changed: currentStep?.changed ?? [],
      showIndices: state.showIndices,
      showAddresses: state.showAddresses,
      showNulls: state.showNulls,
    }),
    [view, currentStep, state.showIndices, state.showAddresses, state.showNulls],
  );

  /* Clic sobre un nodo: carga su valor y su posición en los campos, sin ejecutar. */
  const handlePickNode = useCallback(
    (id: NodeId) => {
      const node = view.nodes[id];
      if (!node) return;
      setValueText(String(node.value));
      const index = view.order.indexOf(id);
      if (index >= 0) setIndexText(String(index));
      valueRef.current?.focus();
    },
    [view],
  );

  const run = (op: ListOp) => handlers.run(op, valueText, indexText);

  const stageLabel = currentStep
    ? currentStep.message
    : size === 0
      ? 'Lista vacía'
      : `${definition.name} con ${analysis.n} nodos`;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
    if (!trace) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      handlers.stepNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlers.stepPrev();
    } else if (event.key === ' ') {
      event.preventDefault();
      handlers.setPlaying(!state.playing);
    }
  };

  return (
    <div
      className="lab relative flex flex-col min-h-screen min-[1281px]:h-dvh min-[1281px]:min-h-0 min-[1281px]:overflow-hidden text-hero-text bg-hero-ink"
      onKeyDown={onKeyDown}
    >
      <div
        className="absolute inset-x-0 top-0 h-[70vh] bg-[image:var(--hero-bg)] pointer-events-none [mask-image:linear-gradient(to_bottom,#000_40%,transparent)]"
        aria-hidden="true"
      />

      <LabLava />

      <LabHeader wordmark={['LISTA', 'LAB']} subtitle="Estructuras de datos · punteros paso a paso">
        <Toggle
          checked={state.showIndices}
          onChange={() => handlers.toggle('showIndices')}
          label="Índices"
          title="Mostrar la posición [i] de cada nodo"
        />
        <Toggle
          checked={state.showAddresses}
          onChange={() => handlers.toggle('showAddresses')}
          label="Direcciones"
          title="Mostrar la dirección de memoria simulada de cada nodo"
        />
        <Toggle
          checked={state.showNulls}
          onChange={() => handlers.toggle('showNulls')}
          label="Nulos"
          title="Dibujar los punteros NULL como un tramo hasta un cuadrado hueco"
        />
        <Toggle
          checked={state.animate}
          onChange={() => handlers.toggle('animate')}
          label="Animar"
          title="Interpolar la transición entre pasos y reproducir automáticamente"
        />
      </LabHeader>

      <main
        className={`relative ${labMain} animate-lab-swap min-[1281px]:min-h-0 min-[1281px]:flex-1 min-[1281px]:items-stretch min-[1281px]:grid-rows-[minmax(0,1fr)] min-[1281px]:pt-[16px] min-[1281px]:pb-[12px]`}
      >
        <aside className={labSide}>
          <ListVariantPanel
            variant={state.variant}
            definition={definition}
            params={state.params}
            seedKind={state.seedKind}
            onSelectVariant={handlers.setVariant}
            onLoadSeed={handlers.loadSeed}
            onParam={handlers.setParam}
          />
        </aside>

        <section className="flex flex-col gap-[12px] min-w-0 min-[1281px]:min-h-0">
          <div className={heroCard}>
            <div className={heroCardBody}>
              <ListOperationBar
                valueText={valueText}
                indexText={indexText}
                onValueChange={setValueText}
                onIndexChange={setIndexText}
                valueRef={valueRef}
                size={size}
                notice={state.notice}
                canUndo={canUndo}
                onRun={run}
                onUndo={handlers.undo}
                onClear={handlers.clear}
                onOpenRepresentations={() => setRepresentationsOpen(true)}
              />
            </div>
          </div>

          <ListStage scene={scene} animate={state.animate} label={stageLabel} onPickNode={handlePickNode} />

          <div className={heroCard}>
            <div className={heroCardBody}>
              <StepControls
                steps={trace ? trace.steps : null}
                index={state.stepIndex}
                playing={state.playing}
                onFirst={() => handlers.stepTo(0)}
                onPrev={handlers.stepPrev}
                onToggle={() => handlers.setPlaying(!state.playing)}
                onNext={handlers.stepNext}
                onLast={() => handlers.stepTo(Number.MAX_SAFE_INTEGER)}
              />
            </div>
          </div>
        </section>

        <aside className={`${labSide} max-[1280px]:col-[1/-1]`}>
          <ListAnalysisPanel
            analysis={analysis}
            invariants={invariants}
            lastStats={trace ? trace.stats : null}
            lastOp={trace ? trace.label : null}
          />
        </aside>
      </main>

      <ListRepresentationModal
        open={representationsOpen}
        view={view}
        focusId={currentStep?.focus[0] ?? null}
        tab={state.representationTab}
        onTab={handlers.setReprTab}
        onClose={() => setRepresentationsOpen(false)}
      />

      <div className={`relative w-full ${heroGutter}`}>
        <footer className="flex flex-wrap items-center justify-between gap-y-3 gap-x-[24px] w-full max-w-[1640px] mx-auto pt-[24px] pb-[28px] min-[1281px]:pt-[12px] min-[1281px]:pb-[12px] border-t border-hero-line">
          <span className="font-display-hero text-[22px] leading-none tracking-[0.02em] text-hero-text">
            LISTA<span className="text-hero-muted">/</span>LAB
          </span>
          <span className={labFooterItem}>{analysis.n} nodos</span>
          <span className={labFooterItem}>{analysis.links} enlaces</span>
          <span className={labFooterItem}>{definition.badge}</span>
          {trace && (
            <span className={labFooterItem}>
              paso {state.stepIndex + 1}/{trace.steps.length}
            </span>
          )}
        </footer>
      </div>
    </div>
  );
}
