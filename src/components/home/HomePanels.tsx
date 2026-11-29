import { Icon } from '../ui/Icon';
import { HOME_PANEL, panelBody, panelHead, panelKicker, panelMeta, panelTitle } from '../../styles/ui';
import { btnBase, btnGhost } from '../../styles/ui';

const STRUCTURES = [
  {
    glyph: '∪',
    name: 'Conjuntos',
    description: 'Operaciones de unión, intersección y complemento.',
    status: 'EN DISEÑO',
  },
  {
    glyph: '≺',
    name: 'Relaciones',
    description: 'Pruebas de reflexividad, simetría y transitividad.',
    status: 'EN DISEÑO',
  },
  {
    glyph: 'A',
    name: 'Matrices',
    description: 'Adyacencia e incidencia con semántica de estados.',
    status: 'PARCIAL',
  },
  {
    glyph: 'Σ',
    name: 'Combinatoria',
    description: 'Contadores de subgrafos, recorridos y configuraciones.',
    status: 'EN DISEÑO',
  },
];

const HOME_PANEL_SPAN =
  'max-[1280px]:col-span-6 max-[980px]:col-span-6 max-[620px]:col-span-12';

export function MathPanel() {
  return (
    <section
      className={`${HOME_PANEL} col-span-4 ${HOME_PANEL_SPAN}`}
      id="matematicas"
    >
      <div className={panelHead}>
        <div>
          <span className={panelKicker}>04 / MATEMÁTICAS</span>
          <h2 className={panelTitle}>Estructuras matemáticas</h2>
        </div>
        <span className={panelMeta}>ROADMAP</span>
      </div>

      <div className={`${panelBody} flex flex-col gap-[6px]`}>
        {STRUCTURES.map((item) => (
          <div
            className="grid grid-cols-[24px_minmax(0,1fr)_auto] items-center gap-[9px] px-2 py-[7px] border border-line bg-[#060606]"
            key={item.name}
          >
            <span className="text-[#aaa] font-mono text-[13px] text-center">
              {item.glyph}
            </span>
            <div className="flex flex-col gap-[1px]">
              <span className="text-[11px] font-semibold">{item.name}</span>
              <span className="block mt-[1px] text-text-dim text-[10px] leading-[1.4]">
                {item.description}
              </span>
            </div>
            <span className="px-1 py-[1px] border border-[#333] text-text-faint font-mono text-[9px]">
              {item.status}
            </span>
          </div>
        ))}
      </div>

      <p className="mx-0 mt-[10px] mb-0 pt-[10px] px-[13px] pb-[13px] border-t border-dashed border-[#333] text-text-faint font-mono text-[9px] leading-[1.5]">
        Las matrices A y M ya operan en el módulo de grafos; el estudio formal de
        estas estructuras continúa en el roadmap.
      </p>
    </section>
  );
}

export function MethodPanel() {
  const steps = [
    {
      index: '01',
      title: 'Construir',
      description: 'Define la estructura con presets, parámetros y ediciones directas.',
    },
    {
      index: '02',
      title: 'Medir',
      description: 'Obtiene propiedades, grados, conectividad y métricas derivadas.',
    },
    {
      index: '03',
      title: 'Verificar',
      description: 'Consolida resultados con matrices, fórmulas y estados visuales.',
    },
  ];

  return (
    <section
      className={`${HOME_PANEL} col-span-4 ${HOME_PANEL_SPAN}`}
      id="metodo"
    >
      <div className={panelHead}>
        <div>
          <span className={panelKicker}>05 / MÉTODO</span>
          <h2 className={panelTitle}>Método en tres pasos</h2>
        </div>
        <span className={panelMeta}>03 PASOS</span>
      </div>

      <div className={`${panelBody} flex flex-col gap-3`}>
        {steps.map((step) => (
          <div
            className="grid grid-cols-[26px_minmax(0,1fr)] gap-[9px] pb-[10px] border-b border-dashed border-[#2a2a2a] last:pb-0 last:border-b-0"
            key={step.index}
          >
            <span className="text-text-faint font-mono text-[16px] leading-[1.2]">
              {step.index}
            </span>
            <div>
              <h3 className="m-0 text-[12px] font-semibold">{step.title}</h3>
              <p className="mt-[2px] mx-0 mb-0 text-[#888] text-[10px] leading-[1.45]">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function RepoPanel() {
  return (
    <section
      className={`${HOME_PANEL} col-span-4 ${HOME_PANEL_SPAN}`}
      id="repositorio"
    >
      <div className={panelHead}>
        <div>
          <span className={panelKicker}>06 / REPOSITORIO</span>
          <h2 className={panelTitle}>Código abierto</h2>
        </div>
        <span className={panelMeta}>GITHUB</span>
      </div>

      <div className={`${panelBody} flex flex-col gap-[10px]`}>
        <div className="flex items-center gap-[2px] px-[9px] py-2 border border-[#2e2e2e] bg-[#050505] text-[#ccc] font-mono text-[10px] wrap-anywhere">
          Gasdcoder07<span className="text-text-faint">/</span>GraphLab
        </div>
        <p className="m-0 text-[#888] text-[10px] leading-[1.5]">
          Fuentes, tests y diseño monocromo bajo las reglas de GRAFO/LAB para
          nuevas implementaciones.
        </p>

        <div className="flex flex-wrap gap-1" aria-label="Stack del proyecto">
          <span className="px-[5px] py-[2px] border border-[#333] text-text-dim font-mono text-[9px]">
            REACT
          </span>
          <span className="px-[5px] py-[2px] border border-[#333] text-text-dim font-mono text-[9px]">
            TYPESCRIPT
          </span>
          <span className="px-[5px] py-[2px] border border-[#333] text-text-dim font-mono text-[9px]">
            VITE
          </span>
          <span className="px-[5px] py-[2px] border border-[#333] text-text-dim font-mono text-[9px]">
            VITEST
          </span>
        </div>

        <a
          className={`${btnBase} ${btnGhost} self-start mt-auto`}
          href="https://github.com/Gasdcoder07/GraphLab"
          target="_blank"
          rel="noreferrer"
        >
          Ver repositorio
          <Icon name="external" size={14} />
        </a>
      </div>
    </section>
  );
}
