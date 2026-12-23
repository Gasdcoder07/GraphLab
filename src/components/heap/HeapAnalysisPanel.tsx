import type { HeapAnalysis } from '../../lib/heaps/analysis';
import type { HeapStats, HeapVariant, InvariantReport } from '../../lib/heaps/types';
import { LabCardHead } from '../ui/LabCardHead';
import { Badge } from '../ui/Badge';
import { heroBody, heroCard, heroCardBody, heroInset, heroLabel, heroMeta } from '../../styles/ui';
import { formatMsg } from '../../lib/msg';
import { useT } from '../../prefs/PrefsProvider';

interface HeapAnalysisPanelProps {
  variant: HeapVariant;
  analysis: HeapAnalysis;
  invariants: InvariantReport;
  /** Índice del que se muestran padre e hijos (foco del paso, cursor o la raíz). */
  navIndex: number;
  lastStats: HeapStats | null;
  lastOp: string | null;
}

const STAT = 'flex flex-col gap-[4px] px-[12px] py-[10px] rounded-[12px] bg-[var(--hero-inset)] min-w-0';

/** Análisis en vivo de HEAP/LAB: tamaño, altura, hojas, raíz, costes, navegación en el arreglo e invariantes. */
export function HeapAnalysisPanel({ variant, analysis, invariants, navIndex, lastStats, lastOp }: HeapAnalysisPanelProps) {
  const t = useT();
  const ta = t.heap.analysis;
  const inHeap = (j: number) => (j >= 0 && j < analysis.heapSize ? String(j) : '—');
  const navRows = ta.navRows(navIndex, navIndex === 0 ? '—' : inHeap((navIndex - 1) >> 1), inHeap(2 * navIndex + 1), inHeap(2 * navIndex + 2));
  const stats: [string, string | number][] = [
    [ta.keys, analysis.heapSize],
    [ta.height, analysis.height],
    [ta.leaves, analysis.leaves],
    [ta.root(variant === 'min'), analysis.root ?? '—'],
  ];
  return (
    <section className={heroCard}>
      <LabCardHead kicker={ta.kicker} title={ta.title} meta={<span className={heroMeta}>{ta.auto}</span>} />
      <div className={heroCardBody}>
        <div className="grid grid-cols-4 gap-[8px] max-[620px]:grid-cols-2">
          {stats.map(([label, value]) => (
            <div key={label} className={STAT}>
              <span className={heroMeta}>{label}</span>
              <span className="font-mono text-[18px] text-hero-text tabular-nums truncate">{value}</span>
            </div>
          ))}
        </div>

        <div className={`${heroInset} mt-[10px] px-[12px] py-[10px] flex flex-col gap-[4px]`}>
          <span className={heroLabel}>{ta.costs}</span>
          <dl className="m-0 grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-[2px]">
            {ta.costRows.map(([label, cost]) => (
              <div key={label} className="contents">
                <dt className="font-mono text-[12px] text-hero-secondary">{label}</dt>
                <dd className="m-0 font-mono text-[12px] text-hero-text tabular-nums text-right">{cost}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className={`${heroInset} mt-[10px] px-[12px] py-[10px] flex flex-col gap-[4px]`}>
          <span className={heroLabel}>
            {ta.navigation} · i = {navIndex}
          </span>
          <dl className="m-0 grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-[2px]">
            {navRows.map(([label, formula]) => (
              <div key={label} className="contents">
                <dt className="font-mono text-[12px] text-hero-secondary">{label}</dt>
                <dd className="m-0 font-mono text-[12px] text-hero-text tabular-nums text-right">{formula}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="grid grid-cols-2 gap-[8px] mt-[10px] max-[1280px]:grid-cols-4 max-[980px]:grid-cols-2">
          {invariants.checks.map((c) => (
            <Badge key={c.id} label={formatMsg(t.lib, c.label)} value={formatMsg(t.lib, c.value)} ok={c.ok} />
          ))}
        </div>

        <div className={`${heroInset} mt-[10px] p-[12px] flex flex-col gap-[6px]`}>
          <span className={heroLabel}>{ta.lastOp}</span>
          {lastOp && lastStats ? (
            <span className="font-mono text-[12px] text-hero-secondary tabular-nums">
              {[lastOp, ta.comparisons(lastStats.comparisons), ta.swaps(lastStats.swaps)].join(' · ')}
            </span>
          ) : (
            <span className={`${heroBody} text-[12px]`}>{ta.noOps}</span>
          )}
        </div>
      </div>
    </section>
  );
}
