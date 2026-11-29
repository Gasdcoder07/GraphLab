import { useMemo } from 'react';
import type { GraphAnalysis } from '../lib/analysis';
import {
  buildAdjacencyMatrix,
  buildIncidenceMatrix,
} from '../lib/matrices';
import type { GraphState, MatrixTab } from '../types';
import { Icon } from './ui/Icon';
import { matrixCell, panel, panelBody, panelHead, panelKicker, panelMeta, panelTitle } from '../styles/ui';

interface MatrixPanelProps {
  state: GraphState;
  analysis: GraphAnalysis;
  onTab: (tab: MatrixTab) => void;
}

const MATRIX_TAB =
  'flex-1 px-1 py-[6px] border-0 bg-transparent text-[#888] font-mono text-[9px] tracking-[0.04em] uppercase cursor-pointer ' +
  'transition-[background-color,color] duration-[0.14s] ease-in-out';

const MATRIX_TAB_NORMAL = 'hover:text-white';

const MATRIX_TAB_ACTIVE = 'bg-paper text-black hover:text-black hover:bg-paper';

const MATRIX_TH =
  'sticky top-0 z-2 bg-[#111] text-[#aaa] font-semibold w-[28px] h-[28px] p-0 border-r border-b border-[#222]';

function cellClass(value: number, tab: MatrixTab): string {
  const base = matrixCell;
  if (tab === 'adj') {
    if (value > 1) return `${base} bg-white text-black font-bold shadow-[inset_0_0_0_2px_#000]`;
    return value > 0 ? `${base} bg-paper text-black font-bold` : `${base} bg-[#050505] text-[#555]`;
  }

  if (value === 2)
    return `${base} bg-paper bg-[image:var(--dots-black-40)] text-black font-bold`;
  if (value > 0) return `${base} bg-paper text-black font-bold`;
  if (value < 0)
    return `${base} bg-[#0a0a0a] text-white font-bold shadow-[inset_0_0_0_1px_#777]`;
  return `${base} bg-[#050505] text-[#555]`;
}

export function MatrixPanel({
  state,
  analysis,
  onTab,
}: MatrixPanelProps) {
  const { nodes, edges, directed, matrixTab } = state;
  const n = nodes.length;
  const m = edges.length;

  const matrix = useMemo(() => {
    if (matrixTab === 'adj') {
      return buildAdjacencyMatrix(
        nodes,
        edges,
        directed,
        analysis.idToIndex,
      );
    }
    return buildIncidenceMatrix(
      nodes,
      edges,
      directed,
      analysis.idToIndex,
    );
  }, [nodes, edges, directed, matrixTab, analysis.idToIndex]);

  const caption =
    matrixTab === 'adj'
      ? `Matriz de adyacencia A (${n}×${n}): número de aristas entre vᵢ y vⱼ.`
      : directed
        ? `Matriz de incidencia M (${n}×${m}): −1 sale de vᵢ, +1 entra en vᵢ.`
        : `Matriz de incidencia M (${n}×${m}): 1 si eⱼ incide en vᵢ; 2 si es bucle.`;

  const showEmpty = n === 0 || (matrixTab === 'inc' && m === 0);

  return (
    <section className={`${panel} flex flex-col`}>
      <div className={panelHead}>
        <div>
          <span className={panelKicker}>03 / MATRICES</span>
          <h2 className={panelTitle}>Representación matricial</h2>
        </div>
        <span className={panelMeta}>
          {matrixTab === 'adj' ? `${n}×${n}` : `${n}×${m}`}
        </span>
      </div>

      <div className={panelBody}>
        <div
          className="flex gap-0 mb-2 p-[2px] border border-[#333] bg-[#050505]"
          role="tablist"
          aria-label="Tipo de matriz"
        >
          <button
            type="button"
            role="tab"
            aria-selected={matrixTab === 'adj'}
            className={`${MATRIX_TAB} ${matrixTab === 'adj' ? MATRIX_TAB_ACTIVE : MATRIX_TAB_NORMAL}`}
            onClick={() => onTab('adj')}
          >
            A · Adyacencia
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={matrixTab === 'inc'}
            className={`${MATRIX_TAB} ${matrixTab === 'inc' ? MATRIX_TAB_ACTIVE : MATRIX_TAB_NORMAL}`}
            onClick={() => onTab('inc')}
          >
            M · Incidencia
          </button>
        </div>

        <p className="mx-0 mt-0 mb-2 text-[#888] text-[10px] leading-[1.5]">
          {caption}
        </p>

        {showEmpty ? (
          <div className="flex flex-col items-center justify-center gap-[10px] min-h-[150px] p-4 border border-dashed border-[#333] bg-[#050505] bg-[image:var(--dots-white-6)] text-[#777] font-mono text-[10px] text-center [&_svg]:text-[#555]">
            <Icon name="matrix" size={26} />
            <span>
              {n === 0
                ? 'Agrega vértices al lienzo para generar las matrices.'
                : 'Agrega aristas para visualizar las columnas de incidencia.'}
            </span>
          </div>
        ) : (
          <div className="max-h-[320px] max-[1280px]:max-h-[360px] overflow-auto border border-[#2a2a2a] bg-[#050505]">
            <table
              className="min-w-full border-separate border-spacing-0 font-mono text-[10px] text-center"
              aria-label={caption}
            >
              <thead>
                <tr>
                  <th
                    className={`${MATRIX_TH} sticky left-0 z-3! bg-black! text-white!`}
                    scope="col"
                  >
                    {matrixTab === 'adj' ? 'A' : 'M'}
                  </th>
                  {matrixTab === 'adj'
                    ? nodes.map((node) => (
                        <th key={node.id} scope="col" className={MATRIX_TH}>
                          {node.label}
                        </th>
                      ))
                    : edges.map((edge, index) => (
                        <th key={edge.id} scope="col" className={MATRIX_TH}>
                          e{index + 1}
                        </th>
                      ))}
                </tr>
              </thead>
              <tbody>
                {matrix.map((row, rowIndex) => (
                  <tr key={nodes[rowIndex]?.id ?? rowIndex}>
                    <th
                      className="sticky left-0 z-1 bg-[#111] text-[#aaa] font-semibold w-[28px] h-[28px] p-0 border-r border-b border-[#222]"
                      scope="row"
                    >
                      {nodes[rowIndex]?.label}
                    </th>
                    {row.map((value, columnIndex) => {
                      const display =
                        matrixTab === 'inc' && directed && value > 0
                          ? `+${value}`
                          : String(value);
                      return (
                        <td
                          key={`${rowIndex}-${columnIndex}`}
                          className={cellClass(value, matrixTab)}
                          title={`${nodes[rowIndex]?.label} · ${
                            matrixTab === 'adj'
                              ? nodes[columnIndex]?.label
                              : `e${columnIndex + 1}`
                          } = ${display}`}
                        >
                          {display}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
