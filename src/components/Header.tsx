import { Icon } from './ui/Icon';
import { Toggle } from './ui/Toggle';
import { NavMenuTrigger } from './NavMenu';
import { PrefsControls } from './ui/PrefsControls';
import { useT } from '../prefs/PrefsProvider';
import { heroFocus, heroGutter, heroPill, heroPillActive, heroPillNormal } from '../styles/ui';

interface HeaderProps {
  directed: boolean;
  showDegrees: boolean;
  complementActive: boolean;
  canComplement: boolean;
  onToggleDirected: () => void;
  onToggleDegrees: () => void;
  onToggleComplement: () => void;
}

/** Barra del laboratorio con el patrón del nav del hero (DESIGN.md §VI.2). */
export function Header({
  directed,
  showDegrees,
  complementActive,
  canComplement,
  onToggleDirected,
  onToggleDegrees,
  onToggleComplement,
}: HeaderProps) {
  const t = useT();
  const th = t.graph.header;
  return (
    <header className="sticky top-0 z-30 border-b border-hero-line bg-[var(--hero-header-bg)] backdrop-blur-[14px] backdrop-saturate-150 max-[620px]:relative">
      <div
        className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-3 w-full max-w-[1640px] min-h-[64px] mx-auto py-[12px] ${heroGutter}`}
      >
        <div className="flex items-center gap-[18px] min-w-0 max-[620px]:flex-1">
          <a
            className={`group inline-flex items-center gap-[6px] text-[14px] text-hero-secondary no-underline whitespace-nowrap transition-colors duration-150 ease-in-out hover:text-hero-text rounded-[4px] ${heroFocus}`}
            href="#/"
            aria-label={t.labHeader.back}
          >
            <svg
              className="shrink-0 text-hero-accent transition-transform duration-150 ease-in-out group-hover:-translate-x-[2px]"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M13 8H4M7.5 4.5 4 8l3.5 3.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            DS/LAB
          </a>
          <span className="w-px h-[24px] bg-hero-line" aria-hidden="true" />
          <div className="min-w-0">
            <h1 className="m-0 font-display-hero font-normal text-[28px] leading-none tracking-[0.02em] text-hero-text whitespace-nowrap">
              {t.wordmarks.graph[0]}<span className="text-hero-muted">/</span>{t.wordmarks.graph[1]}
            </h1>
            <p className="mt-[4px] m-0 font-mono text-[10px] tracking-[0.12em] uppercase text-hero-faint max-[767px]:hidden">
              {t.graph.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 ml-auto max-[620px]:order-last max-[620px]:w-full max-[620px]:ml-0">
          <button
            type="button"
            className={`${heroPill} ${complementActive ? heroPillActive : heroPillNormal}`}
            onClick={onToggleComplement}
            disabled={!canComplement}
            aria-pressed={complementActive}
            title={canComplement ? th.complementOn : th.complementOff}
          >
            <Icon name="complement" size={15} />
            {complementActive ? th.backToG : th.complement}
          </button>

          <Toggle
            checked={directed}
            onChange={onToggleDirected}
            label={th.directed}
            disabled={complementActive}
            title={complementActive ? th.directedLocked : th.directedTitle}
          />

          <Toggle
            checked={showDegrees}
            onChange={onToggleDegrees}
            label={th.degrees}
            title={th.degreesTitle}
          />
        </div>
        <div className="flex items-center gap-[8px]">
          <PrefsControls className="max-[620px]:hidden" />
          <NavMenuTrigger />
        </div>
      </div>
    </header>
  );
}
