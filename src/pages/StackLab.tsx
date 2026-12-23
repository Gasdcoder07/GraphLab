import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { LabHeader } from '../components/LabHeader';
import { LabDock, useLabView } from '../components/LabDock';
import { LabLava } from '../components/LabLava';
import type { ArrayCell } from '../components/array/ArrayStrip';
import { LessonPanel, lessonTitle } from '../components/lesson/LessonContent';
import { ListStage } from '../components/list/ListStage';
import { ArrayStage } from '../components/stack/ArrayStage';
import { StackAnalysisPanel } from '../components/stack/StackAnalysisPanel';
import { StackOperationBar } from '../components/stack/StackOperationBar';
import { StackVariantPanel } from '../components/stack/StackVariantPanel';
import { StepControls } from '../components/tree/StepControls';
import { Toggle } from '../components/ui/Toggle';
import type { Lesson, StackLessonLab, Topic } from '../data/curriculum';
import type { LessonTheory } from '../i18n/es/lessons';
import { toView } from '../lib/lists/trace';
import type { NodeId } from '../lib/lists/types';
import { focusField } from '../lib/focusField';
import { formatMsg } from '../lib/msg';
import { rearOf, type ArrayModel, type StackStep, type StackVariant } from '../lib/stacks/types';
import { useT } from '../prefs/PrefsProvider';
import type { StackTrace } from '../state/stackReducer';
import type { StackSession } from '../state/useStackSession';
import { heroCard, heroGutter, labFooterItem, labCardBody, labMain, labSide, labSideOff, labStageOff, labTraceDock } from '../styles/ui';

/** Lección que se muestra sobre el laboratorio (DESIGN.md XI.6). */
export interface StackLessonContext {
  topic: Topic;
  lesson: Lesson & { lab: StackLessonLab };
  theory: LessonTheory;
}

interface StackLabProps {
  session: StackSession;
  lesson?: StackLessonContext;
}

const LEGEND_ITEM = 'inline-flex items-center gap-[6px] whitespace-nowrap';

/** Celdas y marcadores (`top`, `front`, `rear`) del arreglo de una variante. */
function arrayScene(variant: StackVariant, array: ArrayModel, step: StackStep | null) {
  const focus = step?.repr === 'array' ? step.focus : [];
  const copied = step?.repr === 'array' ? step.copied : [];
  const cells: ArrayCell[] = array.cells.map((value, i) => ({
    value: value === null ? null : String(value),
    state: focus.includes(i) ? 'focus' : copied.includes(i) ? 'path' : value === null ? 'empty' : 'normal',
  }));
  const markers: Record<number, string[]> = {};
  const mark = (i: number, name: string) => (markers[i] = [...(markers[i] ?? []), name]);
  if (variant === 'stack-array') {
    if (array.size > 0) mark(array.size - 1, 'top');
  } else {
    if (array.size > 0) mark(array.front, 'front');
    if (array.size < array.cells.length) mark(rearOf(array), 'rear');
  }
  return { cells, markers };
}

/** Etiqueta de la operación para el análisis: `Apilar · 30`. */
function opLabel(ops: Record<string, string>, trace: StackTrace): string {
  return trace.value !== undefined ? `${ops[trace.op]} · ${trace.value}` : ops[trace.op];
}

