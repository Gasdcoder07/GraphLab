import type { TreeAnalysis } from '../../lib/trees/analysis';
import type { InvariantReport, OpStats, TreeVariant } from '../../lib/trees/types';
import { LabCardHead } from '../ui/LabCardHead';
import { Badge } from '../ui/Badge';
import { heroBody, heroCard, heroCardBody, heroInset, heroLabel, heroMeta } from '../../styles/ui';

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
  const isTrie = variant === 'trie';
  const statLabel = isTrie ? 'palabras' : 'claves (n)';
  /* Cada variante reporta el costo que realmente tiene: rotaciones, intercambios o divisiones. */
  const costs: string[] = [];
  if (lastStats) {
    costs.push(`comparaciones ${lastStats.comparisons}`);
    if (variant === 'avl' || variant === 'rb') costs.push(`rotaciones ${lastStats.rotations}`);
    if (variant === 'heap') costs.push(`intercambios ${lastStats.swaps}`);
    if (variant === 'btree') costs.push(`divisiones ${lastStats.splits}`);
  }
  return (
    <section className={heroCard}>
      <LabCardHead kicker="02 / Análisis" title="Estructura en vivo" meta={<span className={heroMeta}>Auto</span>} />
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
            <span className={heroMeta}>hojas</span>
            <span className="font-mono text-[18px] text-hero-text tabular-nums">{analysis.leaves}</span>
          </div>
        </div>
        <p className={`${heroBody} text-[12px] mt-[6px]`}>{statLabel}: {analysis.n}</p>

        {analysis.bound && (
          <div className={`${heroInset} mt-[10px] p-[12px] flex flex-col gap-[6px]`}>
            <span className={heroLabel}>Cota de altura</span>
            <code className="font-mono text-[13px] text-hero-text">
              ⌊log₂ n⌋ ≤ h ≤ n − 1 → {analysis.bound.low} ≤ {analysis.height} ≤ {analysis.bound.high}
            </code>
          </div>
        )}

        <div className="grid grid-cols-2 gap-[8px] mt-[10px] max-[1280px]:grid-cols-3 max-[620px]:grid-cols-2">
          {invariants.checks.map((c) => (
            <Badge key={c.id} label={c.label} value={c.value} ok={c.ok} />
          ))}
        </div>

        <div className={`${heroInset} mt-[10px] p-[12px] flex flex-col gap-[6px]`}>
          <span className={heroLabel}>Última operación</span>
          {lastOp && lastStats ? (
            <span className="font-mono text-[12px] text-hero-secondary tabular-nums">
              {[lastOp, ...costs].join(' · ')}
            </span>
          ) : (
            <span className={`${heroBody} text-[12px]`}>Sin operaciones trazadas todavía.</span>
          )}
        </div>
      </div>
    </section>
  );
}
