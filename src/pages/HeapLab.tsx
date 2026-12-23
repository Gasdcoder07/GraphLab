import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { LabHeader } from '../components/LabHeader';
import { LabDock, useLabView } from '../components/LabDock';
import { LabLava } from '../components/LabLava';
import { ArrayStrip, type ArrayCell } from '../components/array/ArrayStrip';
import { HeapAnalysisPanel } from '../components/heap/HeapAnalysisPanel';
import { HeapOperationBar } from '../components/heap/HeapOperationBar';
import { HeapVariantPanel } from '../components/heap/HeapVariantPanel';
import { LessonPanel, lessonTitle } from '../components/lesson/LessonContent';
import { StepControls } from '../components/tree/StepControls';
import { TreeStage } from '../components/tree/TreeStage';
import { Toggle } from '../components/ui/Toggle';
import type { HeapLessonLab, Lesson, Topic } from '../data/curriculum';
import type { Messages } from '../i18n';
import type { LessonTheory } from '../i18n/es/lessons';
import { toTreeView } from '../lib/heaps/trace';
import { focusField } from '../lib/focusField';
import { formatMsg } from '../lib/msg';
import type { NodeId, TreeView } from '../lib/trees/types';
import { useT } from '../prefs/PrefsProvider';
import type { HeapTrace } from '../state/heapReducer';
import type { HeapSession } from '../state/useHeapSession';
import { heroCard, heroGutter, labFooterItem, labCardBody, labMain, labSide, labSideOff, labStageOff, labTraceDock } from '../styles/ui';

/** Etiqueta de la operación para el análisis: `Insertar · 5`, `Construir · 10 claves`. */
function opLabel(t: Messages, trace: HeapTrace): string {
  const name = t.heap.ops[trace.op];
  if (trace.op === 'insert' && trace.value !== undefined) return `${name} · ${trace.value}`;
  if (trace.op === 'build' && trace.count !== undefined) return `${name} · ${t.heap.footer.keys(trace.count)}`;
  return name;
}

/** Lección que se muestra sobre el laboratorio (DESIGN.md XI.6). */
export interface HeapLessonContext {
  topic: Topic;
  lesson: Lesson & { lab: HeapLessonLab };
  theory: LessonTheory;
}

interface HeapLabProps {
  session: HeapSession;
  lesson?: HeapLessonContext;
}

