import type { HashAnalysis } from '../../lib/hash/analysis';
import type { HashStats, HashVariant, InvariantReport } from '../../lib/hash/types';
import { isOpen } from '../../lib/hash/types';
import { LabCardHead } from '../ui/LabCardHead';
import { Badge } from '../ui/Badge';
import { heroBody, heroCard, heroCardBody, heroInset, heroLabel, heroMeta } from '../../styles/ui';
import { formatMsg } from '../../lib/msg';
import { useT } from '../../prefs/PrefsProvider';

interface HashAnalysisPanelProps {
  variant: HashVariant;
  analysis: HashAnalysis;
  invariants: InvariantReport;
  lastStats: HashStats | null;
  lastOp: string | null;
}

const STAT = 'flex flex-col gap-[4px] px-[12px] py-[10px] rounded-[12px] bg-[var(--hero-inset)] min-w-0';

/** Análisis en vivo: n, m, α, sondeos medidos y esperados, costes, invariantes y última operación. */
export function HashAnalysisPanel({ variant, analysis, invariants, lastStats, lastOp }: HashAnalysisPanelProps) {
  const t = useT();
  const ta = t.hash.analysis;
  const open = isOpen(variant);
  const num = (x: number | null) => (x === null ? ta.na : ta.num(x));
  const stats: [string, string | number][] = [
    ['n', analysis.n],
    ['m', analysis.m],
    ['α', ta.num(analysis.alpha)],
    open ? [ta.tombstones, analysis.tombstones] : [ta.usedBuckets, analysis.usedBuckets],
  ];
  const probeRows: [string, string][] = [
    [open ? ta.longestCluster : ta.longestChain, String(analysis.longest)],
    [ta.measured, num(analysis.measuredHit)],
    [ta.expectedHit, num(analysis.expectedHit)],
    [ta.expectedMiss, num(analysis.expectedMiss)],
  ];
  return (
    <section className={heroCard}>
      <LabCardHead kicker={ta.kicker} title={ta.title} meta={<span className={heroMeta}>{ta.auto}</span>} />
      <div className={heroCardBody}>
        <div className="grid grid-cols-4 gap-[8px] max-[620px]:grid-cols-2">
          {stats.map(([label, value]) => (
            <div key={label} className={`${STAT} ${label === 'α' && analysis.overloaded ? 'bg-[var(--hero-block-bg-active)]' : ''}`}>
              <span className={`${heroMeta} truncate`}>{label}</span>
              <span className="font-mono text-[18px] text-hero-text tabular-nums truncate">{value}</span>
            </div>
          ))}
        </div>

        {analysis.overloaded && (
          <p className={`${heroMeta} mt-[8px] mb-0 normal-case tracking-[0.02em] text-hero-text`} role="status">
            {ta.overloaded(analysis.alphaMax)}
          </p>
        )}

        <div className={`${heroInset} mt-[10px] px-[12px] py-[10px] flex flex-col gap-[4px]`}>
          <span className={heroLabel}>{ta.probes}</span>
          <dl className="m-0 grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-[2px]">
            {probeRows.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="font-mono text-[12px] text-hero-secondary">{label}</dt>
                <dd className="m-0 font-mono text-[12px] text-hero-text tabular-nums text-right">{value}</dd>
              </div>
            ))}
          </dl>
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
              {[
                lastOp,
                ta.hashes(lastStats.hashes),
                ta.probesN(lastStats.probes),
                ta.comparisons(lastStats.comparisons),
                ...(lastStats.moves > 0 ? [ta.moves(lastStats.moves)] : []),
              ].join(' · ')}
            </span>
          ) : (
            <span className={`${heroBody} text-[12px]`}>{ta.noOps}</span>
          )}
        </div>
      </div>
    </section>
  );
}
