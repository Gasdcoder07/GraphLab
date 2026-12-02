import type { TreeAnalysis } from '../../lib/trees/analysis';
import type { InvariantReport, OpStats, TreeVariant } from '../../lib/trees/types';
import { LabCardHead } from '../ui/LabCardHead';
import { Badge } from '../ui/Badge';
import { heroBody, heroCard, heroCardBody, heroInset, heroLabel, heroMeta } from '../../styles/ui';
import { formatMsg } from '../../lib/msg';
import { useT } from '../../prefs/PrefsProvider';

interface TreeAnalysisPanelProps {
  analysis: TreeAnalysis;
  invariants: InvariantReport;
  lastStats: OpStats | null;
  lastOp: string | null;
  variant: TreeVariant;
}

const STAT =
  'flex flex-col gap-[4px] px-[12px] py-[10px] rounded-[12px] bg-[var(--hero-inset)] min-w-0';

/** Análisis en vivo: estadísticas, cota de altura, invariantes y costo de la última operación. */
export function TreeAnalysisPanel({ analysis, invariants, lastStats, lastOp, variant }: TreeAnalysisPanelProps) {
  const t = useT();
  const ta = t.tree.analysis;
  const isTrie = variant === 'trie';
  const statLabel = isTrie ? ta.words : ta.keysN;
  /* Cada variante reporta el costo que realmente tiene: rotaciones, intercambios o divisiones. */
  const costs: string[] = [];
  if (lastStats) {
    costs.push(ta.comparisons(lastStats.comparisons));
    if (variant === 'avl' || variant === 'rb') costs.push(ta.rotations(lastStats.rotations));
    if (variant === 'heap') costs.push(ta.swaps(lastStats.swaps));
    if (variant === 'btree') costs.push(ta.splits(lastStats.splits));
  }
  return (
    <section className={heroCard}>
      <LabCardHead kicker={ta.kicker} title={ta.title} meta={<span className={heroMeta}>{ta.auto}</span>} />
      <div className={heroCardBody}>
        <div className="grid grid-cols-3 gap-[8px]">
          <div className={STAT}>
            <span className={heroMeta}>|V|</span>
            <span className="font-mono text-[18px] text-hero-text tabular-nums">{analysis.nodeCount}</span>
          </div>
          <div className={STAT}>
            <span className={heroMeta}>h</span>
            <span className="font-mono text-[18px] text-hero-text tabular-nums">{analysis.height}</span>
          </div>
          <div className={STAT}>
            <span className={heroMeta}>{ta.leaves}</span>
            <span className="font-mono text-[18px] text-hero-text tabular-nums">{analysis.leaves}</span>
          </div>
        </div>
        <p className={`${heroBody} text-[12px] mt-[6px]`}>{statLabel}: {analysis.n}</p>

        {analysis.bound && (
          <div className={`${heroInset} mt-[10px] p-[12px] flex flex-col gap-[6px]`}>
            <span className={heroLabel}>{ta.bound}</span>
            <code className="font-mono text-[13px] text-hero-text">
              ⌊log₂ n⌋ ≤ h ≤ n − 1 → {analysis.bound.low} ≤ {analysis.height} ≤ {analysis.bound.high}
            </code>
          </div>
        )}

        <div className="grid grid-cols-2 gap-[8px] mt-[10px] max-[1280px]:grid-cols-3 max-[620px]:grid-cols-2">
          {invariants.checks.map((c) => (
            <Badge key={c.id} label={formatMsg(t.lib, c.label)} value={formatMsg(t.lib, c.value)} ok={c.ok} />
          ))}
        </div>

        <div className={`${heroInset} mt-[10px] p-[12px] flex flex-col gap-[6px]`}>
          <span className={heroLabel}>{ta.lastOp}</span>
          {lastOp && lastStats ? (
            <span className="font-mono text-[12px] text-hero-secondary tabular-nums">
              {[lastOp, ...costs].join(' · ')}
            </span>
          ) : (
            <span className={`${heroBody} text-[12px]`}>{ta.noOps}</span>
          )}
        </div>
      </div>
    </section>
  );
}
