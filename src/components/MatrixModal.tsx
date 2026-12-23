import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import type { GraphAnalysis } from '../lib/analysis';
import {
  buildAdjacencyMatrix,
  buildIncidenceMatrix,
} from '../lib/matrices';
import { buildAdjacencyList } from '../lib/graphSearch';
import { MAX_PARALLEL_EDGES } from '../state/graphReducer';
import type { GraphEdge, GraphState, MatrixTab } from '../types';
import { Icon } from './ui/Icon';
import { LabCardHead } from './ui/LabCardHead';
import { StatusPill } from './ui/StatusPill';
import { useT } from '../prefs/PrefsProvider';
import {
  heroCard,
  heroCardBody,
  heroFocus,
  heroIconPill,
  heroInset,
  heroMeta,
  heroPill,
  heroPillGhost,
  heroPillNormal,
  heroSegment,
  heroSegmentActive,
  heroSegmentItem,
  heroSegmentNormal,
  matrixCell,
} from '../styles/ui';

interface MatrixModalProps {
  open: boolean;
  state: GraphState;
  analysis: GraphAnalysis;
  onClose: () => void;
  onTab: (tab: MatrixTab) => void;
  onSetAdjacency: (u: number, v: number, count: number) => void;
  onSetEdgeEndpoints: (id: number, u: number, v: number) => void;
  onDeleteEdge: (id: number) => void;
  onAddNode: () => void;
}

/** Extremo «tomado» en M a la espera de la fila de destino. */
interface PendingEndpoint {
  edgeId: number;
  nodeId: number;
  role: 'u' | 'v';
}


const MATRIX_TAB = `${heroSegmentItem} flex-1`;

const MATRIX_HEAD =
  'bg-[var(--hero-matrix-head)] text-hero-muted font-semibold w-[30px] h-[30px] p-0 border-r border-b border-hero-line';

const MATRIX_TH = `${MATRIX_HEAD} sticky top-0 z-2`;

const CELL_BUTTON =
  `block w-full h-full min-w-[30px] min-h-[30px] p-0 border-0 bg-transparent text-inherit [font:inherit] cursor-pointer ${heroFocus} focus-visible:outline-offset-[-2px] ` +
  'disabled:cursor-default';

/* Codificación por inversión, contorno y tramado (DESIGN.md §6.10), nunca color. */
function cellClass(value: number, tab: MatrixTab): string {
  const base = matrixCell;
  const on = 'bg-hero-text text-hero-ink font-bold';
  const off = 'bg-transparent text-hero-faint';
  if (tab === 'adj') {
    if (value > 1) return `${base} ${on} shadow-[inset_0_0_0_2px_var(--hero-ink)]`;
    return value > 0 ? `${base} ${on}` : `${base} ${off}`;
  }

  if (value === 2) return `${base} ${on} bg-[image:var(--dots-black-40)]`;
  if (value > 0) return `${base} ${on}`;
  if (value < 0)
    return `${base} bg-hero-ink text-hero-text font-bold shadow-[inset_0_0_0_1px_var(--hero-text-muted)]`;
  return `${base} ${off}`;
}

/** Extremo seleccionado: contorno discontinuo en el color del texto (forma, no color). */
const PENDING_CELL =
  'outline-2! outline-dashed! outline-current! outline-offset-[-5px]!';

