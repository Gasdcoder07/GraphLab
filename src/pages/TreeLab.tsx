import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { LabHeader } from '../components/LabHeader';
import { RepresentationModal } from '../components/tree/RepresentationModal';
import { OperationBar } from '../components/tree/OperationBar';
import { StepControls } from '../components/tree/StepControls';
import { TreeAnalysisPanel } from '../components/tree/TreeAnalysisPanel';
import { TreeStage } from '../components/tree/TreeStage';
import { VariantPanel } from '../components/tree/VariantPanel';
import { Toggle } from '../components/ui/Toggle';
import { pickedText } from '../lib/trees/pick';
import { keyText } from '../lib/trees/trace';
import type { NodeId } from '../lib/trees/types';
import type { TreeSession } from '../state/useTreeSession';
import type { TreeOp } from '../state/treeReducer';
import { heroCard, heroCardBody, heroGutter, labFooterItem, labMain, labSide } from '../styles/ui';
import { LabLava } from '../components/LabLava';

interface TreeLabProps {
  session: TreeSession;
}

const OP_LABEL: Record<TreeOp, string> = {
  insert: 'Insertar',
  search: 'Buscar',
  remove: 'Eliminar',
};

/** Laboratorio de árboles (ÁRBOL/LAB): variantes, operaciones con traza y análisis en vivo. */
export function TreeLab({ session }: TreeLabProps) {
  const { state, definition, view, currentStep, analysis, invariants, canUndo, handlers } = session;
  const [representationsOpen, setRepresentationsOpen] = useState(false);
  const [opText, setOpText] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const trace = state.trace;
  const isTrie = state.variant === 'trie';
  /* Forma binaria (con huecos NIL/nulos): BST, AVL, rojo-negro y heap. */
  const isBinary = ['bst', 'avl', 'rb', 'heap'].includes(state.variant);
  const isEmpty = analysis.nodeCount === 0;

  const scene = useMemo(
    () => ({
      view,
      variant: state.variant,
      focus: currentStep?.focus ?? [],
      path: currentStep?.path ?? [],
      pivot: currentStep?.pivot,
      showKeys: state.showKeys,
      showHeight: state.showHeight,
      showNulls: state.showNulls,
    }),
    [view, state.variant, currentStep, state.showKeys, state.showHeight, state.showNulls],
  );

  /* Clic sobre un nodo: carga su clave (o el prefijo en el trie) en el campo, sin ejecutar. */
  const handlePickNode = useCallback(
    (id: NodeId, keyIndex: number) => {
      setOpText(pickedText(view, state.variant, id, keyIndex));
      inputRef.current?.focus();
    },
    [view, state.variant],
  );

  const stageLabel = currentStep
    ? currentStep.message
    : isEmpty
      ? 'Árbol vacío'
      : `${definition.name} con ${analysis.n} ${isTrie ? 'palabras' : 'claves'}`;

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

  const lastOp = trace ? `${OP_LABEL[trace.op]} ${keyText(trace.key)}` : null;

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

      <LabHeader wordmark={['ÁRBOL', 'LAB']} subtitle="Estructuras de datos · trazas paso a paso">
        <Toggle
          checked={state.showKeys}
          onChange={() => handlers.toggle('showKeys')}
          label={state.variant === 'heap' ? 'Índices' : 'Claves'}
          title="Mostrar el contenido de cada nodo"
        />
        <Toggle
          checked={state.showHeight}
          onChange={() => handlers.toggle('showHeight')}
          label="Altura"
          title="Mostrar la altura h de cada nodo"
        />
        <Toggle
          checked={state.showNulls}
          onChange={() => handlers.toggle('showNulls')}
          label="Nulos"
          disabled={!isBinary}
          title={isBinary ? 'Mostrar los hijos vacíos (NIL en rojo-negro)' : 'Solo aplica a árboles binarios'}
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
          <VariantPanel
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
              <OperationBar
                variant={state.variant}
                text={opText}
                onTextChange={setOpText}
                inputRef={inputRef}
                notice={state.notice}
                canUndo={canUndo}
                isEmpty={isEmpty}
                onRun={handlers.run}
                onUndo={handlers.undo}
                onClear={handlers.clear}
                onOpenRepresentations={() => setRepresentationsOpen(true)}
              />
            </div>
          </div>

          <TreeStage scene={scene} animate={state.animate} label={stageLabel} onPickNode={handlePickNode} />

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
          <TreeAnalysisPanel
            analysis={analysis}
            invariants={invariants}
            lastStats={trace ? trace.stats : null}
            lastOp={lastOp}
            variant={state.variant}
          />
        </aside>
      </main>

      <RepresentationModal
        open={representationsOpen}
        variant={state.variant}
        view={view}
        analysis={analysis}
        focusId={currentStep?.focus[0] ?? null}
        tab={state.representationTab}
        onTab={handlers.setReprTab}
        onClose={() => setRepresentationsOpen(false)}
      />

      <div className={`relative w-full ${heroGutter}`}>
        <footer className="flex flex-wrap items-center justify-between gap-y-3 gap-x-[24px] w-full max-w-[1640px] mx-auto pt-[24px] pb-[28px] min-[1281px]:pt-[12px] min-[1281px]:pb-[12px] border-t border-hero-line">
          <span className="font-display-hero text-[22px] leading-none tracking-[0.02em] text-hero-text">
            ÁRBOL<span className="text-hero-muted">/</span>LAB
          </span>
          <span className={labFooterItem}>{analysis.n} {isTrie ? 'palabras' : 'claves'}</span>
          <span className={labFooterItem}>h {analysis.height}</span>
          <span className={labFooterItem}>{definition.badge}</span>
          {trace && <span className={labFooterItem}>paso {state.stepIndex + 1}/{trace.steps.length}</span>}
        </footer>
      </div>
    </div>
  );
}
