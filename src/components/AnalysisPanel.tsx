import type { GraphAnalysis } from '../lib/analysis';
import { Badge } from './ui/Badge';
import { Icon } from './ui/Icon';
import { LabCardHead } from './ui/LabCardHead';
import { heroCard, heroCardBody, heroInset, heroMeta } from '../styles/ui';

interface AnalysisPanelProps {
  analysis: GraphAnalysis;
  directed: boolean;
}

const STAT = 'flex flex-col gap-[8px] px-[12px] py-[14px] rounded-[12px] bg-[var(--hero-block-bg-hover)]';

const STAT_LABEL = 'font-mono text-[10px] tracking-[0.1em] uppercase text-hero-faint';

const STAT_VALUE = 'font-mono text-[28px] font-normal leading-none tabular-nums text-hero-text';

export function AnalysisPanel({
  analysis,
  directed,
}: AnalysisPanelProps) {
  const empty = analysis.n === 0;
  const simpleOk = !empty && analysis.isSimple;
  const connectedOk = !empty && analysis.isConnected;
  const bipartiteOk = !empty && analysis.isBipartite;
  const completeOk = !empty && analysis.isComplete;
  const eulerOk =
    analysis.eulerStatus === 'Circuito de Euler' ||
    analysis.eulerStatus === 'Camino de Euler';

  return (
    <section className={heroCard}>
      <LabCardHead
        kicker="02 / Análisis"
        title="Estructura en vivo"
        meta={<span className={heroMeta}>Auto</span>}
      />

      <div className={heroCardBody}>
        <div className="grid grid-cols-3 gap-[8px]">
          <div className={STAT}>
            <span className={STAT_LABEL}>
              Orden |V|
            </span>
            <strong className={STAT_VALUE}>
              {analysis.n}
            </strong>
          </div>
          <div className={STAT}>
            <span className={STAT_LABEL}>
              Tamaño |E|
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
            Lema del apretón de manos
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
            label="Grafo simple"
            value={
              empty
                ? 'Vacío'
                : analysis.isSimple
                  ? 'Sí · sin bucles'
                  : 'No · multigrafo'
            }
            ok={simpleOk}
          />
          <Badge
            label="Conectividad"
            value={
              empty
                ? 'Vacío'
                : analysis.isConnected
                  ? 'Conexo · 1 comp.'
                  : `Disconexo · ${analysis.components} comp.`
            }
            ok={connectedOk}
          />
          <Badge
            label="Bipartido"
            value={
              empty
                ? 'Vacío'
                : analysis.isBipartite
                  ? 'Sí · 2-coloreable'
                  : 'No · ciclo impar'
            }
            ok={bipartiteOk}
          />
          <Badge
            label="Completo"
            value={
              empty
                ? 'Vacío'
                : analysis.isComplete
                  ? `Sí · K_${analysis.n}`
                  : 'No'
            }
            ok={completeOk}
          />
          <Badge
            label="Trayectoria de Euler"
            value={
              empty
                ? 'Sin aristas'
                : directed
                  ? 'N/A · digrafo'
                  : analysis.m === 0
                    ? 'Sin aristas'
                    : analysis.eulerStatus
            }
            ok={eulerOk}
            wide
          />
        </div>

        <div className="flex flex-wrap gap-y-2 gap-x-[18px] mt-[16px] pt-[14px] border-t border-hero-line font-mono text-[10px] tracking-[0.08em] uppercase text-hero-faint">
          <span>
            Componentes <b className="ml-[4px] font-semibold tabular-nums text-hero-text">{analysis.components}</b>
          </span>
          <span>
            Grados impares <b className="ml-[4px] font-semibold tabular-nums text-hero-text">{analysis.oddDegreeCount}</b>
          </span>
          <span>
            Bucles <b className="ml-[4px] font-semibold tabular-nums text-hero-text">{analysis.hasLoops ? 'sí' : 'no'}</b>
          </span>
        </div>
      </div>
    </section>
  );
}
