import type { GraphAnalysis } from '../lib/analysis';
import { Badge } from './ui/Badge';
import { Icon } from './ui/Icon';
import { panel, panelBody, panelHead, panelKicker, panelMeta, panelTitle } from '../styles/ui';

interface AnalysisPanelProps {
  analysis: GraphAnalysis;
  directed: boolean;
}

const STAT =
  'p-[8px] px-[6px] border border-line bg-[#060606] bg-[image:var(--dots-white-6)] text-center';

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
    <section className={panel}>
      <div className={panelHead}>
        <div>
          <span className={panelKicker}>02 / ANÁLISIS</span>
          <h2 className={panelTitle}>Estructura en vivo</h2>
        </div>
        <span className={panelMeta}>AUTO</span>
      </div>

      <div className={panelBody}>
        <div className="grid grid-cols-3 gap-[6px]">
          <div className={STAT}>
            <span className="block mb-[3px] text-[#777] font-mono text-[8px] tracking-[0.05em] uppercase">
              Orden |V|
            </span>
            <strong className="text-white font-mono text-[20px] leading-none">
              {analysis.n}
            </strong>
          </div>
          <div className={STAT}>
            <span className="block mb-[3px] text-[#777] font-mono text-[8px] tracking-[0.05em] uppercase">
              Tamaño |E|
            </span>
            <strong className="text-white font-mono text-[20px] leading-none">
              {analysis.m}
            </strong>
          </div>
          <div className={STAT}>
            <span className="block mb-[3px] text-[#777] font-mono text-[8px] tracking-[0.05em] uppercase">
              Σ deg(v)
            </span>
            <strong className="text-white font-mono text-[20px] leading-none">
              {analysis.degSum}
            </strong>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 mt-2 px-[8px] py-[7px] border border-[#2e2e2e] bg-[#050505] font-mono text-[9px]">
          <span className="text-[#888]">
            Lema del apretón de manos
          </span>
          <span className="inline-flex items-center gap-1 text-white whitespace-nowrap">
            <Icon name="check" size={12} />
            {analysis.degSum} = 2 · {analysis.m}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-[6px] mt-[10px] max-[620px]:grid-cols-1">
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

        <div className="flex flex-wrap gap-y-2 gap-x-3 mt-[10px] pt-[9px] border-t border-dashed border-[#333] text-[#777] font-mono text-[8px] tracking-[0.04em] uppercase">
          <span>
            Componentes <b className="text-[#ccc] font-semibold">{analysis.components}</b>
          </span>
          <span>
            Grados impares <b className="text-[#ccc] font-semibold">{analysis.oddDegreeCount}</b>
          </span>
          <span>
            Bucles <b className="text-[#ccc] font-semibold">{analysis.hasLoops ? 'sí' : 'no'}</b>
          </span>
        </div>
      </div>
    </section>
  );
}