/** Laboratorio de pilas y colas (PILA/LAB, DESIGN.md Parte XIII). */
export function StackLab({ session, lesson }: StackLabProps) {
  const { state, definition, currentStep, analysis, invariants, canUndo, handlers } = session;
  const t = useT();
  const { view: labView, selectView, onGuideStop } = useLabView(!!lesson);
  const ts = t.stack;
  const preset = lesson?.lesson.lab;
  const [text, setText] = useState(() => (preset?.value !== undefined ? String(preset.value) : ''));
  const inputRef = useRef<HTMLInputElement | null>(null);
  const trace = state.trace;
  const model = state.models[state.variant];

  const listScene = useMemo(() => {
    if (model.repr !== 'list') return null;
    const step = currentStep?.repr === 'list' ? currentStep : null;
    const queueLike = model.variant !== 'stack-list';
    return {
      view: step ? step.view : toView(model.list),
      focus: step?.focus ?? [],
      path: step?.path ?? [],
      pointers: step?.pointers ?? {},
      changed: step?.changed ?? [],
      showIndices: state.showIndices,
      showAddresses: false,
      showNulls: state.showNulls,
      aliases: queueLike
        ? { head: ts.stage.aliases.front, tail: ts.stage.aliases.rear }
        : { head: ts.stage.aliases.top, tail: null },
    };
  }, [model, currentStep, state.showIndices, state.showNulls, ts]);

  const array = model.repr === 'array' ? (currentStep?.repr === 'array' ? currentStep.array : model.array) : null;
  const arrayView = useMemo(
    () => (array ? arrayScene(state.variant, array, currentStep) : null),
    [array, state.variant, currentStep],
  );

  const pickValue = useCallback((value: number | null | undefined) => {
    if (value === null || value === undefined) return;
    setText(String(value));
    focusField(inputRef.current);
  }, []);
  const handlePickNode = useCallback(
    (id: NodeId) => pickValue(listScene?.view.nodes[id]?.value),
    [listScene, pickValue],
  );

  const stageLabel = currentStep
    ? formatMsg(t.lib, currentStep.message)
    : analysis.n === 0
      ? ts.stageEmpty(definition.name)
      : ts.stageSummary(definition.name, analysis.n);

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
        topic={lesson?.topic.id ?? 'stacks-queues'}
        wordmark={lesson ? [t.wordmarks.lesson, lesson.lesson.index] : t.wordmarks.stack}
        subtitle={title ?? ts.subtitle}
        guide={{ lesson: !!lesson }}
        onGuideStop={onGuideStop}
      >
        <Toggle
          checked={state.showIndices}
          onChange={() => handlers.toggle('showIndices')}
          label={ts.toggles.indices}
          glyph="indices"
          title={ts.toggles.indicesTitle}
        />
        <Toggle
          checked={state.showNulls}
          onChange={() => handlers.toggle('showNulls')}
          label={ts.toggles.nulls}
          glyph="nulls"
          title={model.repr === 'list' ? ts.toggles.nullsTitle : ts.toggles.nullsDisabled}
          disabled={model.repr !== 'list'}
        />
        <Toggle
          checked={state.animate}
          onChange={() => handlers.toggle('animate')}
          label={ts.toggles.animate}
          glyph="animate"
          title={ts.toggles.animateTitle}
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
              labMark={t.wordmarks.stack.join('/')}
            />
          </aside>
        ) : (
          <aside data-guide="context" className={`${labSide} ${labView === 'context' ? '' : labSideOff}`}>
            <StackVariantPanel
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
              <StackOperationBar
                variant={state.variant}
                text={text}
                onTextChange={setText}
                inputRef={inputRef}
                analysis={analysis}
                notice={state.notice}
                canUndo={canUndo}
                onRun={handlers.run}
                onUndo={handlers.undo}
                onClear={handlers.clear}
                initialOp={preset?.op}
              />
            </div>
          </div>

          {listScene ? (
            <ListStage
              scene={listScene}
              animate={state.animate}
              label={stageLabel}
              onPickNode={handlePickNode}
              hint={ts.stage.hintList}
            />
          ) : arrayView && array ? (
            <ArrayStage
              cells={arrayView.cells}
              markers={arrayView.markers}
              showIndices={state.showIndices}
              label={stageLabel}
              arrayLabel={ts.stage.arrayLabel(array.size, array.cells.length)}
              emptyText={ts.stage.arrayEmpty}
              hint={state.variant === 'queue-ring' ? ts.stage.hintRing : ts.stage.hintArray}
              footnote={state.variant === 'queue-ring' ? `[${array.cells.length - 1}] → [0] ↺ · m = ${array.cells.length}` : undefined}
              onPick={(i) => pickValue(array.cells[i])}
              legend={
                <>
                  <span className={LEGEND_ITEM}>
                    <span className="inline-block w-[12px] h-[12px] rounded-[2px] bg-[var(--hero-inset)] shadow-[inset_0_0_0_1px_var(--hero-line)]" />
                    {ts.stage.legend.cell}
                  </span>
                  <span className={LEGEND_ITEM}>
                    <span className="inline-block w-[12px] h-[12px] rounded-[2px] border border-dashed border-hero-line" />
                    {ts.stage.legend.empty}
                  </span>
                  <span className={LEGEND_ITEM}>
                    <span className="inline-block w-[12px] h-[12px] rounded-[2px] bg-hero-text" />
                    {ts.stage.legend.focus}
                  </span>
                  {state.variant === 'stack-array' && (
                    <span className={LEGEND_ITEM}>
                      <span className="inline-block w-[12px] h-[12px] rounded-[2px] shadow-[inset_0_0_0_1.5px_var(--hero-text)]" />
                      {ts.stage.legend.copied}
                    </span>
                  )}
                </>
              }
            />
          ) : null}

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
          <StackAnalysisPanel
            variant={state.variant}
            analysis={analysis}
            invariants={invariants}
            lastStats={trace ? trace.stats : null}
            lastOp={trace ? opLabel(ts.ops, trace) : null}
          />
        </aside>
      </main>

      <div className={`relative w-full ${heroGutter}`}>
        <footer className="flex flex-wrap items-center justify-between gap-y-3 gap-x-[24px] w-full max-w-[1640px] mx-auto pt-[24px] pb-[28px] min-[1281px]:pt-[12px] min-[1281px]:pb-[12px] border-t border-hero-line">
          <span className="font-display-hero text-[22px] leading-none tracking-[0.02em] text-hero-text">
            {t.wordmarks.stack[0]}
            <span className="text-hero-muted">/</span>
            {t.wordmarks.stack[1]}
          </span>
          <span className={labFooterItem}>{ts.footer.elements(analysis.n)}</span>
          {analysis.capacity !== null && <span className={labFooterItem}>{ts.footer.capacity(analysis.capacity)}</span>}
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
