import { memo } from 'react';
import type { GraphAnalysis } from '../lib/analysis';
import { Badge } from './ui/Badge';
import { Icon } from './ui/Icon';
import { LabCardHead } from './ui/LabCardHead';
import { heroCard, heroCardBody, heroInset, heroMeta } from '../styles/ui';
import { useT } from '../prefs/PrefsProvider';

interface AnalysisPanelProps {
  analysis: GraphAnalysis;
  directed: boolean;
}

const STAT = 'flex flex-col gap-[8px] px-[12px] py-[14px] rounded-[12px] bg-[var(--hero-block-bg-hover)]';

const STAT_LABEL = 'font-mono text-[10px] tracking-[0.1em] uppercase text-hero-faint';

const STAT_VALUE = 'font-mono text-[28px] font-normal leading-none tabular-nums text-hero-text';

export const AnalysisPanel = memo(function AnalysisPanel({
  analysis,
  directed,
}: AnalysisPanelProps) {
  const ta = useT().graph.analysis;
  const empty = analysis.n === 0;
  const simpleOk = !empty && analysis.isSimple;
  const connectedOk = !empty && analysis.isConnected;
  const bipartiteOk = !empty && analysis.isBipartite;
  const completeOk = !empty && analysis.isComplete;
  const eulerOk = analysis.eulerStatus === 'circuit' || analysis.eulerStatus === 'path';

  return (
    <section className={heroCard}>
      <LabCardHead
        kicker={ta.kicker}
        title={ta.title}
        meta={<span className={heroMeta}>{ta.auto}</span>}
      />

      <div className={heroCardBody}>
        <div className="grid grid-cols-3 gap-[8px]">
          <div className={STAT}>
            <span className={STAT_LABEL}>
              {ta.order}
            </span>
            <strong className={STAT_VALUE}>
              {analysis.n}
            </strong>
          </div>
          <div className={STAT}>
            <span className={STAT_LABEL}>
              {ta.size}
            </span>
            <strong className={STAT_VALUE}>
              {analysis.m}
            </strong>
          </div>
          <div className={STAT}>
            <span className={STAT_LABEL}>
              Σ deg(v)
            </span>
            <strong className={STAT_VALUE}>
              {analysis.degSum}
            </strong>
          </div>
        </div>

        <div className={`${heroInset} flex items-center justify-between gap-3 mt-[8px] px-[14px] py-[11px]`}>
          <span className="text-[13px] text-hero-secondary">
            {ta.handshake}
          </span>
          <span className="inline-flex items-center gap-[6px] font-mono text-[12px] tabular-nums text-hero-text whitespace-nowrap">
            <span className="text-hero-accent">
              <Icon name="check" size={13} />
            </span>
            {analysis.degSum} = 2 · {analysis.m}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-[8px] mt-[12px] max-[620px]:grid-cols-1">
          <Badge
            label={ta.simple}
            value={empty ? ta.empty : analysis.isSimple ? ta.simpleYes : ta.simpleNo}
            ok={simpleOk}
          />
          <Badge
            label={ta.connectivity}
            value={empty ? ta.empty : analysis.isConnected ? ta.connected : ta.disconnected(analysis.components)}
            ok={connectedOk}
          />
          <Badge
            label={ta.bipartite}
            value={empty ? ta.empty : analysis.isBipartite ? ta.bipartiteYes : ta.bipartiteNo}
            ok={bipartiteOk}
          />
          <Badge
            label={ta.complete}
            value={empty ? ta.empty : analysis.isComplete ? ta.completeYes(analysis.n) : ta.no}
            ok={completeOk}
          />
          <Badge
            label={ta.euler}
            value={
              empty
                ? ta.noEdges
                : directed
                  ? ta.notApplicable
                  : analysis.m === 0
                    ? ta.noEdges
                    : ta.eulerStatus[analysis.eulerStatus]
            }
            ok={eulerOk}
            wide
          />
        </div>

        <div className="flex flex-wrap gap-y-2 gap-x-[18px] mt-[16px] pt-[14px] border-t border-hero-line font-mono text-[10px] tracking-[0.08em] uppercase text-hero-faint">
          <span>
            {ta.components} <b className="ml-[4px] font-semibold tabular-nums text-hero-text">{analysis.components}</b>
          </span>
          <span>
            {ta.oddDegrees} <b className="ml-[4px] font-semibold tabular-nums text-hero-text">{analysis.oddDegreeCount}</b>
          </span>
          <span>
            {ta.loops} <b className="ml-[4px] font-semibold tabular-nums text-hero-text">{analysis.hasLoops ? ta.yes : ta.noLower}</b>
          </span>
        </div>
      </div>
    </section>
  );
});
