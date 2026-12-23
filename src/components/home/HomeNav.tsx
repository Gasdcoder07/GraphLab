import { scrollToSection } from '../../lib/router';
import { HERO_NAV_LINKS } from '../../data/heroContent';
import { REPO } from '../../data/homeContent';
import { useT } from '../../prefs/PrefsProvider';
import { NavMenuTrigger } from '../NavMenu';

/**
 * Nav del hero: overlay limpio, sin fondo ni borde.
 * Enlaces a secciones de la home (Temario / Método) y GitHub; a la derecha
 * solo el menú (idioma y tema viven dentro). El CTA está bajo el título.
 */
export function HomeNav() {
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
            href={REPO.href}
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </nav>

        <NavMenuTrigger />
      </div>
    </header>
  );
}
