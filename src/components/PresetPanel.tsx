import { PRESETS } from '../data/presets';
import type { PresetId, PresetParams } from '../types';
import { Slider } from './ui/Slider';
import { panel, panelBody, panelHead, panelKicker, panelMeta, panelTitle } from '../styles/ui';

interface PresetPanelProps {
  activePreset: PresetId;
  params: PresetParams;
  onSelectPreset: (preset: PresetId) => void;
  onParamChange: (key: keyof PresetParams, value: number) => void;
}

const PRESET_BASE =
  'flex items-center justify-between gap-2 w-full px-[10px] py-[9px] border text-left cursor-pointer ' +
  'transition-[background-color,border-color,color,transform] duration-[0.14s] ease-in-out active:translate-x-px active:translate-y-px';

const PRESET_NORMAL =
  'border-line bg-[#090909] text-text hover:border-[#555] hover:bg-[#141414]';

const PRESET_ACTIVE =
  'border-white bg-paper text-black shadow-[3px_3px_0_#2a2a2a] hover:border-white hover:bg-[#e8e8e8] hover:text-black';

export function PresetPanel({
  activePreset,
  params,
  onSelectPreset,
  onParamChange,
}: PresetPanelProps) {
  const showKn = activePreset === 'complete';
  const showKmn = activePreset === 'bipartite';

  return (
    <section className={panel}>
      <div className={panelHead}>
        <div>
          <span className={panelKicker}>01 / FAMILIAS</span>
          <h2 className={panelTitle}>Tipos de grafo</h2>
        </div>
        <span className={panelMeta}>{PRESETS.length}</span>
      </div>

      <div className={panelBody}>
        <div className="grid grid-cols-1 gap-[6px] max-[980px]:grid-cols-2 max-[620px]:grid-cols-1">
          {PRESETS.map((preset) => {
            const active = preset.id === activePreset;
            return (
              <button
                key={preset.id}
                type="button"
                className={`${PRESET_BASE} ${active ? PRESET_ACTIVE : PRESET_NORMAL}`}
                onClick={() => onSelectPreset(preset.id)}
                aria-pressed={active}
                title={preset.title}
              >
                <span className="overflow-hidden text-[11px] font-semibold tracking-[-0.01em] text-ellipsis whitespace-nowrap">
                  {preset.name}
                </span>
                <span className="flex-none px-1 py-[1px] border border-current font-mono text-[8px] opacity-65 whitespace-nowrap">
                  {preset.badge}
                </span>
              </button>
            );
          })}
        </div>

        {(showKn || showKmn) && (
          <div className="flex flex-col gap-3 mt-[14px] pt-3 border-t border-dashed border-[#333]">
            <div className="flex justify-between text-[#777] font-mono text-[8px] tracking-[0.14em]">
              <span>PARÁMETROS</span>
              <span className="text-white">
                {showKn ? 'Kₙ' : 'Kₘ,ₙ'}
              </span>
            </div>

            {showKn && (
              <Slider
                label="Orden n de Kₙ"
                value={params.kn}
                min={3}
                max={7}
                onChange={(value) => onParamChange('kn', value)}
              />
            )}

            {showKmn && (
              <>
                <Slider
                  label="Partición |V₁| = m"
                  value={params.km}
                  min={1}
                  max={5}
                  onChange={(value) => onParamChange('km', value)}
                />
                <Slider
                  label="Partición |V₂| = n"
                  value={params.kn2}
                  min={1}
                  max={5}
                  onChange={(value) => onParamChange('kn2', value)}
                />
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
