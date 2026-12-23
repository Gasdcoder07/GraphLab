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
import type { NodeId } from '../lib/trees/types';
import type { TreeSession } from '../state/useTreeSession';
import { heroCard, heroGutter, labFooterItem, labCardBody, labMain, labSide, labSideOff, labStageOff, labTraceDock } from '../styles/ui';
import { LabDock, useLabView } from '../components/LabDock';
import { LabLava } from '../components/LabLava';
import { useT } from '../prefs/PrefsProvider';
import { focusField } from '../lib/focusField';
import { formatMsg } from '../lib/msg';
import { LessonPanel, lessonTitle } from '../components/lesson/LessonContent';
import type { Lesson, Topic, TreeLessonLab } from '../data/curriculum';
import type { LessonTheory } from '../i18n/es/lessons';

/** Lección que se muestra sobre el laboratorio (DESIGN.md XI.6). */
export interface TreeLessonContext {
  topic: Topic;
  lesson: Lesson & { lab: TreeLessonLab };
  theory: LessonTheory;
}

interface TreeLabProps {
  session: TreeSession;
  lesson?: TreeLessonContext;
}

/** Laboratorio de árboles (ÁRBOL/LAB): variantes, operaciones con traza y análisis en vivo. */
export function TreeLab({ session, lesson }: TreeLabProps) {
  const { state, definition, view, currentStep, analysis, invariants, canUndo, handlers } = session;
  const t = useT();
  const { view: labView, selectView, onGuideStop } = useLabView(!!lesson);
  const tt = t.tree;
  const [representationsOpen, setRepresentationsOpen] = useState(false);
  const preset = lesson?.lesson.lab;
  const [opText, setOpText] = useState(preset?.key ?? '');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const trace = state.trace;
  const isTrie = state.variant === 'trie';
  /* Forma binaria (con huecos NIL/nulos): BST, AVL y rojo-negro. */
  const isBinary = ['bst', 'avl', 'rb'].includes(state.variant);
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
      focusField(inputRef.current);
    },
    [view, state.variant],
  );

  const stageLabel = currentStep
    ? formatMsg(t.lib, currentStep.message)
    : isEmpty
      ? tt.stageEmpty
      : tt.stageSummary(definition.name, analysis.n, isTrie);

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

  const lastOp = trace ? `${tt.ops[trace.op]} ${t.lib.keyLabel(trace.key)}` : null;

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
        topic="trees"
        wordmark={lesson ? [t.wordmarks.lesson, lesson.lesson.index] : t.wordmarks.tree}
        subtitle={title ?? tt.subtitle}
        guide={{ lesson: !!lesson }}
        onGuideStop={onGuideStop}
      >
        <Toggle
          checked={state.showKeys}
          onChange={() => handlers.toggle('showKeys')}
          label={tt.toggles.keys}
          glyph="keys"
          title={tt.toggles.keysTitle}
        />
        <Toggle
          checked={state.showHeight}
          onChange={() => handlers.toggle('showHeight')}
          label={tt.toggles.height}
          glyph="height"
          title={tt.toggles.heightTitle}
        />
        <Toggle
          checked={state.showNulls}
          onChange={() => handlers.toggle('showNulls')}
          label={tt.toggles.nulls}
          glyph="nulls"
          disabled={!isBinary}
          title={isBinary ? tt.toggles.nullsTitle : tt.toggles.nullsDisabled}
        />
        <Toggle
          checked={state.animate}
          onChange={() => handlers.toggle('animate')}
          label={tt.toggles.animate}
          glyph="animate"
          title={tt.toggles.animateTitle}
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
              labMark={t.wordmarks.tree.join('/')}
            />
          </aside>
        ) : (
          <aside data-guide="context" className={`${labSide} ${labView === 'context' ? '' : labSideOff}`}>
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
        )}

        <section className={`flex flex-col gap-[12px] min-w-0 min-[1281px]:min-h-0 ${labView === 'lab' ? '' : labStageOff}`}>
          <div className={heroCard} data-guide="operate">
            <div className={labCardBody}>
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
                initialOp={preset?.op}
              />
            </div>
          </div>

          <TreeStage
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
            {t.wordmarks.tree[0]}<span className="text-hero-muted">/</span>{t.wordmarks.tree[1]}
          </span>
          <span className={labFooterItem}>{tt.footer.count(analysis.n, isTrie)}</span>
          <span className={labFooterItem}>h {analysis.height}</span>
          <span className={labFooterItem}>{definition.badge}</span>
          {trace && <span className={labFooterItem}>{tt.footer.step(state.stepIndex + 1, trace.steps.length)}</span>}
        </footer>
      </div>

      <LabDock view={labView} onView={selectView} lesson={!!lesson} />
    </div>
  );
}
