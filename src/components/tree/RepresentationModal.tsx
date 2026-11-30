import { useEffect, useRef } from 'react';
import type { TreeView, TreeVariant } from '../../lib/trees/types';
import type { TreeAnalysis, Visit } from '../../lib/trees/analysis';
import { implicitArray, parenthesis } from '../../lib/trees/representations';
import type { RepresentationTab } from '../../state/treeReducer';
import { LabCardHead } from '../ui/LabCardHead';
import { heroCard, heroCardBody, heroFocus, heroInset, heroMeta, heroSegment, heroSegmentActive, heroSegmentItem, heroSegmentNormal } from '../../styles/ui';

interface RepresentationModalProps {
  open: boolean;
  variant: TreeVariant;
  view: TreeView;
  analysis: TreeAnalysis;
  focusId: number | null;
  tab: RepresentationTab;
  onTab: (tab: RepresentationTab) => void;
  onClose: () => void;
}

const TABS: { id: RepresentationTab; label: string }[] = [
  { id: 'traversal', label: 'Recorridos' },
  { id: 'array', label: 'Arreglo' },
  { id: 'parens', label: 'Paréntesis' },
];

const CHIP = 'inline-flex items-center px-[8px] py-[3px] rounded-[6px] font-mono text-[12px] tabular-nums';

function VisitList({ title, visits, focusId }: { title: string; visits: Visit[]; focusId: number | null }) {
  return (
    <div className="flex flex-col gap-[8px] min-w-0">
      <span className={heroMeta}>{title}</span>
      <div className={`${heroInset} p-[10px] flex flex-wrap gap-[6px] min-h-[44px]`}>
        {visits.length === 0 && <span className={heroMeta}>vacío</span>}
        {visits.map((v, i) => (
          <span
            key={`${v.id}-${i}`}
            className={`${CHIP} ${v.id === focusId ? 'bg-hero-text text-hero-ink' : 'bg-[var(--hero-cta-bg)] text-hero-secondary'}`}
          >
            {v.text}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Representaciones del árbol: recorridos, arreglo implícito y notación con paréntesis (DESIGN.md Parte VII). */
export function RepresentationModal({ open, variant, view, analysis, focusId, tab, onTab, onClose }: RepresentationModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isTrie = variant === 'trie';
  const isBoxed = variant === 'btree';

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="tree-modal-title"
      className="m-auto p-0 border-0 bg-transparent text-hero-text w-[min(980px,calc(100vw-32px))] max-w-none max-h-[calc(100dvh-32px)] overflow-visible backdrop:bg-[rgba(5,5,5,0.78)] backdrop:backdrop-blur-[3px]"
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
              title="Vistas del árbol"
              titleId="tree-modal-title"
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
                <div className="grid gap-[14px] grid-cols-2 max-[620px]:grid-cols-1">
                  {isTrie ? (
                    <VisitList title="Palabras (orden lexicográfico)" visits={analysis.words.map((w) => ({ id: -1, text: w }))} focusId={null} />
                  ) : (
                    <>
                      <VisitList title="Inorden" visits={analysis.inorder} focusId={focusId} />
                      <VisitList title="Preorden" visits={analysis.preorder} focusId={focusId} />
                      <VisitList title="Postorden" visits={analysis.postorder} focusId={focusId} />
                      <VisitList title="Por niveles" visits={analysis.levelOrder} focusId={focusId} />
                    </>
                  )}
                </div>
              )}

              {tab === 'array' && (
                <div className="flex flex-col gap-[10px]">
                  {isTrie || isBoxed ? (
                    <p className={`${heroMeta} normal-case tracking-[0.02em]`}>
                      El arreglo implícito solo aplica a árboles binarios y al heap.
                    </p>
                  ) : (
                    <>
                      <span className={heroMeta}>Posición i → hijos 2i+1 y 2i+2 · · = hueco</span>
                      <div className={`${heroInset} p-[12px] flex flex-wrap gap-[6px]`}>
                        {implicitArray(view).map((value, i) => (
                          <span key={i} className="flex flex-col items-center min-w-[52px]">
                            <span className={`${CHIP} ${value === null ? 'text-hero-faint' : 'bg-[var(--hero-cta-bg)] text-hero-text'}`}>
                              {value ?? '·'}
                            </span>
                            <span className="font-mono text-[10px] text-hero-faint">[{i}]</span>
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {tab === 'parens' && (
                <div className="flex flex-col gap-[10px]">
                  <span className={heroMeta}>Forma del árbol · · = hueco</span>
                  <code className={`${heroInset} block p-[14px] font-mono text-[13px] text-hero-text break-words`}>
                    {view.rootId === null ? '∅' : isTrie ? analysis.words.join('  ') : parenthesis(view)}
                  </code>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </dialog>
  );
}
