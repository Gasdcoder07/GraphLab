import { probeRule } from '../../lib/hash/hashing';
import { HASH_VARIANT_BADGES, HASH_VARIANT_IDS, type HashSeedKind, type HashVariantDefinition } from '../../lib/hash/seeds';
import type { HashParams, HashVariant } from '../../lib/hash/types';
import { PRIME_CAPACITIES } from '../../lib/hash/types';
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

interface HashVariantPanelProps {
  variant: HashVariant;
  definition: HashVariantDefinition;
  /** Capacidad de la tabla actual (la fórmula la usa). */
  m: number;
  params: HashParams;
  seedKind: HashSeedKind;
  onSelectVariant: (variant: HashVariant) => void;
  onLoadSeed: (kind: HashSeedKind) => void;
  onParam: (key: keyof HashParams, value: number) => void;
}

const ROW =
  `grid grid-cols-[22px_minmax(0,1fr)_auto] items-center gap-[10px] w-full px-[14px] py-[9px] rounded-[12px] border-0 text-left cursor-pointer ${heroFocus} ` +
  'transition-colors duration-150 ease-in-out max-[620px]:min-h-[44px] min-[1281px]:py-[7px]';

const SEED_KINDS: HashSeedKind[] = ['canonical', 'random', 'collisions'];

/** Panel de variantes: estrategias de colisión, función de sondeo, semillas y capacidad (DESIGN.md Parte X). */
export function HashVariantPanel({
  variant,
  definition,
  m,
  params,
  seedKind,
  onSelectVariant,
  onLoadSeed,
  onParam,
}: HashVariantPanelProps) {
  const tv = useT().hash.variants;
  return (
    <section className={heroCard}>
      <LabCardHead kicker={tv.kicker} title={tv.title} />
      <div className={heroCardBody}>
        <ul className="flex flex-col gap-[4px] m-0 p-0 list-none" aria-label={tv.list}>
          {HASH_VARIANT_IDS.map((id, i) => {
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
                  <span className={`${heroMeta} ${active ? 'text-hero-accent' : ''}`}>{HASH_VARIANT_BADGES[id]}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className={`${heroInset} mt-[12px] p-[14px] flex flex-col gap-[8px]`}>
          <span className={heroLabel}>{definition.badge}</span>
          <h3 className="m-0 text-[15px] font-medium text-hero-text">{definition.title}</h3>
          <p className={`${heroBody} text-[13px]`}>{definition.description}</p>
          <code className="font-mono text-[12px] text-hero-secondary break-words">{probeRule(variant, m)}</code>
        </div>

        <div className="flex flex-col gap-[12px] mt-[16px]">
          <span className={heroLabel}>{tv.seed}</span>
          <Slider label={tv.keysN} value={params.n} min={1} max={16} onChange={(v) => onParam('n', v)} />
          <Slider
            label={tv.capacity}
            value={params.m}
            values={PRIME_CAPACITIES}
            hint={tv.capacityNote}
            onChange={(v) => onParam('m', v)}
          />
          <div className={`${heroSegment} grid! grid-cols-3 w-full`} role="group" aria-label={tv.seedGroup} title={tv.seedTitle}>
            {SEED_KINDS.map((kind) => (
              <button
                key={kind}
                type="button"
                className={`${heroSegmentItem} min-w-0 px-[6px]! text-[12px]! ${seedKind === kind ? heroSegmentActive : heroSegmentNormal}`}
                aria-pressed={seedKind === kind}
                onClick={() => onLoadSeed(kind)}
              >
                {tv.seeds[kind]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
