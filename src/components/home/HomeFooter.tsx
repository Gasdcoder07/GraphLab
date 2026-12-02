import { LAB_COUNTS, REPO, pad2 } from '../../data/homeContent';
import { useT } from '../../prefs/PrefsProvider';
import { heroFocus } from '../../styles/ui';
import { Icon } from '../ui/Icon';

/** Footer de estado de la home (§IV.2): logo Anton, resumen mono derivado de LABS. */
export function HomeFooter({ className = '' }: { className?: string }) {
  const t = useT();
  const items = [
    t.home.footer.brand,
    t.home.footer.summary(pad2(LAB_COUNTS.total), pad2(LAB_COUNTS.active), pad2(LAB_COUNTS.design)),
    'REACT · TYPESCRIPT · VITE',
  ];
  return (
    <footer
      data-reveal-group="fade"
      className={`flex flex-wrap items-center justify-between gap-y-3 gap-x-[24px] w-full max-w-[1640px] mx-auto pt-[24px] pb-[28px] border-t border-hero-line ${className}`}
    >
      <span className="font-display-hero text-[22px] leading-none tracking-[0.02em] text-hero-text">
        DS<span className="text-hero-muted">/</span>LAB
      </span>
      {items.map((item) => (
        <span
          key={item}
          className="font-mono text-[11px] tracking-[0.1em] uppercase text-hero-faint max-[767px]:hidden"
        >
          {item}
        </span>
      ))}
      <a
        className={`group inline-flex items-center gap-[6px] font-mono text-[11px] tracking-[0.1em] uppercase text-hero-muted no-underline transition-colors duration-150 ease-in-out hover:text-hero-text ${heroFocus} max-[620px]:min-h-[44px]`}
        href={REPO.href}
        target="_blank"
        rel="noreferrer"
        aria-label={t.home.footer.newTab(REPO.label)}
      >
        {REPO.label}
        <span className="text-hero-accent">
          <Icon name="external" size={12} />
        </span>
      </a>
    </footer>
  );
}
