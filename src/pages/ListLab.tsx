import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { LabHeader } from '../components/LabHeader';
import { LabDock, useLabView } from '../components/LabDock';
import { LabLava } from '../components/LabLava';
import { ListAnalysisPanel } from '../components/list/ListAnalysisPanel';
import { ListOperationBar } from '../components/list/ListOperationBar';
import { ListRepresentationModal } from '../components/list/ListRepresentationModal';
import { ListStage } from '../components/list/ListStage';
import { ListVariantPanel } from '../components/list/ListVariantPanel';
import { StepControls } from '../components/tree/StepControls';
import { Toggle } from '../components/ui/Toggle';
import type { NodeId } from '../lib/lists/types';
import { OP_NEEDS, type ListOp, type ListTrace } from '../state/listReducer';
import { focusField } from '../lib/focusField';
import { formatMsg } from '../lib/msg';
import { useT } from '../prefs/PrefsProvider';
import type { Messages } from '../i18n';
import type { ListSession } from '../state/useListSession';
import type { Lesson, ListLessonLab, Topic } from '../data/curriculum';
import type { LessonTheory } from '../i18n/es/lessons';
import { LessonPanel, lessonTitle } from '../components/lesson/LessonContent';
import { heroCard, heroGutter, labFooterItem, labCardBody, labMain, labSide, labSideOff, labStageOff, labTraceDock } from '../styles/ui';

/** Etiqueta de la operación para el análisis: `Insertar en posición 2 · 7`. */
function opLabel(ops: Messages['list']['ops'], trace: ListTrace): string {
  const needs = OP_NEEDS[trace.op];
  let head = ops[trace.op];
  if (needs.index && trace.index !== undefined) head += ` ${trace.index}`;
  return needs.value && trace.value !== undefined ? `${head} · ${trace.value}` : head;
}

/** Lección que se muestra sobre el laboratorio (DESIGN.md XI.6). */
export interface ListLessonContext {
  topic: Topic;
  lesson: Lesson & { lab: ListLessonLab };
  theory: LessonTheory;
}

interface ListLabProps {
  session: ListSession;
  /** Modo lección: la teoría sustituye al panel de variantes y la barra llega preseleccionada. */
  lesson?: ListLessonContext;
}

/** Laboratorio de listas enlazadas (LISTA/LAB): variantes, operaciones con traza y análisis en vivo. */
export function ListLab({ session, lesson }: ListLabProps) {
  const { state, definition, view, currentStep, analysis, invariants, canUndo, handlers } = session;
  const t = useT();
  const { view: labView, selectView, onGuideStop } = useLabView(!!lesson);
  const tl = t.list;
  const [representationsOpen, setRepresentationsOpen] = useState(false);
  const preset = lesson?.lesson.lab;
  const [valueText, setValueText] = useState(() => (preset?.value !== undefined ? String(preset.value) : ''));
  const [indexText, setIndexText] = useState(() => (preset?.index !== undefined ? String(preset.index) : ''));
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
      focusField(valueRef.current);
    },
    [view],
  );

  const run = (op: ListOp) => handlers.run(op, valueText, indexText);

  const stageLabel = currentStep
    ? formatMsg(t.lib, currentStep.message)
    : size === 0
      ? tl.stageEmpty
      : tl.stageSummary(definition.name, analysis.n);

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

      <LabHeader
        topic="linked-lists"
        wordmark={lesson ? [t.wordmarks.lesson, lesson.lesson.index] : t.wordmarks.list}
        subtitle={lesson ? lessonTitle(t, lesson.topic, lesson.lesson) : tl.subtitle}
        guide={{ lesson: !!lesson }}
        onGuideStop={onGuideStop}
      >
        <Toggle
          checked={state.showIndices}
          onChange={() => handlers.toggle('showIndices')}
          label={tl.toggles.indices}
          glyph="indices"
          title={tl.toggles.indicesTitle}
        />
        <Toggle
          checked={state.showAddresses}
          onChange={() => handlers.toggle('showAddresses')}
          label={tl.toggles.addresses}
          glyph="addresses"
          title={tl.toggles.addressesTitle}
        />
        <Toggle
          checked={state.showNulls}
          onChange={() => handlers.toggle('showNulls')}
          label={tl.toggles.nulls}
          glyph="nulls"
          title={tl.toggles.nullsTitle}
        />
        <Toggle
          checked={state.animate}
          onChange={() => handlers.toggle('animate')}
          label={tl.toggles.animate}
          glyph="animate"
          title={tl.toggles.animateTitle}
        />
      </LabHeader>

      <main
        className={`relative ${labMain} animate-lab-swap min-[1281px]:min-h-0 min-[1281px]:flex-1 min-[1281px]:items-stretch min-[1281px]:grid-rows-[minmax(0,1fr)] min-[1281px]:pt-[16px] min-[1281px]:pb-[12px] ${
          lesson ? 'min-[1281px]:grid-cols-[340px_minmax(0,1fr)_360px]' : ''
        }`}
      >
        {lesson ? (
          <aside data-guide="context"
            className={`${labSide} ${labView === 'context' ? '' : labSideOff} min-[1281px]:min-h-0 min-[1281px]:overflow-y-auto min-[1281px]:overscroll-contain min-[1281px]:pb-[8px]`}
            aria-label={t.topic.lesson.main(lesson.lesson.index, lessonTitle(t, lesson.topic, lesson.lesson))}
          >
            <LessonPanel
              topic={lesson.topic}
              lesson={lesson.lesson}
              theory={lesson.theory}
              labMark={t.wordmarks.list.join('/')}
            />
          </aside>
        ) : (
          <aside data-guide="context" className={`${labSide} ${labView === 'context' ? '' : labSideOff}`}>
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
        )}

        <section className={`flex flex-col gap-[12px] min-w-0 min-[1281px]:min-h-0 ${labView === 'lab' ? '' : labStageOff}`}>
          <div className={heroCard} data-guide="operate">
            <div className={labCardBody}>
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
                initialOp={preset?.op}
              />
            </div>
          </div>

          <ListStage
            scene={scene}
            animate={state.animate}
            label={stageLabel}
            onPickNode={handlePickNode}
            onOpenRepresentations={() => setRepresentationsOpen(true)}
          />

          <div className={`${heroCard} ${labTraceDock}`} data-guide="trace">
            <div className={labCardBody}>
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

        <aside data-guide="analysis" className={`${labSide} ${labView === 'analysis' ? '' : labSideOff} max-[1280px]:col-[1/-1]`}>
          <ListAnalysisPanel
            analysis={analysis}
            invariants={invariants}
            lastStats={trace ? trace.stats : null}
            lastOp={trace ? opLabel(tl.ops, trace) : null}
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
            {t.wordmarks.list[0]}<span className="text-hero-muted">/</span>{t.wordmarks.list[1]}
          </span>
          <span className={labFooterItem}>{tl.footer.nodes(analysis.n)}</span>
          <span className={labFooterItem}>{tl.footer.links(analysis.links)}</span>
          <span className={labFooterItem}>{definition.badge}</span>
          {trace && (
            <span className={labFooterItem}>{t.tree.footer.step(state.stepIndex + 1, trace.steps.length)}</span>
          )}
        </footer>
      </div>

      <LabDock view={labView} onView={selectView} lesson={!!lesson} />
    </div>
  );
}
