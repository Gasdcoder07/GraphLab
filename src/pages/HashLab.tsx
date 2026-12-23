import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { LabHeader } from '../components/LabHeader';
import { LabDock, useLabView } from '../components/LabDock';
import { LabLava } from '../components/LabLava';
import { HashAnalysisPanel } from '../components/hash/HashAnalysisPanel';
import { HashOperationBar } from '../components/hash/HashOperationBar';
import { HashRepresentationModal } from '../components/hash/HashRepresentationModal';
import { HashStage } from '../components/hash/HashStage';
import { HashVariantPanel } from '../components/hash/HashVariantPanel';
import { StepControls } from '../components/tree/StepControls';
import { Toggle } from '../components/ui/Toggle';
import { isOpen } from '../lib/hash/types';
import { OP_NEEDS_KEY, type HashTrace } from '../state/hashReducer';
import { focusField } from '../lib/focusField';
import { formatMsg } from '../lib/msg';
import { useT } from '../prefs/PrefsProvider';
import type { Messages } from '../i18n';
import type { HashSession } from '../state/useHashSession';
import { LessonPanel, lessonTitle } from '../components/lesson/LessonContent';
import type { HashLessonLab, Lesson, Topic } from '../data/curriculum';
import type { LessonTheory } from '../i18n/es/lessons';
import { heroCard, heroGutter, labFooterItem, labCardBody, labMain, labSide, labSideOff, labStageOff, labTraceDock } from '../styles/ui';

/** Etiqueta de la operación para el análisis: `Insertar · 42`. */
function opLabel(ops: Messages['hash']['ops'], trace: HashTrace): string {
  const head = ops[trace.op];
  return OP_NEEDS_KEY[trace.op] && trace.key !== undefined ? `${head} · ${trace.key}` : head;
}

/** Lección que se muestra sobre el laboratorio (DESIGN.md XI.6). */
export interface HashLessonContext {
  topic: Topic;
  lesson: Lesson & { lab: HashLessonLab };
  theory: LessonTheory;
}

interface HashLabProps {
  session: HashSession;
  lesson?: HashLessonContext;
}

/** Laboratorio de tablas hash (HASH/LAB): estrategias de colisión, operaciones con traza y análisis en vivo. */
export function HashLab({ session, lesson }: HashLabProps) {
  const { state, definition, view, currentStep, analysis, invariants, canUndo, handlers } = session;
  const t = useT();
  const { view: labView, selectView, onGuideStop } = useLabView(!!lesson);
  const th = t.hash;
  const [representationsOpen, setRepresentationsOpen] = useState(false);
  const preset = lesson?.lesson.lab;
  const [keyText, setKeyText] = useState(preset?.value !== undefined ? String(preset.value) : '');
  const keyRef = useRef<HTMLInputElement | null>(null);
  const trace = state.trace;
  const model = state.models[state.variant];
  const openAddressing = isOpen(state.variant);

  const scene = useMemo(
    () => ({
      view,
      focus: currentStep?.focus ?? null,
      chainFocus: currentStep?.chainFocus ?? null,
      probes: currentStep?.probes ?? [],
      changed: currentStep?.changed ?? [],
      showIndices: state.showIndices,
      showProbes: state.showProbes,
      showClusters: state.showClusters,
    }),
    [view, currentStep, state.showIndices, state.showProbes, state.showClusters],
  );

  /* Clic sobre una clave: la carga en el campo, sin ejecutar. */
  const handlePickKey = useCallback((key: number) => {
    setKeyText(String(key));
    focusField(keyRef.current);
  }, []);

  const stageLabel = currentStep
    ? formatMsg(t.lib, currentStep.message)
    : model.size === 0
      ? th.stageEmpty
      : th.stageSummary(definition.name, analysis.n, analysis.m);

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
        topic="hash-maps"
        wordmark={lesson ? [t.wordmarks.lesson, lesson.lesson.index] : t.wordmarks.hash}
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
          checked={state.showProbes}
          onChange={() => handlers.toggle('showProbes')}
          label={th.toggles.probes}
          glyph="probes"
          title={th.toggles.probesTitle}
        />
        <Toggle
          checked={state.showClusters && openAddressing}
          onChange={() => handlers.toggle('showClusters')}
          label={th.toggles.clusters}
          glyph="clusters"
          title={openAddressing ? th.toggles.clustersTitle : th.toggles.clustersOff}
          disabled={!openAddressing}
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
              labMark={t.wordmarks.hash.join('/')}
            />
          </aside>
        ) : (
          <aside data-guide="context" className={`${labSide} ${labView === 'context' ? '' : labSideOff} min-[1281px]:min-h-0 min-[1281px]:overflow-y-auto`}>
            <HashVariantPanel
              variant={state.variant}
              definition={definition}
              m={model.m}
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
              <HashOperationBar
                keyText={keyText}
                onKeyChange={setKeyText}
                keyRef={keyRef}
                model={model}
                clearCapacity={state.params.m}
                notice={state.notice}
                canUndo={canUndo}
                onRun={(op) => handlers.run(op, keyText)}
                onUndo={handlers.undo}
                onClear={handlers.clear}
                initialOp={preset?.op}
              />
            </div>
          </div>

          <HashStage
            scene={scene}
            animate={state.animate}
            label={stageLabel}
            formula={currentStep?.formula ?? null}
            onPickKey={handlePickKey}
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
          <HashAnalysisPanel
            variant={state.variant}
            analysis={analysis}
            invariants={invariants}
            lastStats={trace ? trace.stats : null}
            lastOp={trace ? opLabel(th.ops, trace) : null}
          />
        </aside>
      </main>

      <HashRepresentationModal
        open={representationsOpen}
        view={view}
        focus={currentStep?.focus ?? null}
        tab={state.representationTab}
        onTab={handlers.setReprTab}
        onClose={() => setRepresentationsOpen(false)}
      />

      <div className={`relative w-full ${heroGutter}`}>
        <footer className="flex flex-wrap items-center justify-between gap-y-3 gap-x-[24px] w-full max-w-[1640px] mx-auto pt-[24px] pb-[28px] min-[1281px]:pt-[12px] min-[1281px]:pb-[12px] border-t border-hero-line">
          <span className="font-display-hero text-[22px] leading-none tracking-[0.02em] text-hero-text">
            {t.wordmarks.hash[0]}<span className="text-hero-muted">/</span>{t.wordmarks.hash[1]}
          </span>
          <span className={labFooterItem}>{th.footer.keys(analysis.n)}</span>
          <span className={labFooterItem}>{th.footer.slots(analysis.m)}</span>
          <span className={labFooterItem}>{th.footer.alpha(analysis.alpha)}</span>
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
