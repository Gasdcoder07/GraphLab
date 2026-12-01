import { useEffect, useRef } from 'react';
import { notationOf } from '../../lib/lists/analysis';
import { backwardTraversal, circularNote, forwardTraversal, memoryTable, type Visit } from '../../lib/lists/representations';
import type { ListView, NodeId } from '../../lib/lists/types';
import { isDoubly } from '../../lib/lists/types';
import type { ListReprTab } from '../../state/listReducer';
import { LabCardHead } from '../ui/LabCardHead';
import {
  heroCard,
  heroCardBody,
  heroFocus,
  heroInset,
  heroMeta,
  heroSegment,
  heroSegmentActive,
  heroSegmentItem,
  heroSegmentNormal,
} from '../../styles/ui';

interface ListRepresentationModalProps {
  open: boolean;
  view: ListView;
  focusId: NodeId | null;
  tab: ListReprTab;
  onTab: (tab: ListReprTab) => void;
  onClose: () => void;
}

const TABS: { id: ListReprTab; label: string }[] = [
  { id: 'traversal', label: 'Recorridos' },
  { id: 'memory', label: 'Memoria' },
  { id: 'notation', label: 'Notación' },
];

const CHIP = 'inline-flex items-center px-[8px] py-[3px] rounded-[6px] font-mono text-[12px] tabular-nums';

function VisitList({ title, visits, focusId, note }: { title: string; visits: Visit[] | null; focusId: NodeId | null; note?: string }) {
  return (
    <div className="flex flex-col gap-[8px] min-w-0">
      <span className={heroMeta}>{title}</span>
      <div className={`${heroInset} p-[10px] flex flex-wrap items-center gap-[6px] min-h-[44px]`}>
        {visits === null && <span className={`${heroMeta} normal-case tracking-[0.02em]`}>{note}</span>}
        {visits?.length === 0 && <span className={heroMeta}>vacía</span>}
        {visits?.map((v, i) => (
          <span key={`${v.id}-${i}`} className="inline-flex items-center gap-[6px]">
            {i > 0 && <span className="font-mono text-[11px] text-hero-faint">→</span>}
            <span className={`${CHIP} ${v.id === focusId ? 'bg-hero-text text-hero-ink' : 'bg-[var(--hero-cta-bg)] text-hero-secondary'}`}>
              {v.text}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Representaciones de la lista: recorridos, tabla de memoria y notación lineal (DESIGN.md Parte VIII). */
export function ListRepresentationModal({ open, view, focusId, tab, onTab, onClose }: ListRepresentationModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const doubly = isDoubly(view.variant);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const rows = memoryTable(view);
  const note = circularNote(view);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="list-modal-title"
      className="m-auto p-0 border-0 bg-transparent text-hero-text w-[min(880px,calc(100vw-32px))] max-w-none max-h-[calc(100dvh-32px)] overflow-visible backdrop:bg-[rgba(5,5,5,0.78)] backdrop:backdrop-blur-[3px]"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {open && (
        <section className="rounded-[16px] bg-hero-ink shadow-[0_0_0_1px_var(--hero-line),0_24px_80px_rgba(0,0,0,0.6)]">
          <div className={`${heroCard} flex flex-col max-h-[calc(100dvh-32px)]`}>
            <LabCardHead
              kicker="03 / Representaciones"
              title="Vistas de la lista"
              titleId="list-modal-title"
              meta={
                <button type="button" className={`${heroSegmentItem} ${heroFocus}`} onClick={onClose} aria-label="Cerrar">
                  Cerrar
                </button>
              }
            />
            <div className={`${heroCardBody} overflow-auto flex flex-col gap-[16px]`}>
              <div className={`${heroSegment} w-fit`} role="tablist" aria-label="Representaciones">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === t.id}
                    className={`${heroSegmentItem} ${tab === t.id ? heroSegmentActive : heroSegmentNormal}`}
                    onClick={() => onTab(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {tab === 'traversal' && (
                <div className="flex flex-col gap-[14px]">
                  <VisitList title="Hacia adelante (head → tail, next)" visits={forwardTraversal(view)} focusId={focusId} />
                  <VisitList
                    title="Hacia atrás (tail → head, prev)"
                    visits={backwardTraversal(view)}
                    focusId={focusId}
                    note="No disponible: la lista simple no guarda prev; recorrerla hacia atrás cuesta O(n²) o una pila auxiliar."
                  />
                  {note && <span className={`${heroMeta} normal-case tracking-[0.02em]`}>{note}</span>}
                </div>
              )}

              {tab === 'memory' && (
                <div className="flex flex-col gap-[10px]">
                  <span className={heroMeta}>Direcciones simuladas · cada nodo vive en el heap y se enlaza por dirección</span>
                  <div className={`${heroInset} p-[12px] overflow-auto`}>
                    {rows.length === 0 ? (
                      <span className={heroMeta}>head = NULL</span>
                    ) : (
                      <table className="border-collapse font-mono text-[12px] tabular-nums">
                        <thead>
                          <tr>
                            {['dirección', 'valor', 'next', ...(doubly ? ['prev'] : []), ''].map((h) => (
                              <th key={h} className="px-[10px] py-[6px] text-left font-medium text-hero-faint border-b border-hero-line">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((row) => (
                            <tr key={row.id} className={row.id === focusId ? 'bg-hero-text text-hero-ink' : 'text-hero-secondary'}>
                              <td className="px-[10px] py-[5px]">{row.address}</td>
                              <td className={`px-[10px] py-[5px] ${row.id === focusId ? '' : 'text-hero-text'}`}>{row.value}</td>
                              <td className="px-[10px] py-[5px]">{row.next}</td>
                              {doubly && <td className="px-[10px] py-[5px]">{row.prev}</td>}
                              <td className="px-[10px] py-[5px] text-[11px] uppercase tracking-[0.08em]">{row.tags.join(' · ')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                  <span className={`${heroMeta} normal-case tracking-[0.02em]`}>
                    El orden de la tabla sigue los punteros, no las direcciones: los nodos no son contiguos en memoria.
                  </span>
                </div>
              )}

              {tab === 'notation' && (
                <div className="flex flex-col gap-[10px]">
                  <span className={heroMeta}>Notación lineal</span>
                  <code className={`${heroInset} block p-[14px] font-mono text-[13px] text-hero-text break-words`}>{notationOf(view)}</code>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </dialog>
  );
}