/** Laboratorio de heaps (HEAP/LAB, DESIGN.md Parte XII): árbol y arreglo sincronizados, con traza. */
export function HeapLab({ session, lesson }: HeapLabProps) {
  const { state, definition, snapshot, currentStep, analysis, invariants, canUndo, handlers } = session;
  const t = useT();
  const { view: labView, selectView, onGuideStop } = useLabView(!!lesson);
  const th = t.heap;
  const preset = lesson?.lesson.lab;
  const [text, setText] = useState(() =>
    preset?.op === 'build' ? (preset.values ?? '') : preset?.value !== undefined ? String(preset.value) : '',
  );
  const [hover, setHover] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const trace = state.trace;
  const model = state.models[state.variant];

  /* El árbol solo dibuja el heap; sin `Índices` se quitan las etiquetas [i]. */
  const view = useMemo<TreeView>(() => {
    const base = toTreeView(snapshot);
    if (state.showIndices) return base;
    const nodes: TreeView['nodes'] = {};
    for (const [id, node] of Object.entries(base.nodes)) nodes[Number(id)] = { ...node, badge: undefined };
    return { ...base, nodes };
  }, [snapshot, state.showIndices]);

  const focus = currentStep?.focus ?? [];
  const path = currentStep?.path ?? [];
  const scene = useMemo(
    () => ({
      view,
      variant: 'heap' as const,
      focus,
      path,
      pivot: currentStep?.pivot,
      showKeys: true,
      showHeight: false,
      showNulls: false,
    }),
    // focus y path salen del paso actual.
    [view, currentStep],
  );

  const cells = useMemo<ArrayCell[]>(
    () =>
      snapshot.items.map((value, i) => ({
        value: String(value),
        state: focus.includes(i)
          ? 'focus'
          : i >= snapshot.heapSize
            ? 'fixed'
            : path.includes(i)
              ? 'path'
              : 'normal',
      })),
    // focus y path salen del paso actual.
    [snapshot, currentStep],
  );

  const pick = useCallback(
    (i: number) => {
      const value = snapshot.items[i];
      if (value === undefined) return;
      setText(String(value));
      focusField(inputRef.current);
    },
    [snapshot],
  );
  const handlePickNode = useCallback((id: NodeId) => pick(id), [pick]);

  const stageLabel = currentStep
    ? formatMsg(t.lib, currentStep.message)
    : snapshot.items.length === 0
      ? th.stageEmpty
      : th.stageSummary(definition.name, analysis.heapSize);

  const navIndex = hover ?? currentStep?.focus[0] ?? 0;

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

  const title = lesson ? lessonTitle(t, lesson.topic, lesson.lesson) : null;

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
        topic="heaps"
        wordmark={lesson ? [t.wordmarks.lesson, lesson.lesson.index] : t.wordmarks.heap}
        subtitle={title ?? th.subtitle}
        guide={{ lesson: !!lesson }}
        onGuideStop={onGuideStop}
      >
        <Toggle
          checked={state.showIndices}
          onChange={() => handlers.toggle('showIndices')}
          label={th.toggles.indices}
          glyph="indices"
          title={th.toggles.indicesTitle}
        />
        <Toggle
          checked={state.animate}
          onChange={() => handlers.toggle('animate')}
          label={th.toggles.animate}
          glyph="animate"
          title={th.toggles.animateTitle}
        />
      </LabHeader>

      <main
        className={`relative ${labMain} animate-lab-swap min-[1281px]:min-h-0 min-[1281px]:flex-1 min-[1281px]:items-stretch min-[1281px]:grid-rows-[minmax(0,1fr)] min-[1281px]:pt-[16px] min-[1281px]:pb-[12px] ${
          lesson ? 'min-[1281px]:grid-cols-[340px_minmax(0,1fr)_360px]' : ''
        }`}
      >
        {lesson && title ? (
          <aside data-guide="context"
            className={`${labSide} ${labView === 'context' ? '' : labSideOff} min-[1281px]:min-h-0 min-[1281px]:overflow-y-auto min-[1281px]:overscroll-contain min-[1281px]:pb-[8px]`}
            aria-label={t.topic.lesson.main(lesson.lesson.index, title)}
          >
            <LessonPanel
              topic={lesson.topic}
              lesson={lesson.lesson}
              theory={lesson.theory}
              labMark={t.wordmarks.heap.join('/')}
            />
          </aside>
        ) : (
          <aside data-guide="context" className={`${labSide} ${labView === 'context' ? '' : labSideOff}`}>
            <HeapVariantPanel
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
              <HeapOperationBar
                variant={state.variant}
                text={text}
                onTextChange={setText}
                inputRef={inputRef}
                size={model.items.length}
                heapSize={model.heapSize}
                root={model.heapSize > 0 ? model.items[0] : null}
                notice={state.notice}
                canUndo={canUndo}
                onRun={handlers.run}
                onUndo={handlers.undo}
                onClear={handlers.clear}
                initialOp={preset?.op}
              />
            </div>
          </div>

          <TreeStage
            scene={scene}
            animate={state.animate}
            label={stageLabel}
            onPickNode={handlePickNode}
            hint={th.stage.hint}
            externalHoverId={hover}
            onHoverChange={setHover}
            legendExtra={
              <span className="inline-flex items-center gap-[6px] whitespace-nowrap">
                <span className="inline-block w-[10px] h-[10px] rounded-[2px] shadow-[inset_0_0_0_1px_var(--hero-line)] bg-[repeating-linear-gradient(135deg,var(--hero-line)_0_2px,transparent_2px_6px)]" />
                {th.stage.legend.sorted}
              </span>
            }
          >
            <div className="border-t border-hero-line mx-[8px] mt-[8px]">
              <span className="block px-[16px] pt-[10px] font-mono text-[10px] tracking-[0.16em] uppercase text-hero-faint">
                {th.stage.array}
              </span>
              <ArrayStrip
                cells={cells}
                showIndices={state.showIndices}
                hoverIndex={hover}
                onHover={setHover}
                onPick={pick}
                label={th.stage.arrayLabel(cells.length)}
                emptyText={th.stage.arrayEmpty}
              />
            </div>
          </TreeStage>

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
          <HeapAnalysisPanel
            variant={state.variant}
            analysis={analysis}
            invariants={invariants}
            navIndex={navIndex}
            lastStats={trace ? trace.stats : null}
            lastOp={trace ? opLabel(t, trace) : null}
          />
        </aside>
      </main>

      <div className={`relative w-full ${heroGutter}`}>
        <footer className="flex flex-wrap items-center justify-between gap-y-3 gap-x-[24px] w-full max-w-[1640px] mx-auto pt-[24px] pb-[28px] min-[1281px]:pt-[12px] min-[1281px]:pb-[12px] border-t border-hero-line">
          <span className="font-display-hero text-[22px] leading-none tracking-[0.02em] text-hero-text">
            {t.wordmarks.heap[0]}
            <span className="text-hero-muted">/</span>
            {t.wordmarks.heap[1]}
          </span>
          <span className={labFooterItem}>{th.footer.keys(analysis.heapSize)}</span>
          <span className={labFooterItem}>{th.footer.height(analysis.height)}</span>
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
