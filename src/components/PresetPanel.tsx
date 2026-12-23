import { memo } from 'react';
import { PRESET_IDS, type PresetDefinition } from '../data/presets';
import { useT } from '../prefs/PrefsProvider';
import type { PresetId, PresetParams } from '../types';
import { LabCardHead } from './ui/LabCardHead';
import { Slider } from './ui/Slider';
import {
  heroAccentIndex,
  heroAccentIndexOn,
  heroBody,
  heroCard,
  heroCardBody,
  heroFocus,
  heroInset,
  heroLabel,
  heroMeta,
} from '../styles/ui';

interface PresetPanelProps {
  preset: PresetDefinition;
  activePreset: PresetId;
  params: PresetParams;
  onSelectPreset: (preset: PresetId) => void;
  onParamChange: (key: keyof PresetParams, value: number) => void;
}

/* Fila como las del selector de la home: superficie más clara al seleccionar,
   índice y flecha en acento (orientación, no estado). */
const PRESET_ROW =
  `grid grid-cols-[22px_minmax(0,1fr)_14px] items-center gap-[10px] w-full px-[14px] py-[9px] rounded-[12px] border-0 text-left cursor-pointer ${heroFocus} ` +
  'transition-colors duration-150 ease-in-out max-[620px]:min-h-[44px]';

const PRESET_NORMAL = 'bg-transparent hover:bg-[var(--hero-block-bg-hover)]';

const PRESET_ACTIVE = 'bg-[var(--hero-block-bg-active)]';

export const PresetPanel = memo(function PresetPanel({
  preset: activeDefinition,
  activePreset,
  params,
  onSelectPreset,
  onParamChange,
}: PresetPanelProps) {
  const t = useT();
  const tp = t.graph.presets;
  const showKn = activePreset === 'complete';
  const showKmn = activePreset === 'bipartite';

  return (
    <section className={heroCard}>
      <LabCardHead
        kicker={tp.kicker}
        title={tp.title}
        meta={<span className={heroMeta}>{String(PRESET_IDS.length).padStart(2, '0')}</span>}
      />

      <div className="p-[10px]">
        <div className="grid grid-cols-1 gap-[2px] max-[980px]:grid-cols-2 max-[620px]:grid-cols-1">
          {PRESET_IDS.map((id, index) => {
            const preset = { id, ...tp.items[id] };
            const active = preset.id === activePreset;
            return (
              <button
                key={preset.id}
                type="button"
                className={`${PRESET_ROW} ${active ? PRESET_ACTIVE : PRESET_NORMAL}`}
                onClick={() => onSelectPreset(preset.id)}
                aria-pressed={active}
                title={preset.title}
              >
                <span
                  className={`font-mono text-[11px] tabular-nums ${heroAccentIndex} ${active ? heroAccentIndexOn : 'text-hero-faint'}`}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span
                  className={`min-w-0 overflow-hidden text-[14px] font-medium tracking-[-0.01em] text-ellipsis whitespace-nowrap ${
                    active ? 'text-hero-text' : 'text-hero-secondary'
                  }`}
                >
                  {preset.name}
                </span>
                <svg
                  className={`text-hero-accent transition-opacity duration-150 ease-in-out ${active ? 'opacity-100' : 'opacity-0'}`}
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            );
          })}
        </div>

        {(showKn || showKmn) && (
          <div className="flex flex-col gap-[16px] mt-[12px] mx-[4px] pt-[16px] pb-[6px] border-t border-hero-line">
            <div className="flex justify-between">
              <span className={heroMeta}>{tp.params}</span>
              <span className="font-mono text-[11px] text-hero-text">
                {showKn ? 'Kₙ' : 'Kₘ,ₙ'}
              </span>
            </div>

            {showKn && (
              <Slider
                label={tp.knOrder}
                value={params.kn}
                min={3}
                max={7}
                onChange={(value) => onParamChange('kn', value)}
              />
            )}

            {showKmn && (
              <>
                <Slider
                  label={tp.kmnM}
                  value={params.km}
                  min={1}
                  max={5}
                  onChange={(value) => onParamChange('km', value)}
                />
                <Slider
                  label={tp.kmnN}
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

      {/* Definición formal del preset activo: sección al pie, sin titular propio. */}
      <section
        className={`${heroCardBody} border-t border-hero-line`}
        aria-labelledby="preset-definition-label"
      >
        <div className="flex items-center justify-between mb-[12px]">
          <span className={heroLabel} id="preset-definition-label">
            {tp.definition}
          </span>
          <span className="font-mono text-[18px] leading-none text-hero-muted" aria-hidden="true">
            §
          </span>
        </div>
        <span className="inline-flex items-center h-[24px] px-[10px] rounded-full bg-[var(--hero-cta-bg)] font-mono text-[10px] tracking-[0.08em] text-hero-muted">
          {activeDefinition.badge}
        </span>
        <h3 className="mx-0 mt-[12px] mb-[6px] text-[16px] font-medium leading-[1.3] tracking-[-0.01em] text-hero-text">
          {activeDefinition.title}
        </h3>
        <p className={`${heroBody} text-[13px] mb-[12px]`}>{activeDefinition.description}</p>
        <div
          className={`${heroInset} relative wrap-anywhere py-[12px] pr-[14px] pl-[30px] font-mono text-[12px] leading-[1.6] text-hero-text`}
        >
          <span className="absolute top-[12px] left-[14px] text-hero-accent" aria-hidden="true">
            &gt;
          </span>
          <code className="[font-family:inherit]">{activeDefinition.formula}</code>
          <span
            className="inline-block w-[7px] h-[13px] ml-[3px] bg-hero-text align-[-2px] animate-cursor-blink"
            aria-hidden="true"
          />
        </div>
      </section>
    </section>
  );
});
