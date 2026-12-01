import { LIST_VARIANTS, type ListVariantDefinition, type SeedKind } from '../../lib/lists/seeds';
import type { ListParams, ListVariant } from '../../lib/lists/types';
import { MAX_NODES } from '../../lib/lists/types';
import { LabCardHead } from '../ui/LabCardHead';
import { Slider } from '../ui/Slider';
import {
  heroBody,
  heroCard,
  heroCardBody,
  heroFocus,
  heroInset,
  heroLabel,
  heroMeta,
  heroSegment,
  heroSegmentActive,
  heroSegmentItem,
  heroSegmentNormal,
} from '../../styles/ui';

interface ListVariantPanelProps {
  variant: ListVariant;
  definition: ListVariantDefinition;
  params: ListParams;
  seedKind: SeedKind;
  onSelectVariant: (variant: ListVariant) => void;
  onLoadSeed: (kind: SeedKind) => void;
  onParam: (key: keyof ListParams, value: number) => void;
}

const ROW =
  `grid grid-cols-[22px_minmax(0,1fr)_auto_14px] items-center gap-[10px] w-full px-[14px] py-[9px] rounded-[12px] border-0 text-left cursor-pointer ${heroFocus} ` +
  'transition-colors duration-150 ease-in-out max-[620px]:min-h-[44px] min-[1281px]:py-[7px]';

const SEED_LABEL: Record<SeedKind, string> = {
  sorted: 'Ordenada',
  random: 'Aleatoria',
  canonical: 'Ejemplo',
};

/** Panel de variantes: lista, definición formal y semillas (DESIGN.md Parte VIII). */
export function ListVariantPanel({
  variant,
  definition,
  params,
  seedKind,
  onSelectVariant,
  onLoadSeed,
  onParam,
}: ListVariantPanelProps) {
  return (
    <section className={heroCard}>
      <LabCardHead kicker="01 / Variantes" title="Estructuras" />
      <div className={heroCardBody}>
        <ul className="flex flex-col gap-[4px] m-0 p-0 list-none" aria-label="Variantes de lista">
          {LIST_VARIANTS.map((v, i) => {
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
                  <span className={`text-[14px] truncate ${active ? 'text-hero-text font-medium' : 'text-hero-secondary'}`}>
                    {v.name}
                  </span>
                  <span className={heroMeta}>{v.badge}</span>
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
          <p className={`${heroBody} text-[13px] line-clamp-3`}>{definition.description}</p>
          <code className="font-mono text-[12px] text-hero-secondary break-words">{definition.formula}</code>
        </div>

        <div className="flex flex-col gap-[10px] mt-[12px]">
          <span className={heroLabel}>Semilla</span>
          <div
            className={`${heroSegment} w-full`}
            role="group"
            aria-label="Tipo de semilla"
            title="Carga una semilla para reemplazar la lista actual de esta variante"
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
          <Slider label="Nodos (n)" value={params.n} min={1} max={MAX_NODES - 4} onChange={(v) => onParam('n', v)} />
        </div>
      </div>
    </section>
  );
}
