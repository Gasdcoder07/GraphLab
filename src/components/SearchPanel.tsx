import { useState, type FormEvent } from 'react';
import type { SearchKind, SearchStep } from '../lib/graphSearch';
import type { GraphNode, GraphSearchState } from '../types';
import { useT } from '../prefs/PrefsProvider';
import { OpSegment, type OpOption } from './ops/OpSegment';
import { OpPreview, RunButton } from './ops/OpRun';
import { StepControls } from './tree/StepControls';
import { Icon } from './ui/Icon';
import { heroCard, labCardBody, heroField, heroMeta, heroPill, heroPillGhost } from '../styles/ui';

interface SearchPanelProps {
  nodes: GraphNode[];
  kind: SearchKind;
  search: GraphSearchState | null;
  step: SearchStep | null;
  /** Vista Ḡ activa: no se recorre. */
  locked: boolean;
  handlers: {
    setKind: (kind: SearchKind) => void;
    run: (kind: SearchKind, start: number) => void;
    stepTo: (index: number) => void;
    stepNext: () => void;
    stepPrev: () => void;
    setPlaying: (playing: boolean) => void;
    clear: () => void;
  };
}

const CHIP =
  'inline-flex items-center h-[24px] px-[9px] rounded-full font-mono text-[11px] tabular-nums bg-[var(--hero-inset)] text-hero-secondary';
const CHIP_ACTIVE = 'bg-hero-text text-hero-ink font-semibold';
const ROW_LABEL = `${heroMeta} w-[64px] flex-none`;

/**
 * Recorridos de GRAFO/LAB (DESIGN.md VI.11): BFS o DFS desde un origen, con
 * traza paso a paso. Sigue el patrón «operación primero» (VI.10): tipo de
 * recorrido, origen y un único botón de ejecución; debajo, controles de paso
 * y la estructura auxiliar (cola o pila) y el orden de visita del paso.
 */
export function SearchPanel({ nodes, kind, search, step, locked, handlers }: SearchPanelProps) {
  const t = useT();
  const ts = t.graph.search;
  const [chosenStart, setChosenStart] = useState<number | null>(null);
  /* Si el origen elegido desaparece, cae al primer vértice. */
  const start =
    chosenStart !== null && nodes.some((node) => node.id === chosenStart) ? chosenStart : (nodes[0]?.id ?? null);
  const label = (id: number) => nodes.find((node) => node.id === id)?.label ?? '?';

  const blocked = locked ? ts.locked : nodes.length === 0 ? ts.empty : null;
  const options: Array<OpOption<SearchKind>> = (['bfs', 'dfs'] as const).map((id) => ({
    id,
    label: ts.kinds[id],
    title: ts.titles[id],
  }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (blocked === null && start !== null) handlers.run(kind, start);
  };

  const preview = blocked ?? (start !== null ? ts.preview[kind](label(start)) : null);
  const traceKind = search?.trace.kind ?? kind;

  return (
    <section className={heroCard} data-guide="trace" aria-label={ts.label}>
      <div className={`${labCardBody} flex flex-col gap-[12px]`}>
        <div className="flex flex-col gap-[10px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <OpSegment options={options} value={kind} onChange={handlers.setKind} label={ts.kindsLabel} />
            {search && (
              <button
                type="button"
                className={`${heroPill} ${heroPillGhost}`}
                onClick={handlers.clear}
                title={ts.clearTitle}
              >
                <Icon name="clear" size={15} />
                {ts.clear}
              </button>
            )}
          </div>

          <form className="flex flex-wrap items-center gap-2" onSubmit={submit} aria-label={ts.formLabel}>
            <label className="inline-flex items-center gap-[10px] min-w-0">
              <span className={heroMeta}>{ts.start}</span>
              <select
                className={`${heroField} pr-[10px] min-w-[96px] cursor-pointer disabled:cursor-default disabled:opacity-35`}
                value={start ?? ''}
                onChange={(event) => setChosenStart(Number(event.target.value))}
                disabled={nodes.length === 0}
                title={nodes.length === 0 ? ts.empty : ts.startTitle}
              >
                {nodes.map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.label}
                  </option>
                ))}
              </select>
            </label>
            <RunButton
              icon="play"
              label={ts.run[kind]}
              arg={start !== null ? label(start) : undefined}
              disabled={blocked !== null}
              title={blocked ?? ts.runTitle}
            />
          </form>

          <OpPreview notice={null} preview={preview} hint={ts.hint} />
        </div>

        <div className="pt-[12px] border-t border-hero-line">
          <StepControls
            steps={search ? search.trace.steps : null}
            index={search?.index ?? 0}
            playing={search?.playing ?? false}
            onFirst={() => handlers.stepTo(0)}
            onPrev={handlers.stepPrev}
            onToggle={() => handlers.setPlaying(!(search?.playing ?? false))}
            onNext={handlers.stepNext}
            onLast={() => handlers.stepTo(Number.MAX_SAFE_INTEGER)}
          />
        </div>

        {search && step && (
          <dl className="m-0 flex flex-col gap-[8px]">
            <div className="flex items-start gap-[10px]">
              <dt className={`${ROW_LABEL} leading-[24px]`}>{traceKind === 'bfs' ? ts.queue : ts.stack}</dt>
              <dd className="m-0 flex flex-wrap items-center gap-[6px] min-w-0">
                {step.frontier.length === 0 ? (
                  <span className={`${heroMeta} leading-[24px]`}>∅</span>
                ) : (
                  <>
                    <span className={`${heroMeta} leading-[24px]`}>{traceKind === 'bfs' ? ts.front : ts.bottom}</span>
                    {step.frontier.map((id, i) => {
                      /* Lo próximo que sale: frente de la cola o tope de la pila. */
                      const next = traceKind === 'bfs' ? i === 0 : i === step.frontier.length - 1;
                      return (
                        <span key={`${id}-${i}`} className={`${CHIP} ${next ? CHIP_ACTIVE : ''}`}>
                          {label(id)}
                        </span>
                      );
                    })}
                    <span className={`${heroMeta} leading-[24px]`}>{traceKind === 'bfs' ? ts.rear : ts.top}</span>
                  </>
                )}
              </dd>
            </div>
            <div className="flex items-start gap-[10px]">
              <dt className={`${ROW_LABEL} leading-[24px]`}>{ts.order}</dt>
              <dd className="m-0 flex flex-wrap items-center gap-[6px] min-w-0">
                {step.discovered.map((id, i) => (
                  <span key={id} className={`${CHIP} ${step.current === id ? CHIP_ACTIVE : ''}`}>
                    <span className="opacity-60 mr-[5px]">{i + 1}</span>
                    {label(id)}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </section>
  );
}
