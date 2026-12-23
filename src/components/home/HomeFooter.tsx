import { CONTACT, LAB_COUNTS, pad2 } from '../../data/homeContent';
import { useT } from '../../prefs/PrefsProvider';
import { heroBody, heroFocus, heroHeadline, heroLabel } from '../../styles/ui';
import { Icon } from '../ui/Icon';

/**
 * Footer de la home (§IV.2): banda «Sobre el proyecto» (intención + contacto)
 * y fila de estado (logo Anton, resumen mono derivado de CURRICULUM).
 */
export function HomeFooter({ className = '' }: { className?: string }) {
  const t = useT();
  const f = t.home.footer;
  const items = [
    f.brand,
    f.summary(pad2(LAB_COUNTS.topics), pad2(LAB_COUNTS.lessons), pad2(LAB_COUNTS.labs)),
    'REACT · TYPESCRIPT · VITE',
  ];
  return (
    <footer className={`w-full max-w-[1640px] mx-auto ${className}`}>
      <section
        data-reveal-group
        aria-labelledby="footer-about-title"
        className="grid grid-cols-[minmax(0,1fr)_minmax(0,336px)] gap-x-6 gap-y-10 pt-[clamp(40px,6vh,64px)] pb-[clamp(40px,6vh,64px)] border-t border-hero-line max-[980px]:grid-cols-1"
      >
        <div className="min-w-0 max-w-[640px]">
          <span data-reveal className={heroLabel}>
            {f.aboutKicker}
          </span>
          <h2
            data-reveal="title"
            id="footer-about-title"
            className={`${heroHeadline} mt-[12px] text-[clamp(28px,3vw,44px)]`}
          >
            {f.aboutTitle}
          </h2>
          <p data-reveal className={`${heroBody} mt-[16px]`}>
            {f.about}
          </p>
          <span
            data-reveal="fade"
            className="block mt-[14px] font-mono text-[11px] tracking-[0.1em] uppercase text-hero-muted"
          >
            {f.madeBy(CONTACT.author)}
          </span>
        </div>

        <nav data-reveal className="min-w-0" aria-label={f.contactLabel}>
          <span className={heroLabel}>{f.contactKicker}</span>
          <ul className="m-0 mt-[12px] p-0 list-none flex flex-col border-t border-hero-line">
            {CONTACT.links.map((link) => {
              const name = f.contact[link.id];
              const row = 'flex items-center gap-[12px] min-h-[44px] font-mono text-[11px] tracking-[0.1em]';
              const label = <span className="w-[72px] shrink-0 uppercase text-hero-faint">{name}</span>;
              return (
                <li key={link.id} className="border-b border-hero-line">
                  {link.href ? (
                    <a
                      className={`group ${row} no-underline text-hero-muted transition-colors duration-150 ease-in-out hover:text-hero-text ${heroFocus}`}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={f.newTab(`${name}: ${link.label}`)}
                    >
                      {label}
                      <span className="min-w-0 truncate">{link.label}</span>
                      <span className="ml-auto text-hero-accent" aria-hidden="true">
                        <Icon name="external" size={12} />
                      </span>
                    </a>
                  ) : (
                    <div className={`${row} text-hero-muted`}>
                      {label}
                      <span className="min-w-0 truncate select-all">{link.label}</span>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </section>

      <div
        data-reveal-group="fade"
        className="flex flex-wrap items-center justify-between gap-y-3 gap-x-[24px] pt-[24px] pb-[28px] border-t border-hero-line"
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
      </div>
    </footer>
  );
}
