import { HEAP_VARIANT_BADGES, HEAP_VARIANT_IDS, type HeapSeedKind, type HeapVariantDefinition } from '../../lib/heaps/seeds';
import { MAX_HEAP, type HeapParams, type HeapVariant } from '../../lib/heaps/types';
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
import { useT } from '../../prefs/PrefsProvider';

interface HeapVariantPanelProps {
  variant: HeapVariant;
  definition: HeapVariantDefinition;
  params: HeapParams;
  seedKind: HeapSeedKind;
  onSelectVariant: (variant: HeapVariant) => void;
  onLoadSeed: (kind: HeapSeedKind) => void;
  onParam: (key: keyof HeapParams, value: number) => void;
}

const ROW =
  `grid grid-cols-[22px_minmax(0,1fr)_auto_14px] items-center gap-[10px] w-full px-[14px] py-[9px] rounded-[12px] border-0 text-left cursor-pointer ${heroFocus} ` +
  'transition-colors duration-150 ease-in-out max-[620px]:min-h-[44px] min-[1281px]:py-[7px]';

const SEED_KINDS: HeapSeedKind[] = ['sorted', 'random', 'canonical'];

/** Panel de variantes de HEAP/LAB: min-heap o max-heap, definición formal y semillas (DESIGN.md XII.1). */
export function HeapVariantPanel({
  variant,
  definition,
  params,
  seedKind,
  onSelectVariant,
  onLoadSeed,
  onParam,
}: HeapVariantPanelProps) {
  const t = useT();
  const tv = t.heap.variants;
  return (
    <section className={heroCard}>
      <LabCardHead kicker={tv.kicker} title={tv.title} />
      <div className={heroCardBody}>
        <ul className="flex flex-col gap-[4px] m-0 p-0 list-none" aria-label={tv.list}>
          {HEAP_VARIANT_IDS.map((id, i) => {
            const active = id === variant;
            return (
              <li key={id}>
                <button
                  type="button"
                  className={`${ROW} ${active ? 'bg-[var(--hero-block-bg-active)]' : 'bg-transparent hover:bg-[var(--hero-block-bg-hover)]'}`}
                  aria-pressed={active}
                  onClick={() => onSelectVariant(id)}
                >
                  <span className={`font-mono text-[11px] tabular-nums ${active ? 'text-hero-text' : 'text-hero-faint'}`}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className={`text-[14px] truncate ${active ? 'text-hero-text font-medium' : 'text-hero-secondary'}`}>
                    {tv.items[id].name}
                  </span>
                  <span className={heroMeta}>{HEAP_VARIANT_BADGES[id]}</span>
                  <span className={`font-mono text-[12px] ${active ? 'text-hero-accent' : 'text-hero-faint'}`} aria-hidden="true">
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
          <span className={heroLabel}>{tv.seed}</span>
          <div className={`${heroSegment} w-full`} role="group" aria-label={tv.seedGroup} title={tv.seedTitle}>
            {SEED_KINDS.map((kind) => (
              <button
                key={kind}
                type="button"
                className={`${heroSegmentItem} flex-1 ${seedKind === kind ? heroSegmentActive : heroSegmentNormal}`}
                aria-pressed={seedKind === kind}
                onClick={() => onLoadSeed(kind)}
              >
                {t.tree.variants.seeds[kind]}
              </button>
            ))}
          </div>
          <Slider label={tv.keysN} value={params.n} min={1} max={MAX_HEAP} onChange={(v) => onParam('n', v)} />
        </div>
      </div>
    </section>
  );
}
