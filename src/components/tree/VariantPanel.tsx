import { VARIANTS, type SeedKind, type VariantDefinition } from '../../lib/trees/seeds';
import type { TreeParams, TreeVariant } from '../../lib/trees/types';
import { LabCardHead } from '../ui/LabCardHead';
import { Slider } from '../ui/Slider';
import { heroBody, heroCard, heroCardBody, heroFocus, heroInset, heroLabel, heroMeta, heroSegment, heroSegmentActive, heroSegmentItem, heroSegmentNormal } from '../../styles/ui';

interface VariantPanelProps {
  variant: TreeVariant;
  definition: VariantDefinition;
  params: TreeParams;
  seedKind: SeedKind;
  onSelectVariant: (variant: TreeVariant) => void;
  onLoadSeed: (kind: SeedKind) => void;
  onParam: (key: keyof TreeParams, value: number | 'min' | 'max') => void;
}

const ROW =
  `grid grid-cols-[22px_minmax(0,1fr)_14px] items-center gap-[10px] w-full px-[14px] py-[9px] rounded-[12px] border-0 text-left cursor-pointer ${heroFocus} ` +
  'transition-colors duration-150 ease-in-out max-[620px]:min-h-[44px] min-[1281px]:py-[7px]';

const SEED_LABEL: Record<SeedKind, string> = {
  sorted: 'Ordenada',
  random: 'Aleatoria',
  canonical: 'Ejemplo',
};

/** Panel de variantes: lista, definición formal y semillas (DESIGN.md Parte VII). */
export function VariantPanel({
  variant,
  definition,
  params,
  seedKind,
  onSelectVariant,
  onLoadSeed,
  onParam,
}: VariantPanelProps) {
  const numeric = variant !== 'trie';
  return (
    <section className={heroCard}>
      <LabCardHead kicker="01 / Variantes" title="Estructuras" />
      <div className={heroCardBody}>
        <ul className="flex flex-col gap-[4px] m-0 p-0 list-none" aria-label="Variantes de árbol">
          {VARIANTS.map((v, i) => {
            const active = v.id === variant;
            return (
              <li key={v.id}>
                <button
                  type="button"
                  className={`${ROW} ${active ? 'bg-[var(--hero-block-bg-active)]' : 'bg-transparent hover:bg-[var(--hero-block-bg-hover)]'}`}
                  aria-pressed={active}
                  onClick={() => onSelectVariant(v.id)}
                >
                  <span className={`font-mono text-[11px] tabular-nums ${active ? 'text-hero-text' : 'text-hero-faint'}`}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-[14px] truncate ${active ? 'text-hero-text font-medium' : 'text-hero-secondary'}`}>
                      {v.name}
                    </span>
                    <span className={`${heroMeta} min-[1281px]:hidden`}>{v.badge}</span>
                  </span>
                  <span className="font-mono text-[12px] text-hero-accent" aria-hidden="true">
                    {active ? '●' : '›'}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className={`${heroInset} mt-[12px] p-[14px] flex flex-col gap-[8px]`}>
          <span className={heroLabel}>{definition.badge}</span>
          <h3 className="m-0 text-[15px] font-medium text-hero-text">{definition.title}</h3>
          <p className={`${heroBody} text-[13px] line-clamp-2`}>{definition.description}</p>
          <code className="font-mono text-[12px] text-hero-secondary break-words">{definition.formula}</code>
        </div>

        <div className="flex flex-col gap-[10px] mt-[12px]">
          <span className={heroLabel}>Semilla</span>
          <div
            className={`${heroSegment} w-full`}
            role="group"
            aria-label="Tipo de semilla"
            title="Carga una semilla para reemplazar el árbol actual de esta variante"
          >
            {(Object.keys(SEED_LABEL) as SeedKind[]).map((kind) => (
              <button
                key={kind}
                type="button"
                className={`${heroSegmentItem} flex-1 ${seedKind === kind ? heroSegmentActive : heroSegmentNormal}`}
                aria-pressed={seedKind === kind}
                onClick={() => onLoadSeed(kind)}
              >
                {SEED_LABEL[kind]}
              </button>
            ))}
          </div>

          {numeric && variant !== 'heap' && variant !== 'btree' && (
            <Slider label="Claves (n)" value={params.n} min={1} max={15} onChange={(v) => onParam('n', v)} />
          )}
          {variant === 'trie' && (
            <Slider label="Palabras (n)" value={params.n} min={1} max={12} onChange={(v) => onParam('n', v)} />
          )}
          {variant === 'heap' && (
            <>
              <Slider label="Claves (n)" value={params.n} min={1} max={15} onChange={(v) => onParam('n', v)} />
              <div className={heroSegment} role="group" aria-label="Tipo de heap">
                {(['min', 'max'] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    className={`${heroSegmentItem} flex-1 ${params.heapKind === kind ? heroSegmentActive : heroSegmentNormal}`}
                    aria-pressed={params.heapKind === kind}
                    onClick={() => onParam('heapKind', kind)}
                  >
                    {kind === 'min' ? 'Min-heap' : 'Max-heap'}
                  </button>
                ))}
              </div>
            </>
          )}
          {variant === 'btree' && (
            <>
              <Slider label="Claves (n)" value={params.n} min={1} max={15} onChange={(v) => onParam('n', v)} />
              <Slider label="Orden mínimo t" value={params.t} min={2} max={4} onChange={(v) => onParam('t', v)} />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