export function MatrixModal({
  open,
  state,
  analysis,
  onClose,
  onTab,
  onSetAdjacency,
  onSetEdgeEndpoints,
  onDeleteEdge,
  onAddNode,
}: MatrixModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { nodes, edges, directed, matrixTab } = state;
  const locked = state.complement.active;
  const tm = useT().graph.matrix;
  const n = nodes.length;
  const m = edges.length;
  const [pending, setPending] = useState<PendingEndpoint | null>(null);

  /* Diálogo nativo: capa superior, foco atrapado y Esc sin código propio. */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  /* Una selección pendiente pierde sentido si cambia la pestaña o la arista. */
  useEffect(() => {
    setPending(null);
  }, [matrixTab, directed, open, locked]);

  const pendingEdge = pending
    ? edges.find((edge) => edge.id === pending.edgeId)
    : undefined;
  const activePending = pendingEdge ? pending : null;

  const matrix = useMemo(() => {
    /* Cerrado no se calcula: `nodes` cambia en cada cuadro de un arrastre. */
    if (!open) return [];
    if (matrixTab === 'adj') {
      return buildAdjacencyMatrix(nodes, edges, directed, analysis.idToIndex);
    }
    if (matrixTab === 'list') return [];
    return buildIncidenceMatrix(nodes, edges, directed, analysis.idToIndex);
  }, [open, nodes, edges, directed, matrixTab, analysis.idToIndex]);

  /* Lista de adyacencia: el mismo orden en que BFS y DFS examinan los vecinos. */
  const adjacencyList = useMemo(
    () => (open && matrixTab === 'list' ? buildAdjacencyList(nodes, edges, directed) : null),
    [open, nodes, edges, directed, matrixTab],
  );
  const listEntries = adjacencyList
    ? [...adjacencyList.values()].reduce((sum, entries) => sum + entries.length, 0)
    : 0;

  const caption =
    matrixTab === 'adj'
      ? tm.captionAdj(n)
      : matrixTab === 'list'
        ? directed
          ? tm.captionListDirected(n, listEntries)
          : tm.captionList(n, listEntries)
        : directed
          ? tm.captionIncDirected(n, m)
          : tm.captionInc(n, m);

  const hint =
    matrixTab === 'adj'
      ? `${tm.hintAdj(MAX_PARALLEL_EDGES)}${directed ? '' : tm.hintSymmetric}`
      : matrixTab === 'list'
        ? tm.hintList
        : directed
          ? tm.hintIncDirected
          : tm.hintInc;

  const label = (id: number) =>
    nodes.find((node) => node.id === id)?.label ?? '?';

  /* ---- Adyacencia ------------------------------------------------------ */

  const stepAdjacency = (u: number, v: number, value: number, delta: number) =>
    onSetAdjacency(u, v, value + delta);

  const handleAdjClick = (
    event: MouseEvent<HTMLButtonElement>,
    u: number,
    v: number,
    value: number,
  ) => {
    stepAdjacency(u, v, value, event.shiftKey ? -1 : 1);
  };

  const handleAdjContext = (
    event: MouseEvent<HTMLButtonElement>,
    u: number,
    v: number,
    value: number,
  ) => {
    event.preventDefault();
    if (!locked) stepAdjacency(u, v, value, -1);
  };

  const handleAdjKey = (
    event: KeyboardEvent<HTMLButtonElement>,
    u: number,
    v: number,
    value: number,
  ) => {
    if (locked) return;
    const { key } = event;
    if (key === '+') stepAdjacency(u, v, value, 1);
    else if (key === '-' || key === '−') stepAdjacency(u, v, value, -1);
    else if (key === 'Delete' || key === 'Backspace') onSetAdjacency(u, v, 0);
    else if (/^[0-9]$/.test(key)) onSetAdjacency(u, v, Number(key));
    else return;
    event.preventDefault();
  };

  /* ---- Incidencia ------------------------------------------------------ */

  const handleIncClick = (edge: GraphEdge, nodeId: number, value: number) => {
    if (activePending && activePending.edgeId === edge.id) {
      if (activePending.nodeId === nodeId && value !== 0 && value !== 2) {
        setPending(null);
        return;
      }
      const other = activePending.role === 'u' ? edge.v : edge.u;
      if (directed && nodeId === other) {
        onSetEdgeEndpoints(edge.id, edge.v, edge.u);
      } else if (activePending.role === 'u') {
        onSetEdgeEndpoints(edge.id, nodeId, edge.v);
      } else {
        onSetEdgeEndpoints(edge.id, edge.u, nodeId);
      }
      setPending(null);
      return;
    }

    if (value === 0) {
      setPending(null);
      return;
    }
    const role: PendingEndpoint['role'] = directed
      ? value < 0
        ? 'u'
        : 'v'
      : edge.u === nodeId
        ? 'u'
        : 'v';
    setPending({ edgeId: edge.id, nodeId, role });
  };

  const pendingStatus =
    activePending && pendingEdge
      ? tm.pending(
          `e${edges.indexOf(pendingEdge) + 1}`,
          directed ? tm.roles[activePending.role] : tm.roles.any,
          label(activePending.nodeId),
        )
      : null;

  const showEmpty = n === 0 || (matrixTab === 'inc' && m === 0);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="matrix-modal-title"
      className="m-auto p-0 border-0 bg-transparent text-hero-text w-[min(980px,calc(100vw-32px))] max-w-none max-h-[calc(100dvh-32px)] overflow-visible backdrop:bg-[var(--modal-backdrop)] backdrop:backdrop-blur-[3px]"
      onClose={onClose}
      onCancel={(event) => {
        /* Esc primero cancela la selección pendiente, después cierra. */
        if (activePending) {
          event.preventDefault();
          setPending(null);
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {open && (
        <section className="rounded-[16px] bg-hero-ink shadow-[var(--modal-shadow)]">
          <div className={`${heroCard} flex flex-col max-h-[calc(100dvh-32px)]`}>
            <LabCardHead
              kicker={tm.kicker}
              title={tm.title}
              titleId="matrix-modal-title"
              meta={
                <div className="flex items-center gap-[12px]">
                  <span className={heroMeta}>
                    {matrixTab === 'adj' ? `${n}×${n}` : matrixTab === 'list' ? `${n} · ${listEntries}` : `${n}×${m}`}
                  </span>
                  <button
                    type="button"
                    className={`${heroIconPill} ${heroPillGhost}`}
                    onClick={onClose}
                    aria-label={tm.close}
                    title={tm.closeTitle}
                  >
                    <Icon name="x" size={15} />
                  </button>
                </div>
              }
            />

          <div className={`${heroCardBody} flex flex-col min-h-0`}>
            <div className="flex flex-wrap items-center justify-between gap-[12px] mb-[12px]">
              <div
                className={`${heroSegment} flex-nowrap min-w-[380px] max-[620px]:min-w-0 max-[620px]:w-full`}
                role="tablist"
                aria-label={tm.tabs}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={matrixTab === 'adj'}
                  className={`${MATRIX_TAB} ${matrixTab === 'adj' ? heroSegmentActive : heroSegmentNormal}`}
                  onClick={() => onTab('adj')}
                >
                  {tm.adjacency}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={matrixTab === 'inc'}
                  className={`${MATRIX_TAB} ${matrixTab === 'inc' ? heroSegmentActive : heroSegmentNormal}`}
                  onClick={() => onTab('inc')}
                >
                  {tm.incidence}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={matrixTab === 'list'}
                  className={`${MATRIX_TAB} ${matrixTab === 'list' ? heroSegmentActive : heroSegmentNormal}`}
                  onClick={() => onTab('list')}
                >
                  {tm.list}
                </button>
              </div>

              <div className="flex items-center gap-2">
                {locked && <StatusPill active>{tm.readOnly}</StatusPill>}
                <button
                  type="button"
                  className={`${heroPill} ${heroPillNormal}`}
                  onClick={onAddNode}
                  disabled={locked}
                  title={locked ? tm.locked : tm.addVertexTitle}
                >
                  <Icon name="node" size={15} />
                  {tm.addVertex}
                </button>
              </div>
            </div>

            <p className="mx-0 mt-0 mb-[6px] text-[13px] leading-[1.55] text-hero-tertiary [text-wrap:pretty]">
              {caption}
            </p>
            <p className="mx-0 mt-0 mb-[12px] font-mono text-[11px] leading-[1.6] text-hero-faint [text-wrap:pretty]">
              {locked && matrixTab !== 'list' ? tm.locked + '.' : hint}
            </p>

            {adjacencyList && n > 0 ? (
              <div className={`${heroInset} min-h-0 max-h-[min(62dvh,600px)] overflow-auto`}>
                <ul className="m-0 p-0 list-none font-mono text-[12px]" aria-label={caption}>
                  {nodes.map((node) => {
                    const entries = adjacencyList.get(node.id) ?? [];
                    return (
                      <li
                        key={node.id}
                        className="grid grid-cols-[64px_minmax(0,1fr)] items-center min-h-[40px] border-b border-hero-line last:border-b-0"
                      >
                        <span className="self-stretch flex items-center px-[12px] bg-[var(--hero-matrix-head)] text-hero-muted font-semibold">
                          {node.label}
                        </span>
                        <span className="flex flex-wrap items-center gap-[6px] px-[12px] py-[8px]">
                          {entries.length === 0 && <span className="sr-only">{tm.listEmpty}</span>}
                          {entries.map((entry) => (
                            <Fragment key={entry.edgeId}>
                              <span className="text-hero-faint" aria-hidden="true">→</span>
                              <span
                                className="inline-flex items-center h-[24px] px-[9px] rounded-full bg-hero-text text-hero-ink font-semibold tabular-nums"
                                title={`${node.label}${directed ? '→' : '–'}${label(entry.to)} · e${edges.findIndex((edge) => edge.id === entry.edgeId) + 1}`}
                              >
                                {label(entry.to)}
                              </span>
                            </Fragment>
                          ))}
                          <span className="text-hero-faint" aria-hidden="true">→</span>
                          <span className="text-hero-faint">NULL</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : showEmpty ? (
              <div
                className={`${heroInset} flex flex-col items-center justify-center gap-[12px] min-h-[200px] p-[20px] border border-dashed border-hero-line font-mono text-[11px] leading-[1.6] text-hero-faint text-center [&_svg]:text-hero-muted`}
              >
                <Icon name="matrix" size={26} />
                <span>
                  {n === 0
                    ? tm.emptyNodes
                    : tm.emptyEdges}
                </span>
              </div>
            ) : (
              <div className={`${heroInset} min-h-0 max-h-[min(62dvh,600px)] overflow-auto`}>
                <table
                  className="min-w-full border-separate border-spacing-0 font-mono text-[11px] text-center select-none"
                  aria-label={caption}
                >
                  <thead>
                    <tr>
                      <th
                        className={`${MATRIX_TH} left-0 z-3! bg-hero-ink! text-hero-accent!`}
                        scope="col"
                      >
                        {matrixTab === 'adj' ? 'A' : 'M'}
                      </th>
                      {matrixTab === 'adj'
                        ? nodes.map((node) => (
                            <th key={node.id} scope="col" className={MATRIX_TH}>
                              {node.label}
                            </th>
                          ))
                        : edges.map((edge, index) => {
                            const selected = activePending?.edgeId === edge.id;
                            return (
                              <th
                                key={edge.id}
                                scope="col"
                                className={`${MATRIX_TH} ${selected ? 'bg-hero-text! text-hero-ink!' : ''}`}
                              >
                                <button
                                  type="button"
                                  className={`${CELL_BUTTON} group ${locked ? '' : 'hover:bg-hero-text hover:text-hero-ink'}`}
                                  disabled={locked}
                                  onClick={() => {
                                    setPending(null);
                                    onDeleteEdge(edge.id);
                                  }}
                                  title={
                                    locked
                                      ? tm.locked
                                      : tm.removeEdge(`e${index + 1}`, `${label(edge.u)}${directed ? '→' : '–'}${label(edge.v)}`)
                                  }
                                  aria-label={tm.removeEdgeLabel(`e${index + 1}`)}
                                >
                                  <span className={locked ? '' : 'group-hover:hidden group-focus-visible:hidden'}>
                                    e{index + 1}
                                  </span>
                                  <span className={`hidden items-center justify-center ${locked ? '' : 'group-hover:inline-flex group-focus-visible:inline-flex'}`}>
                                    <Icon name="x" size={12} />
                                  </span>
                                </button>
                              </th>
                            );
                          })}
                    </tr>
                  </thead>
                  <tbody>
                    {matrix.map((row, rowIndex) => {
                      const rowNode = nodes[rowIndex];
                      if (!rowNode) return null;
                      return (
                        <tr key={rowNode.id}>
                          <th className={`${MATRIX_HEAD} sticky left-0 z-1`} scope="row">
                            {rowNode.label}
                          </th>
                          {row.map((value, columnIndex) => {
                            const display =
                              matrixTab === 'inc' && directed && value > 0
                                ? `+${value}`
                                : String(value);

                            if (matrixTab === 'adj') {
                              const colNode = nodes[columnIndex];
                              const cellTitle = `${rowNode.label} · ${colNode.label} = ${display}`;
                              return (
                                <td key={colNode.id} className={cellClass(value, 'adj')}>
                                  <button
                                    type="button"
                                    className={CELL_BUTTON}
                                    disabled={locked}
                                    title={locked ? `${cellTitle}. ${tm.locked}` : cellTitle}
                                    aria-label={`A(${rowNode.label}, ${colNode.label}) = ${display}`}
                                    onClick={(event) => handleAdjClick(event, rowNode.id, colNode.id, value)}
                                    onContextMenu={(event) => handleAdjContext(event, rowNode.id, colNode.id, value)}
                                    onKeyDown={(event) => handleAdjKey(event, rowNode.id, colNode.id, value)}
                                  >
                                    {display}
                                  </button>
                                </td>
                              );
                            }

                            const edge = edges[columnIndex];
                            const isPending =
                              activePending?.edgeId === edge.id &&
                              activePending.nodeId === rowNode.id;
                            const inPendingColumn = activePending?.edgeId === edge.id;
                            const cellTitle = `${rowNode.label} · e${columnIndex + 1} = ${display}`;
                            return (
                              <td
                                key={edge.id}
                                className={`${cellClass(value, 'inc')} ${isPending ? PENDING_CELL : ''} ${
                                  inPendingColumn && value === 0
                                    ? 'bg-[image:var(--dots-white-12)]'
                                    : ''
                                }`}
                              >
                                <button
                                  type="button"
                                  className={CELL_BUTTON}
                                  disabled={locked}
                                  aria-pressed={isPending}
                                  title={locked ? `${cellTitle}. ${tm.locked}` : cellTitle}
                                  aria-label={`M(${rowNode.label}, e${columnIndex + 1}) = ${display}`}
                                  onClick={() => handleIncClick(edge, rowNode.id, value)}
                                >
                                  {display}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-x-[24px] gap-y-2 mt-[12px] min-h-[24px]">
              <span className={heroMeta} aria-live="polite">
                {pendingStatus ?? `|V| = ${n} · |E| = ${m}`}
              </span>
              {pendingStatus && (
                <button
                  type="button"
                  className={`${heroPill} ${heroPillGhost} h-[28px]! px-[12px]`}
                  onClick={() => setPending(null)}
                >
                  {tm.cancel}
                </button>
              )}
            </div>
          </div>
          </div>
        </section>
      )}
    </dialog>
  );
}
