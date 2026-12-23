import { usePrefs } from '../../prefs/PrefsProvider';
import type { Lang } from '../../prefs/prefs';
import { heroFocus } from '../../styles/ui';
import { Icon } from './Icon';

const LANGS: Lang[] = ['es', 'en'];

/* Sin altura: cada uso fija la suya. Si ROUND llevara `h-[40px]`, ganaría a
   `h-[32px]` en el CSS generado y los botones de idioma bajarían 4px. */
const ROUND =
  `inline-flex shrink-0 items-center justify-center rounded-full border-0 cursor-pointer transition-colors duration-150 ease-in-out ${heroFocus}`;

/** A ≤620px, objetivos táctiles de 44px (menú del temario en móvil). */
const TOUCH = {
  lang: 'max-[620px]:grid-cols-[repeat(2,52px)] max-[620px]:h-[44px]',
  langBtn: 'max-[620px]:h-[36px] max-[620px]:text-[12px]',
  theme: 'max-[620px]:size-[44px]',
};

/**
 * Tema (sol/luna) e idioma (ES | EN). Activo = inversión, como el resto de
 * controles segmentados; nunca acento. `touch` agranda los controles en móvil.
 */
export function PrefsControls({ className = '', touch = false }: { className?: string; touch?: boolean }) {
  const { theme, lang, t, setTheme, setLang } = usePrefs();
  const next = theme === 'dark' ? 'light' : 'dark';
  const themeLabel = next === 'light' ? t.prefs.toLight : t.prefs.toDark;

  return (
    <div className={`flex items-center gap-[8px] ${className}`} role="group" aria-label={t.prefs.group}>
      <div
        className={`relative grid grid-cols-[repeat(2,44px)] items-center h-[40px] p-[4px] rounded-full bg-[var(--hero-cta-bg)] ${touch ? TOUCH.lang : ''}`}
        role="group"
        aria-label={t.prefs.langGroup}
      >
        <span
          aria-hidden
          className="absolute top-[4px] bottom-[4px] left-[4px] w-[calc((100%-8px)/2)] rounded-full bg-hero-text transition-transform duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none"
          style={{ transform: lang === 'es' ? 'translateX(0)' : 'translateX(100%)' }}
        />
        {LANGS.map((code) => {
          const active = code === lang;
          return (
            <button
              key={code}
              type="button"
              lang={code}
              className={`${ROUND} relative z-10 h-[32px] w-full p-0 pl-[0.08em] leading-none bg-transparent font-mono text-[11px] font-medium tracking-[0.08em] uppercase duration-300 motion-reduce:transition-none ${touch ? TOUCH.langBtn : ''} ${
                active ? 'text-hero-ink' : 'text-hero-secondary hover:text-hero-text'
              }`}
              aria-pressed={active}
              title={t.prefs.langName[code]}
              onClick={() => setLang(code)}
            >
              {code}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className={`${ROUND} relative size-[40px] bg-[var(--hero-cta-bg)] text-hero-text hover:bg-[var(--hero-cta-bg-hover)] ${touch ? TOUCH.theme : ''}`}
        aria-label={themeLabel}
        title={themeLabel}
        onClick={() => setTheme(next)}
      >
        {(['sun', 'moon'] as const).map((name) => {
          const shown = (theme === 'dark') === (name === 'sun');
          return (
            <span
              key={name}
              aria-hidden
              className={`absolute inset-0 flex items-center justify-center transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none ${
                shown ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'
              }`}
            >
              <Icon name={name} size={17} />
            </span>
          );
        })}
      </button>
    </div>
  );
}
