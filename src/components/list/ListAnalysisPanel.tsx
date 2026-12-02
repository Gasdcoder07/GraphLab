import type { ListAnalysis } from '../../lib/lists/analysis';
import type { InvariantReport, ListStats } from '../../lib/lists/types';
import { LabCardHead } from '../ui/LabCardHead';
import { Badge } from '../ui/Badge';
import { heroBody, heroCard, heroCardBody, heroInset, heroLabel, heroMeta } from '../../styles/ui';
import { formatMsg } from '../../lib/msg';
import { useT } from '../../prefs/PrefsProvider';

interface ListAnalysisPanelProps {
  analysis: ListAnalysis;
  invariants: InvariantReport;
  lastStats: ListStats | null;
  lastOp: string | null;
}

const STAT = 'flex flex-col gap-[4px] px-[12px] py-[10px] rounded-[12px] bg-[var(--hero-inset)] min-w-0';

/** Análisis en vivo: tamaño, extremos, costes asintóticos, invariantes y coste de la última operación. */
export function ListAnalysisPanel({ analysis, invariants, lastStats, lastOp }: ListAnalysisPanelProps) {
  const t = useT();
  const ta = t.list.analysis;
  const stats: [string, string | number][] = [
    ['n', analysis.n],
    [ta.links, analysis.links],
    ['head', analysis.head],
    ['tail', analysis.tail],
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
            {analysis.complexity.map((row) => (
              <div key={row.label.id} className="contents">
                <dt className="font-mono text-[12px] text-hero-secondary">{formatMsg(t.lib, row.label)}</dt>
                <dd className="m-0 font-mono text-[12px] text-hero-text tabular-nums text-right">{row.cost}</dd>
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
              {[lastOp, ta.comparisons(lastStats.comparisons), ta.hops(lastStats.hops), ta.relinks(lastStats.relinks)].join(' · ')}
            </span>
          ) : (
            <span className={`${heroBody} text-[12px]`}>{ta.noOps}</span>
          )}
        </div>
      </div>
    </section>
  );
}
