import { scrollToSection } from '../../lib/router';
import { HERO_CTA_HREF, HERO_NAV_LINKS } from '../../data/heroContent';
import { useT } from '../../prefs/PrefsProvider';
import { NavMenuTrigger } from '../NavMenu';
import { PrefsControls } from '../ui/PrefsControls';

interface HomeNavProps {
  onOpenGraph: () => void;
}

/**
 * Nav del hero: overlay limpio, sin fondo ni borde.
 * Rutas reales: Laboratorios / Método (secciones de la home) + CTA al
 * laboratorio de grafos. El repositorio sigue en el pie de la home.
 */
export function HomeNav({ onOpenGraph }: HomeNavProps) {
  const t = useT();
  return (
    <header
      data-hero-anim="nav"
      className="absolute inset-x-0 top-0 z-20 h-[64px]"
    >
      <div className="flex items-center justify-between gap-4 h-full px-[clamp(20px,4.4vw,64px)]">
        <a
          className="font-display-hero text-[28px] leading-none tracking-[0.02em] text-hero-text no-underline whitespace-nowrap"
          href="#/"
          aria-label={t.home.nav.brand}
        >
          DS<span className="text-hero-muted">/</span>LAB
        </a>

        <nav
          className="absolute left-1/2 -translate-x-1/2 flex items-center gap-[clamp(18px,2.6vw,38px)] max-[767px]:hidden"
          aria-label={t.home.nav.sections}
        >
          {HERO_NAV_LINKS.map((link) => (
            <button
              key={link}
              type="button"
              className="p-0 border-0 bg-transparent text-[14px] font-normal text-hero-secondary cursor-pointer transition-colors duration-150 ease-in-out hover:text-hero-text"
              onClick={() => scrollToSection(link)}
            >
              {t.home.nav.links[link]}
            </button>
          ))}
          <a
            className="text-[14px] text-hero-secondary no-underline transition-colors duration-150 ease-in-out hover:text-hero-text"
            href="https://github.com/gasdcoder07"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </nav>

        <div className="flex items-center gap-[10px]">
        <a
          className="group inline-flex items-center justify-center gap-2 h-[40px] px-[18px] rounded-full bg-[var(--hero-cta-bg)] text-[13px] font-medium text-hero-text no-underline whitespace-nowrap transition-colors duration-150 ease-in-out hover:bg-[var(--hero-cta-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hero-text max-[620px]:px-[14px] max-[620px]:text-[12px]"
          href={HERO_CTA_HREF}
          onClick={(event) => {
            event.preventDefault();
            onOpenGraph();
          }}
        >
          {t.home.nav.cta}
          <svg
            className="shrink-0 text-hero-accent transition-transform duration-150 ease-in-out group-hover:translate-x-[2px]"
            width="16"
            height="16"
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
        </a>
        <PrefsControls className="max-[900px]:hidden" />
        <NavMenuTrigger />
        </div>
      </div>
    </header>
  );
}
