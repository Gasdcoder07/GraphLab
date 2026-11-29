import type { PresetDefinition } from '../data/presets';
import { panel, panelBody, panelHead, panelKicker, panelTitle } from '../styles/ui';

interface DefinitionCardProps {
  preset: PresetDefinition;
}

export function DefinitionCard({ preset }: DefinitionCardProps) {
  return (
    <section className={`${panel} flex-1 max-[980px]:flex-initial`}>
      <div className={panelHead}>
        <div>
          <span className={panelKicker}>DEFINICIÓN FORMAL</span>
          <h2 className={panelTitle}>Marco matemático</h2>
        </div>
        <span className="text-[#555] font-mono text-[20px] leading-none">§</span>
      </div>

      <div className={panelBody}>
        <div className="inline-block mb-[10px] px-[6px] py-[2px] border border-[#444] text-[#aaa] font-mono text-[8px] tracking-[0.1em] uppercase">
          {preset.badge}
        </div>
        <h3 className="mx-0 mt-0 mb-2 text-[15px] leading-[1.25] tracking-[-0.02em]">
          {preset.title}
        </h3>
        <p className="mx-0 mt-0 mb-3 text-text-dim text-[11px] leading-[1.55]">
          {preset.description}
        </p>
        <div className="relative wrap-anywhere px-[10px] pt-[10px] pb-[10px] pl-[24px] border border-[#2e2e2e] bg-[#050505] bg-[image:var(--dots-white-6)] text-[#d8d8d8] font-mono text-[10px] leading-[1.6]">
          <span className="absolute top-[10px] left-[9px] text-[#666]">&gt;</span>
          <code className="[font-family:inherit]">{preset.formula}</code>
          <span
            className="inline-block w-[6px] h-[11px] ml-[2px] bg-white align-[-1px] animate-cursor-blink"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}
