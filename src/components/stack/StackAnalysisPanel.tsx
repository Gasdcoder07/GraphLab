import type { StackAnalysis } from '../../lib/stacks/analysis';
import { isQueue, type InvariantReport, type StackStats, type StackVariant } from '../../lib/stacks/types';
import { LabCardHead } from '../ui/LabCardHead';
import { Badge } from '../ui/Badge';
import { heroBody, heroCard, heroCardBody, heroInset, heroLabel, heroMeta } from '../../styles/ui';
import { formatMsg } from '../../lib/msg';
import { useT } from '../../prefs/PrefsProvider';

interface StackAnalysisPanelProps {
  variant: StackVariant;
  analysis: StackAnalysis;
  invariants: InvariantReport;
  lastStats: StackStats | null;
  lastOp: string | null;
}

const STAT = 'flex flex-col gap-[4px] px-[12px] py-[10px] rounded-[12px] bg-[var(--hero-inset)] min-w-0';

/** Análisis en vivo de PILA/LAB: tamaño, extremos, orden de salida, costes, invariantes y coste de la última operación. */
export function StackAnalysisPanel({ variant, analysis, invariants, lastStats, lastOp }: StackAnalysisPanelProps) {
  const t = useT();
  const ta = t.stack.analysis;
  const queue = isQueue(variant) || variant === 'deque';
  const stats: [string, string | number][] = [
    [ta.n, analysis.n],
    [ta.capacity, analysis.capacity ?? '∞'],
    [queue ? ta.front : ta.top, analysis.next ?? '—'],
    [queue ? ta.back : 'base', analysis.last ?? '—'],
  ];
  const rows =
    variant === 'deque'
      ? ta.costRows.deque
      : isQueue(variant)
        ? ta.costRows.queue
        : variant === 'stack-array'
          ? ta.costRows.stackArray
          : ta.costRows.stack;
  const array = variant === 'stack-array' || variant === 'queue-ring';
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

        <div className={`${heroInset} mt-[10px] px-[12px] py-[10px] flex flex-col gap-[6px]`}>
          <span className={heroLabel}>{ta.order}</span>
          {analysis.values.length === 0 ? (
            <span className="font-mono text-[12px] text-hero-faint">{ta.orderEmpty}</span>
          ) : (
            <ol className="m-0 p-0 list-none flex flex-wrap items-center gap-x-[6px] gap-y-[4px] font-mono text-[12px] tabular-nums">
              {analysis.values.map((v, i) => (
                <li key={i} className={i === 0 ? 'px-[6px] rounded-[3px] bg-hero-text text-hero-ink' : 'text-hero-secondary'}>
                  {v}
                  {i < analysis.values.length - 1 && <span className="text-hero-faint" aria-hidden="true">{' ›'}</span>}
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className={`${heroInset} mt-[10px] px-[12px] py-[10px] flex flex-col gap-[4px]`}>
          <span className={heroLabel}>{ta.costs}</span>
          <dl className="m-0 grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-[2px]">
            {rows.map(([label, cost]) => (
              <div key={label} className="contents">
                <dt className="font-mono text-[12px] text-hero-secondary">{label}</dt>
                <dd className="m-0 font-mono text-[12px] text-hero-text tabular-nums text-right">{cost}</dd>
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
              {(array
                ? [lastOp, ta.writes(lastStats.writes), ta.copies(lastStats.copies)]
                : [lastOp, ta.relinks(lastStats.relinks), ta.hops(lastStats.hops)]
              ).join(' · ')}
            </span>
          ) : (
            <span className={`${heroBody} text-[12px]`}>{ta.noOps}</span>
          )}
        </div>
      </div>
    </section>
  );
}
