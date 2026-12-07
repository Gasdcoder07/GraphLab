import { useEffect, useRef } from 'react';
import { h1 } from '../../lib/hash/hashing';
import { clustersOf, probePathOf, tableRows } from '../../lib/hash/representations';
import { keysOf } from '../../lib/hash/trace';
import type { HashView } from '../../lib/hash/types';
import { isOpen } from '../../lib/hash/types';
import type { HashReprTab } from '../../state/hashReducer';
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
import { useT } from '../../prefs/PrefsProvider';

interface HashRepresentationModalProps {
  open: boolean;
  view: HashView;
  focus: number | null;
  tab: HashReprTab;
  onTab: (tab: HashReprTab) => void;
  onClose: () => void;
}

const TABS: HashReprTab[] = ['table', 'distribution', 'probes'];

const CHIP = 'inline-flex items-center px-[8px] py-[3px] rounded-[6px] font-mono text-[12px] tabular-nums';
const CELL = 'px-[10px] py-[5px]';
const HEAD = 'px-[10px] py-[6px] text-left font-medium text-hero-faint border-b border-hero-line';

/** Representaciones de la tabla: arreglo T[i], distribución por casilla y secuencias de sondeo (DESIGN.md Parte X). */
export function HashRepresentationModal({ open, view, focus, tab, onTab, onClose }: HashRepresentationModalProps) {
  const tr = useT().hash.repr;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openAddressing = isOpen(view.variant);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const rows = tableRows(view);
  const bars = rows.map((row) => (openAddressing ? row.probes ?? 0 : row.keys.length));
  const maxBar = Math.max(1, ...bars);
  const keys = keysOf(view);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="hash-modal-title"
      className="m-auto p-0 border-0 bg-transparent text-hero-text w-[min(880px,calc(100vw-32px))] max-w-none max-h-[calc(100dvh-32px)] overflow-visible backdrop:bg-[var(--modal-backdrop)] backdrop:backdrop-blur-[3px]"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {open && (
        <section className="rounded-[16px] bg-hero-ink shadow-[var(--modal-shadow)]">
          <div className={`${heroCard} flex flex-col max-h-[calc(100dvh-32px)]`}>
            <LabCardHead
              kicker={tr.kicker}
              title={tr.title}
              titleId="hash-modal-title"
              meta={
                <button type="button" className={`${heroSegmentItem} ${heroFocus}`} onClick={onClose} aria-label={tr.close}>
                  {tr.close}
                </button>
              }
            />
            <div className={`${heroCardBody} overflow-auto flex flex-col gap-[16px]`}>
              <div className={`${heroSegment} w-fit`} role="tablist" aria-label={tr.tabsLabel}>
                {TABS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={tab === id}
                    className={`${heroSegmentItem} ${tab === id ? heroSegmentActive : heroSegmentNormal}`}
                    onClick={() => onTab(id)}
                  >
                    {tr.tabs[id]}
                  </button>
                ))}
              </div>

              {tab === 'table' && (
                <div className="flex flex-col gap-[10px]">
                  <span className={heroMeta}>{tr.tableHint}</span>
                  <div className={`${heroInset} p-[12px] overflow-auto`}>
                    <table className="border-collapse font-mono text-[12px] tabular-nums">
                      <thead>
                        <tr>
                          {(openAddressing
                            ? [tr.index, tr.state, tr.keys, tr.home, tr.probes]
                            : [tr.index, tr.chain]
                          ).map((h) => (
                            <th key={h} className={HEAD}>
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row) => (
                          <tr key={row.index} className={row.index === focus ? 'bg-hero-text text-hero-ink' : 'text-hero-secondary'}>
                            <td className={CELL}>T[{row.index}]</td>
                            {openAddressing ? (
                              <>
                                <td className={`${CELL} text-[11px] uppercase tracking-[0.08em]`}>{tr.states[row.state]}</td>
                                <td className={`${CELL} ${row.index === focus ? '' : 'text-hero-text'}`}>{row.keys[0] ?? ''}</td>
                                <td className={CELL}>{row.home ?? ''}</td>
                                <td className={CELL}>{row.probes ?? ''}</td>
                              </>
                            ) : (
                              <td className={CELL}>{[...row.keys.map(String), 'NULL'].join(' → ')}</td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'distribution' && (
                <div className="flex flex-col gap-[14px]">
                  <span className={heroMeta}>{openAddressing ? tr.distributionOpen : tr.distributionChain}</span>
                  <div className={`${heroInset} p-[12px] overflow-x-auto`}>
                    <div className="flex items-end gap-[4px] h-[140px] min-w-fit">
                      {rows.map((row, i) => (
                        <div key={row.index} className="flex flex-col items-center justify-end gap-[4px] h-full w-[22px] flex-none">
                          <span className="font-mono text-[10px] text-hero-secondary tabular-nums">{bars[i] || ''}</span>
                          <span
                            className={`block w-full rounded-[2px] ${
                              row.state === 'tombstone'
                                ? 'border border-hero-muted bg-[repeating-linear-gradient(135deg,var(--hero-text-muted)_0_1px,transparent_1px_4px)] h-[6px]'
                                : row.index === focus
                                  ? 'bg-hero-text outline outline-1 outline-offset-2 outline-hero-text'
                                  : 'bg-[image:var(--box-light)]'
                            }`}
                            style={row.state === 'tombstone' ? undefined : { height: `${(bars[i] / maxBar) * 100}px` }}
                          />
                          <span className="font-mono text-[10px] text-hero-faint tabular-nums">{row.index}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  {openAddressing && (
                    <div className="flex flex-col gap-[8px]">
                      <span className={heroMeta}>{tr.clusters}</span>
                      <div className="flex flex-wrap gap-[6px]">
                        {clustersOf(view.slots).length === 0 ? (
                          <span className={`${heroMeta} normal-case tracking-[0.02em]`}>{tr.noClusters}</span>
                        ) : (
                          clustersOf(view.slots).map((c) => (
                            <span key={c.start} className={`${CHIP} bg-[var(--hero-cta-bg)] text-hero-secondary`}>
                              {tr.clusterItem(c.start, c.length)}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {tab === 'probes' && (
                <div className="flex flex-col gap-[10px]">
                  <span className={heroMeta}>{tr.probesHint}</span>
                  <div className={`${heroInset} p-[12px] flex flex-col gap-[8px]`}>
                    {keys.length === 0 && <span className={heroMeta}>{tr.emptyTable}</span>}
                    {keys.map((key) => {
                      const path = probePathOf(view, key) ?? [];
                      const chain = view.chains[h1(key, view.m)] ?? [];
                      return (
                        <div key={key} className="flex flex-wrap items-center gap-[6px]">
                          <span className={`${CHIP} bg-hero-text text-hero-ink min-w-[48px] justify-center`}>{key}</span>
                          <span className="font-mono text-[11px] text-hero-faint">h = {h1(key, view.m)}</span>
                          {openAddressing
                            ? path.map((slot, i) => (
                                <span key={`${slot}-${i}`} className="inline-flex items-center gap-[6px]">
                                  {i > 0 && <span className="font-mono text-[11px] text-hero-faint">→</span>}
                                  <span
                                    className={`${CHIP} ${
                                      i === path.length - 1 ? 'bg-[var(--hero-block-bg-active)] text-hero-text' : 'bg-[var(--hero-cta-bg)] text-hero-secondary'
                                    }`}
                                  >
                                    [{slot}]
                                  </span>
                                </span>
                              ))
                            : chain.slice(0, chain.indexOf(key) + 1).map((k, i) => (
                                <span key={k} className="inline-flex items-center gap-[6px]">
                                  {i > 0 && <span className="font-mono text-[11px] text-hero-faint">→</span>}
                                  <span
                                    className={`${CHIP} ${
                                      k === key ? 'bg-[var(--hero-block-bg-active)] text-hero-text' : 'bg-[var(--hero-cta-bg)] text-hero-secondary'
                                    }`}
                                  >
                                    {k}
                                  </span>
                                </span>
                              ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </dialog>
  );
}
